
import express from "express";

import {
  createOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
} from "../controllers/orderController.js";

import protect from "../middleware/authMiddleware.js";

const router = express.Router();

// All order routes require customer authentication
router.use(protect);

// Place a new order
router.post("/", createOrder);

// Get logged-in customer's order history
router.get("/", getMyOrders);

// Cancel an eligible order and restore product stock
router.patch("/:id/cancel", cancelOrder);

// Get individual order details
router.get("/:id", getOrderById);

export default router;
