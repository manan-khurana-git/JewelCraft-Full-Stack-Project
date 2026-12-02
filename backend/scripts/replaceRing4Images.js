
import "dotenv/config";

import path from "node:path";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

const productSlug = "golden-whisper-solitaire-ring";

const replacements = [
  {
    filename: "front.png",
    publicId: "front",
  },
  {
    filename: "closeup.png",
    publicId: "closeup",
  },
  {
    filename: "lifestyle.png",
    publicId: "lifestyle",
  },
];

const replaceImages = async () => {
  try {
    await connectDB();

    const product = await Product.findOne({ slug: productSlug });

    if (!product) {
      throw new Error("Golden Whisper Solitaire Ring was not found.");
    }

    const folder = `jewelcraft/rings/${productSlug}`;

    console.log("\nReplacing images for:", product.name);

    const uploadedImages = [];

    for (const item of replacements) {
      const filePath = path.resolve(
        "product-images/rings/ring-4",
        item.filename
      );

      const result = await cloudinary.uploader.upload(filePath, {
        folder,
        public_id: item.publicId,
        resource_type: "image",
        overwrite: true,
        invalidate: true,
      });

      uploadedImages.push({
        publicId: result.public_id,
        url: result.secure_url,
      });

      console.log("UPDATED:", item.filename);
    }

    for (const uploaded of uploadedImages) {
      const existingImage = product.images.find(
        (image) => image.publicId === uploaded.publicId
      );

      if (!existingImage) {
        throw new Error(
          `Existing image record not found: ${uploaded.publicId}`
        );
      }

      existingImage.url = uploaded.url;
    }

    await product.save();

    console.log("\nSUCCESS: Three images replaced.");
    console.log("Existing side image preserved.");
    console.log("Product details unchanged.");
  } catch (error) {
    console.error("\nIMAGE REPLACEMENT FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

replaceImages();
