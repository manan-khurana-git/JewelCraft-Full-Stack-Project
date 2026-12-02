
import express from "express";

import {
  getAdminProducts,
  getAdminProductById,
  updateAdminProduct,
  deleteAdminProduct,
} from "../controllers/adminProductController.js";

import { createProduct } from "../controllers/productController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// All admin product routes require authentication and admin access.
router.use(protect, adminOnly);

// GET all products
router.get("/", getAdminProducts);

// GET one product
router.get("/:id", getAdminProductById);

// CREATE product
router.post("/", createProduct);

// UPDATE product and clean removed Cloudinary images
router.put("/:id", updateAdminProduct);

// DELETE product and its images
router.delete("/:id", deleteAdminProduct);

export default router;
