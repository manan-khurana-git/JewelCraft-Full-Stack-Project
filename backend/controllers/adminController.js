
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalProducts,
      activeProducts,
      totalCustomers,
      totalOrders,
      pendingOrders,
      deliveredOrders,
      revenueResult,
      pendingPaymentResult,
      recentOrders,
    ] = await Promise.all([
      // Product statistics
      Product.countDocuments(),

      Product.countDocuments({ isActive: true }),

      // Customer statistics
      User.countDocuments({ role: "customer" }),

      // Order statistics
      Order.countDocuments(),

      Order.countDocuments({
        orderStatus: {
          $in: ["PLACED", "CONFIRMED", "PROCESSING"],
        },
      }),

      Order.countDocuments({
        orderStatus: "DELIVERED",
      }),

      // Actual collected revenue: paid, non-cancelled orders only
      Order.aggregate([
        {
          $match: {
            paymentStatus: "PAID",
            orderStatus: { $ne: "CANCELLED" },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]),

      // Amount awaiting payment
      Order.aggregate([
        {
          $match: {
            paymentStatus: "PENDING",
            orderStatus: { $ne: "CANCELLED" },
          },
        },
        {
          $group: {
            _id: null,
            total: { $sum: "$totalAmount" },
          },
        },
      ]),

      // Latest six orders
      Order.find()
        .sort({ createdAt: -1 })
        .limit(6)
        .populate("user", "name email")
        .lean(),
    ]);

    const totalRevenue = revenueResult[0]?.total || 0;
    const pendingPayment = pendingPaymentResult[0]?.total || 0;

    return res.status(200).json({
      success: true,
      dashboard: {
        statistics: {
          totalProducts,
          activeProducts,
          totalCustomers,
          totalOrders,
          pendingOrders,
          deliveredOrders,
          totalRevenue,
          pendingPayment,
        },
        recentOrders,
      },
    });
  } catch (error) {
    console.error("Admin Dashboard Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve dashboard statistics.",
    });
  }
};
