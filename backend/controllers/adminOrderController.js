
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Get all orders with search, filters and pagination
export const getAdminOrders = async (req, res) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(
      Math.max(parseInt(req.query.limit, 10) || 10, 1),
      50
    );

    const filter = {};

    const allowedOrderStatuses = [
      "PLACED",
      "CONFIRMED",
      "PROCESSING",
      "SHIPPED",
      "DELIVERED",
      "CANCELLED",
    ];

    const allowedPaymentStatuses = [
      "PENDING",
      "PAID",
      "FAILED",
      "REFUNDED",
    ];

    if (req.query.orderStatus) {
      const status = req.query.orderStatus.toUpperCase();

      if (!allowedOrderStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid order status filter.",
        });
      }

      filter.orderStatus = status;
    }

    if (req.query.paymentStatus) {
      const status = req.query.paymentStatus.toUpperCase();

      if (!allowedPaymentStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment status filter.",
        });
      }

      filter.paymentStatus = status;
    }

    if (req.query.paymentMethod) {
      const method = req.query.paymentMethod.toUpperCase();

      if (!["COD", "ONLINE"].includes(method)) {
        return res.status(400).json({
          success: false,
          message: "Invalid payment method filter.",
        });
      }

      filter.paymentMethod = method;
    }

    if (req.query.search?.trim()) {
      const escapedSearch = req.query.search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      const searchRegex = new RegExp(escapedSearch, "i");

      filter.$or = [
        { orderNumber: searchRegex },
        { "shippingAddress.fullName": searchRegex },
        { "shippingAddress.phone": searchRegex },
        { "shippingAddress.city": searchRegex },
        { "shippingAddress.postalCode": searchRegex },
      ];
    }

    const totalOrders = await Order.countDocuments(filter);

    const orders = await Order.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    return res.status(200).json({
      success: true,
      count: orders.length,
      totalOrders,
      currentPage: page,
      totalPages: Math.ceil(totalOrders / limit),
      orders,
    });
  } catch (error) {
    console.error("Get Admin Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve orders.",
    });
  }
};

// Get complete details of one order
export const getAdminOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findById(req.params.id)
      .populate("user", "name email")
      .populate("items.product", "name slug images");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      order,
    });
  } catch (error) {
    console.error("Get Admin Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
};

// Update order status
export const updateAdminOrderStatus = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const requestedStatus = req.body.orderStatus?.toUpperCase();

    const allowedTransitions = {
      PLACED: ["CONFIRMED", "CANCELLED"],
      CONFIRMED: ["PROCESSING", "CANCELLED"],
      PROCESSING: ["SHIPPED"],
      SHIPPED: ["DELIVERED"],
      DELIVERED: [],
      CANCELLED: [],
    };

    if (
      !requestedStatus ||
      !Object.prototype.hasOwnProperty.call(
        allowedTransitions,
        requestedStatus
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid order status.",
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findById(req.params.id).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (order.orderStatus === requestedStatus) {
        updatedOrder = order;
        return;
      }

      const allowedNextStatuses =
        allowedTransitions[order.orderStatus] || [];

      if (!allowedNextStatuses.includes(requestedStatus)) {
        const error = new Error(
          `An order cannot move from ${order.orderStatus} to ${requestedStatus}.`
        );
        error.statusCode = 400;
        throw error;
      }

      // Only newly placed or confirmed orders can be cancelled.
      // Restore stock inside the same transaction.
      if (requestedStatus === "CANCELLED") {
        for (const item of order.items) {
          const stockUpdate = await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );

          if (stockUpdate.matchedCount !== 1) {
            throw new Error(
              `Unable to restore stock for ${item.name}.`
            );
          }
        }
      }

      order.orderStatus = requestedStatus;
      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: `Order status updated to ${requestedStatus}.`,
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Update Admin Order Status Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to update order status.",
    });
  } finally {
    await session.endSession();
  }
};

// Mark a COD order as paid after payment has actually been collected
export const updateAdminPaymentStatus = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const requestedStatus = req.body.paymentStatus?.toUpperCase();

    if (requestedStatus !== "PAID") {
      return res.status(400).json({
        success: false,
        message: "For now, admin can only mark COD orders as PAID.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "This payment update is only available for COD orders.",
      });
    }

    if (order.orderStatus === "CANCELLED") {
      return res.status(400).json({
        success: false,
        message: "A cancelled order cannot be marked as paid.",
      });
    }

    if (order.paymentStatus === "PAID") {
      return res.status(400).json({
        success: false,
        message: "This order is already marked as paid.",
      });
    }

    if (order.paymentStatus !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "Only pending COD payments can be marked as paid.",
      });
    }

    order.paymentStatus = "PAID";
    await order.save();

    return res.status(200).json({
      success: true,
      message: "COD payment marked as paid.",
      order,
    });
  } catch (error) {
    console.error("Update Admin Payment Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update payment status.",
    });
  }
};
