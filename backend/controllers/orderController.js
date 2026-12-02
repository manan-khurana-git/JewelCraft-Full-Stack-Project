
import mongoose from "mongoose";
import { randomBytes } from "crypto";

import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Place a new customer order
export const createOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { items, shippingAddress, paymentMethod } = req.body;

    // Validate cart
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your shopping bag is empty.",
      });
    }

    // COD only until online payment integration is completed
    if (paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Currently, only Cash on Delivery is available.",
      });
    }

    // Validate shipping address
    const requiredAddressFields = [
      "fullName",
      "phone",
      "addressLine1",
      "city",
      "state",
      "postalCode",
    ];

    if (
      !shippingAddress ||
      requiredAddressFields.some(
        (field) =>
          typeof shippingAddress[field] !== "string" ||
          !shippingAddress[field].trim()
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required shipping address details.",
      });
    }

    // Validate item IDs and quantities
    const requestedItems = new Map();

    for (const item of items) {
      const productId = item.productId;
      const quantity = Number(item.quantity);

      if (
        !productId ||
        !mongoose.Types.ObjectId.isValid(productId) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product or quantity in your shopping bag.",
        });
      }

      const id = String(productId);

      // Combine duplicate product entries
      requestedItems.set(
        id,
        (requestedItems.get(id) || 0) + quantity
      );
    }

    let createdOrder;

    await session.withTransaction(async () => {
      const orderItems = [];
      let subtotal = 0;

      for (const [productId, quantity] of requestedItems) {
        // Read the latest product data from MongoDB
        const product = await Product.findOne({
          _id: productId,
          isActive: true,
        }).session(session);

        if (!product) {
          throw new Error(
            `A product in your shopping bag is no longer available.`
          );
        }

        if (product.stock < quantity) {
          throw new Error(
            `Insufficient stock for ${product.name}. Available quantity: ${product.stock}.`
          );
        }

        // Deduct stock only if enough stock remains
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          throw new Error(
            `Stock changed while placing your order for ${product.name}. Please try again.`
          );
        }

        const price = product.price;
        const itemSubtotal = price * quantity;

        subtotal += itemSubtotal;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.images?.[0]?.url || "",
          price,
          quantity,
          subtotal: itemSubtotal,
        });
      }

      // Current checkout charges
      // Shipping and tax remain zero until their policies are configured.
      const shippingFee = 0;
      const tax = 0;
      const totalAmount = subtotal + shippingFee + tax;

      const orderNumber =
        `JC-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

      const orders = await Order.create(
        [
          {
            orderNumber,
            user: req.user._id,
            items: orderItems,
            shippingAddress: {
              fullName: shippingAddress.fullName.trim(),
              phone: shippingAddress.phone.trim(),
              addressLine1: shippingAddress.addressLine1.trim(),
              addressLine2: shippingAddress.addressLine2?.trim() || "",
              city: shippingAddress.city.trim(),
              state: shippingAddress.state.trim(),
              postalCode: shippingAddress.postalCode.trim(),
              country: shippingAddress.country?.trim() || "India",
            },
            subtotal,
            shippingFee,
            tax,
            totalAmount,
            currency: "INR",
            paymentMethod: "COD",
            paymentStatus: "PENDING",
            orderStatus: "PLACED",
          },
        ],
        { session }
      );

      createdOrder = orders[0];
    });

    return res.status(201).json({
      success: true,
      message: "Your order has been placed successfully!",
      order: createdOrder,
    });

  } catch (error) {
    console.error("Create Order Error:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to place your order.",
    });

  } finally {
    await session.endSession();
  }
};

// Get all orders belonging to the logged-in customer
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });

  } catch (error) {
    console.error("Get Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve your orders.",
    });
  }
};

// Get one order belonging to the logged-in customer
export const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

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
    console.error("Get Order Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve order details.",
    });
  }
};


export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    let cancelledOrder;

    await session.withTransaction(async () => {
      // Find the order belonging to the logged-in customer.
      const order = await Order.findOne({
        _id: req.params.id,
        user: req.user._id,
      }).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      // Do not allow cancellation more than once.
      if (order.orderStatus === "CANCELLED") {
        const error = new Error("This order has already been cancelled.");
        error.statusCode = 400;
        throw error;
      }

      // Only newly placed or confirmed orders can be cancelled.
      if (!["PLACED", "CONFIRMED"].includes(order.orderStatus)) {
        const error = new Error(
          "This order can no longer be cancelled."
        );
        error.statusCode = 400;
        throw error;
      }

      // Update status only if the order is still eligible.
      cancelledOrder = await Order.findOneAndUpdate(
        {
          _id: order._id,
          user: req.user._id,
          orderStatus: { $in: ["PLACED", "CONFIRMED"] },
        },
        {
          $set: { orderStatus: "CANCELLED" },
        },
        {
          new: true,
          session,
        }
      );

      if (!cancelledOrder) {
        const error = new Error(
          "Unable to cancel this order. Please refresh and try again."
        );
        error.statusCode = 409;
        throw error;
      }

      // Restore stock for every item in the order.
      for (const item of order.items) {
        const stockUpdate = await Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
          { session }
        );

        if (stockUpdate.matchedCount !== 1) {
          throw new Error(
            `Unable to restore stock for ${item.name}. Please contact support.`
          );
        }
      }
    });

    return res.status(200).json({
      success: true,
      message: "Your order has been cancelled successfully. Product stock has been restored.",
      order: cancelledOrder,
    });
  } catch (error) {
    console.error("Cancel Order Error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to cancel your order.",
    });
  } finally {
    await session.endSession();
  }
};
