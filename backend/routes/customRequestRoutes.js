
import express from "express";
import multer from "multer";

import {
  createCustomRequest,
  getMyCustomRequests,
  getAllCustomRequests,
  updateCustomRequest,
} from "../controllers/customRequestController.js";

import protect from "../middleware/authMiddleware.js";
import adminOnly from "../middleware/adminMiddleware.js";

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter: (req, file, callback) => {
    if (file.mimetype.startsWith("image/")) {
      callback(null, true);
    } else {
      callback(new Error("Only image files are allowed."));
    }
  },
});

// All routes require authentication
router.use(protect);

// CUSTOMER ROUTES
router.post("/", upload.single("referenceImage"), createCustomRequest);
router.get("/my", getMyCustomRequests);

// ADMIN ROUTES
router.get("/", adminOnly, getAllCustomRequests);
router.patch("/:id", adminOnly, updateCustomRequest);

export default router;
