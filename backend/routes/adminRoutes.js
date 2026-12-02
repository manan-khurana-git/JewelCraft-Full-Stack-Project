
import express from "express";

import { getDashboardStats } from "../controllers/adminController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// All admin routes require authentication and admin privileges
router.use(protect);
router.use(adminOnly);

// Dashboard statistics
router.get("/dashboard", getDashboardStats);

export default router;
