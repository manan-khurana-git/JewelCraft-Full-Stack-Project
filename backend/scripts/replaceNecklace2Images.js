
import "dotenv/config";

import path from "node:path";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

const productSlug = "royal-heritage-gold-choker-set";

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
      throw new Error("Royal Heritage Gold Choker Set was not found.");
    }

    // Verify all existing Cloudinary image records before uploading.
    const imageRecords = replacements.map((item) => {
      const image = product.images.find((entry) =>
        entry.publicId.endsWith(`/${item.imageName}`)
      );

      if (!image) {
        throw new Error(
          `Existing Cloudinary image not found: ${item.imageName}`
        );
      }

      return { ...item, image };
    });

    console.log("\nReplacing images for:", product.name);

    for (const item of imageRecords) {
      const filePath = path.resolve(
        "product-images/necklaces/necklace-2",
        item.filename
      );

      const result = await cloudinary.uploader.upload(filePath, {
        public_id: item.image.publicId,
        resource_type: "image",
        overwrite: true,
        invalidate: true,
      });

      item.image.url = result.secure_url;

      await product.save();

      console.log("UPDATED:", item.filename);
    }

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
