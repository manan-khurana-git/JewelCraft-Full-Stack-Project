
import express from "express";

import {
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  updateAdminPaymentStatus,
} from "../controllers/adminOrderController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Every admin order endpoint requires authentication and admin access.
router.use(protect, adminOnly);

// GET /api/admin/orders
router.get("/", getAdminOrders);

// GET /api/admin/orders/:id
router.get("/:id", getAdminOrderById);

// PATCH /api/admin/orders/:id/status
router.patch("/:id/status", updateAdminOrderStatus);

// PATCH /api/admin/orders/:id/payment
router.patch("/:id/payment", updateAdminPaymentStatus);

export default router;
