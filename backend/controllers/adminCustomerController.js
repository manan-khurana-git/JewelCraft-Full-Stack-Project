
import mongoose from "mongoose";

import User from "../models/User.js";
import Order from "../models/Order.js";

// Get all customers with search and pagination
export const getAdminCustomers = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const search = String(req.query.search || "").trim();
    const status = String(req.query.status || "").trim().toLowerCase();

    const filter = { role: "customer" };

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (search) {
      const safeSearch = search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const regex = new RegExp(safeSearch, "i");

      // Search customer names and email addresses.
      const matchingUsers = await User.find({
        role: "customer",
        $or: [{ name: regex }, { email: regex }],
      })
        .select("_id")
        .lean();

      // Phone numbers are stored in order shipping addresses.
      const matchingOrders = await Order.find({
        "shippingAddress.phone": regex,
      })
        .distinct("user");

      const matchingIds = [
        ...new Set([
          ...matchingUsers.map((user) => String(user._id)),
          ...matchingOrders.map((id) => String(id)),
        ]),
      ];

      filter._id = { $in: matchingIds };
    }

    const [customers, totalCustomers] = await Promise.all([
      User.find(filter)
        .select("-password")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      User.countDocuments(filter),
    ]);

    // Add order counts and total spending for each customer.
    const customerIds = customers.map((customer) => customer._id);

    const orderStats = await Order.aggregate([
      {
        $match: {
          user: { $in: customerIds },
          orderStatus: { $ne: "CANCELLED" },
        },
      },
      {
        $group: {
          _id: "$user",
          totalOrders: { $sum: 1 },
          totalSpent: { $sum: "$totalAmount" },
        },
      },
    ]);

    const statsMap = new Map(
      orderStats.map((item) => [
        String(item._id),
        {
          totalOrders: item.totalOrders,
          totalSpent: item.totalSpent,
        },
      ])
    );

    const result = customers.map((customer) => ({
      ...customer,
      totalOrders:
        statsMap.get(String(customer._id))?.totalOrders || 0,
      totalSpent:
        statsMap.get(String(customer._id))?.totalSpent || 0,
    }));

    return res.status(200).json({
      success: true,
      customers: result,
      totalCustomers,
      totalPages: Math.ceil(totalCustomers / limit) || 1,
      currentPage: page,
    });
  } catch (error) {
    console.error("Get Admin Customers Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customers.",
    });
  }
};

// Get one customer's details and order history
export const getAdminCustomerById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    const customer = await User.findOne({
      _id: id,
      role: "customer",
    })
      .select("-password")
      .lean();

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    const orders = await Order.find({ user: id })
      .select(
        "orderNumber items subtotal shippingFee tax totalAmount paymentMethod paymentStatus orderStatus createdAt"
      )
      .sort({ createdAt: -1 })
      .lean();

    const totalSpent = orders
      .filter((order) => order.orderStatus !== "CANCELLED")
      .reduce((sum, order) => sum + (Number(order.totalAmount) || 0), 0);

    return res.status(200).json({
      success: true,
      customer: {
        ...customer,
        totalOrders: orders.length,
        totalSpent,
      },
      orders,
    });
  } catch (error) {
    console.error("Get Admin Customer Details Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve customer details.",
    });
  }
};

// Activate or deactivate a customer account
export const updateCustomerStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid customer ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid account status.",
      });
    }

    const customer = await User.findOneAndUpdate(
      {
        _id: id,
        role: "customer",
      },
      {
        $set: { isActive },
      },
      {
        new: true,
        runValidators: true,
      }
    ).select("-password");

    if (!customer) {
      return res.status(404).json({
        success: false,
        message: "Customer not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: isActive
        ? "Customer account activated successfully."
        : "Customer account deactivated successfully.",
      customer,
    });
  } catch (error) {
    console.error("Update Customer Status Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update customer account status.",
    });
  }
};
