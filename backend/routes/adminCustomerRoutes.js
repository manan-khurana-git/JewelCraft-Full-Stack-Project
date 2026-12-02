
import express from "express";

import {
  getAdminCustomers,
  getAdminCustomerById,
  updateCustomerStatus,
} from "../controllers/adminCustomerController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Every customer-management route requires administrator access.
router.use(protect, adminOnly);

// GET /api/admin/customers
router.get("/", getAdminCustomers);

// GET /api/admin/customers/:id
router.get("/:id", getAdminCustomerById);

// PATCH /api/admin/customers/:id/status
router.patch("/:id/status", updateCustomerStatus);

export default router;
