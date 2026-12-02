
import mongoose from "mongoose";
import { v2 as cloudinary } from "cloudinary";

import CustomRequest from "../models/CustomRequest.js";

// CLOUDINARY CONFIGURATION
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// UPLOAD IMAGE TO CLOUDINARY
const uploadToCloudinary = (fileBuffer) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "jewelcraft/custom-requests",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve(result);
        }
      }
    );

    stream.end(fileBuffer);
  });
};

// DELETE IMAGE FROM CLOUDINARY
const deleteCloudinaryImage = async (publicId) => {
  if (!publicId) return;

  try {
    await cloudinary.uploader.destroy(publicId);
  } catch (error) {
    console.error("Cloudinary image cleanup failed:", error.message);
  }
};

// CUSTOMER: CREATE CUSTOM REQUEST
export const createCustomRequest = async (req, res) => {
  let uploadedImage = null;

  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({
        success: false,
        message: "Only customer accounts can submit custom requests.",
      });
    }

    const {
      jewelleryType,
      description,
      metalType,
      purity,
      gemstone,
      budget,
    } = req.body;

    if (!jewelleryType || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: "Jewellery type and description are required.",
      });
    }

    if (description.trim().length < 10) {
      return res.status(400).json({
        success: false,
        message: "Description must contain at least 10 characters.",
      });
    }

    if (description.trim().length > 2000) {
      return res.status(400).json({
        success: false,
        message: "Description cannot exceed 2000 characters.",
      });
    }

    if (
      budget !== undefined &&
      budget !== "" &&
      (!Number.isFinite(Number(budget)) || Number(budget) < 0)
    ) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid budget.",
      });
    }

    let referenceImage = {
      url: "",
      publicId: "",
    };

    if (req.file) {
      uploadedImage = await uploadToCloudinary(req.file.buffer);

      referenceImage = {
        url: uploadedImage.secure_url,
        publicId: uploadedImage.public_id,
      };
    }

    const request = await CustomRequest.create({
      customer: req.user._id,
      jewelleryType,
      description: description.trim(),
      metalType: metalType || "Not Sure",
      purity: purity || "",
      gemstone: gemstone || "",
      budget:
        budget !== undefined && budget !== ""
          ? Number(budget)
          : null,
      referenceImage,
    });

    return res.status(201).json({
      success: true,
      message: "Your custom jewellery request has been submitted successfully.",
      request,
    });
  } catch (error) {
    if (uploadedImage?.public_id) {
      await deleteCloudinaryImage(uploadedImage.public_id);
    }

    console.error("Create custom request error:", error);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to submit your custom jewellery request.",
    });
  }
};

// CUSTOMER: GET OWN REQUESTS
export const getMyCustomRequests = async (req, res) => {
  try {
    const requests = await CustomRequest.find({
      customer: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      totalRequests: requests.length,
      requests,
    });
  } catch (error) {
    console.error("Get my custom requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load your custom requests.",
    });
  }
};

// ADMIN: GET ALL CUSTOM REQUESTS
export const getAllCustomRequests = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 10));

    const filter = {};

    if (["PENDING", "ACCEPTED", "REJECTED"].includes(req.query.status)) {
      filter.status = req.query.status;
    }

    if (req.query.search?.trim()) {
      const searchRegex = new RegExp(
        req.query.search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      const matchingRequests = await CustomRequest.find({
        $or: [
          { jewelleryType: searchRegex },
          { description: searchRegex },
        ],
      }).distinct("_id");

      const matchingCustomers = await mongoose
        .model("User")
        .find({
          role: "customer",
          $or: [
            { name: searchRegex },
            { email: searchRegex },
          ],
        })
        .distinct("_id");

      const customerRequests = await CustomRequest.find({
        customer: { $in: matchingCustomers },
      }).distinct("_id");

      filter._id = {
        $in: [...new Set([...matchingRequests, ...customerRequests].map(String))],
      };
    }

    const [requests, totalRequests] = await Promise.all([
      CustomRequest.find(filter)
        .populate("customer", "name email")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),

      CustomRequest.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      requests,
      totalRequests,
      totalPages: Math.ceil(totalRequests / limit),
      currentPage: page,
    });
  } catch (error) {
    console.error("Get all custom requests error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to load custom jewellery requests.",
    });
  }
};

// ADMIN: ACCEPT OR REJECT A REQUEST
export const updateCustomRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, adminResponse } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid custom request ID.",
      });
    }

    if (!["ACCEPTED", "REJECTED"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Status must be ACCEPTED or REJECTED.",
      });
    }

    if (typeof adminResponse !== "string" || !adminResponse.trim()) {
      return res.status(400).json({
        success: false,
        message: "Please provide a response message to the customer.",
      });
    }

    if (adminResponse.trim().length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Response cannot exceed 1000 characters.",
      });
    }

    const request = await CustomRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: "Custom jewellery request not found.",
      });
    }

    if (request.status !== "PENDING") {
      return res.status(400).json({
        success: false,
        message: "This request has already been reviewed.",
      });
    }

    request.status = status;
    request.adminResponse = adminResponse.trim();
    request.reviewedAt = new Date();

    await request.save();

    const populatedRequest = await CustomRequest.findById(id).populate(
      "customer",
      "name email"
    );

    return res.status(200).json({
      success: true,
      message: `Request marked as ${status.toLowerCase()} successfully.`,
      request: populatedRequest,
    });
  } catch (error) {
    console.error("Update custom request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to update the custom jewellery request.",
    });
  }
};
