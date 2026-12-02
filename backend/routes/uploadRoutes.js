
import express from "express";

import upload from "../middleware/uploadMiddleware.js";
import { uploadImage } from "../controllers/uploadController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

// Only authenticated admins can upload product images
router.post(
  "/",
  protect,
  adminOnly,
  (req, res, next) => {
    upload.fields([
      { name: "image", maxCount: 1 },
      { name: "images", maxCount: 5 },
    ])(req, res, (error) => {
      if (error) {
        return res.status(400).json({
          success: false,
          message: error.message,
        });
      }

      next();
    });
  },
  uploadImage
);

export default router;
