
import mongoose from "mongoose";

// Product Image Schema
const imageSchema = new mongoose.Schema(
  {
    url: {
      type: String,
      required: true,
    },
    publicId: {
      type: String,
      default: "",
    },
  },
  { _id: false }
);

// Product Schema
const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
    },

    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },

    description: {
      type: String,
      required: [true, "Product description is required"],
    },

    category: {
      type: String,
      required: true,
      enum: [
        "Rings",
        "Necklaces",
        "Earrings",
        "Bracelets",
        "Pendants",
      ],
    },

    price: {
      type: Number,
      required: true,
      min: [1, "Price must be greater than zero"],
    },

    compareAtPrice: {
      type: Number,
      default: null,
      min: 0,
    },

    images: {
      type: [imageSchema],
      validate: {
        validator: function (images) {
          return images.length > 0;
        },
        message: "At least one product image is required",
      },
    },

    metalType: {
      type: String,
      enum: ["Gold", "Silver", "Platinum", "Rose Gold"],
      required: true,
    },

    purity: {
      type: String,
      default: "",
    },

    gemstone: {
      type: String,
      default: "None",
    },

    weight: {
      type: Number,
      default: 0,
      min: 0,
    },

    stock: {
      type: Number,
      default: 0,
      min: 0,
    },

    sku: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },

    isFeatured: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const Product = mongoose.model("Product", productSchema);

export default Product;
