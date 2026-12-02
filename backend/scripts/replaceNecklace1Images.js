
import "dotenv/config";

import path from "node:path";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

const productSlug = "pearl-drop-elegance-necklace";

const replacements = [
  { filename: "front.png", imageName: "front" },
  { filename: "full-set.png", imageName: "full-set" },
  { filename: "lifestyle.png", imageName: "lifestyle" },
];

const replaceImages = async () => {
  try {
    await connectDB();

    const product = await Product.findOne({ slug: productSlug });

    if (!product) {
      throw new Error("Pearl Drop Elegance Necklace was not found.");
    }

    console.log("\nReplacing images for:", product.name);

    for (const item of replacements) {
      const existingImage = product.images.find((image) =>
        image.publicId.endsWith(`/${item.imageName}`)
      );

      if (!existingImage) {
        throw new Error(
          `Existing Cloudinary image not found: ${item.imageName}`
        );
      }

      const filePath = path.resolve(
        "product-images/necklaces/necklace-1",
        item.filename
      );

      const result = await cloudinary.uploader.upload(filePath, {
        public_id: existingImage.publicId,
        resource_type: "image",
        overwrite: true,
        invalidate: true,
      });

      existingImage.url = result.secure_url;

      console.log("UPDATED:", item.filename);
    }

    await product.save();

    console.log("\nSUCCESS: Three necklace images replaced.");
    console.log("Product details unchanged.");
  } catch (error) {
    console.error("\nIMAGE REPLACEMENT FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

replaceImages();
