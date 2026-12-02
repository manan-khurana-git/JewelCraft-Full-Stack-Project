
import mongoose from "mongoose";

const customRequestSchema = new mongoose.Schema(
  {
    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    jewelleryType: {
      type: String,
      required: [true, "Jewellery type is required"],
      enum: [
        "Ring",
        "Necklace",
        "Earrings",
        "Bracelet",
        "Pendant",
        "Bangle",
        "Mangalsutra",
        "Other",
      ],
    },

    description: {
      type: String,
      required: [true, "Please describe your jewellery design"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [2000, "Description cannot exceed 2000 characters"],
    },

    metalType: {
      type: String,
      enum: [
        "Gold",
        "Silver",
        "Platinum",
        "Rose Gold",
        "Other",
        "Not Sure",
      ],
      default: "Not Sure",
    },

    purity: {
      type: String,
      trim: true,
      maxlength: 30,
      default: "",
    },

    gemstone: {
      type: String,
      trim: true,
      maxlength: 100,
      default: "",
    },

    budget: {
      type: Number,
      min: 0,
      default: null,
    },

    referenceImage: {
      url: {
        type: String,
        default: "",
      },
      publicId: {
        type: String,
        default: "",
      },
    },

    status: {
      type: String,
      enum: ["PENDING", "ACCEPTED", "REJECTED"],
      default: "PENDING",
    },

    adminResponse: {
      type: String,
      trim: true,
      maxlength: 1000,
      default: "",
    },

    reviewedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const CustomRequest = mongoose.model(
  "CustomRequest",
  customRequestSchema
);

export default CustomRequest;
