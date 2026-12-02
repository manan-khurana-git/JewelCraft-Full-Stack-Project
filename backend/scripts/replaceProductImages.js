
import "dotenv/config";

import fs from "node:fs";
import path from "node:path";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

const args = process.argv.slice(2);
const productSlug = args[0];
const imageArguments = args.slice(1);

const replaceProductImages = async () => {
  try {
    if (!productSlug || imageArguments.length === 0) {
      throw new Error(
        'Usage: npm run replace:images -- "product-slug" "imageName=path/to/image.png"'
      );
    }

    // Validate all arguments and local files first.
    const replacements = imageArguments.map((argument) => {
      const separator = argument.indexOf("=");

      if (separator === -1) {
        throw new Error(`Invalid image argument: ${argument}`);
      }

      const imageName = argument.slice(0, separator).trim();
      const relativePath = argument.slice(separator + 1).trim();

      if (!imageName || !relativePath) {
        throw new Error(`Invalid image argument: ${argument}`);
      }

      const filePath = path.resolve(relativePath);

      if (!fs.existsSync(filePath)) {
        throw new Error(`Image file not found: ${filePath}`);
      }

      return {
        imageName,
        filePath,
      };
    });

    if (new Set(replacements.map((item) => item.imageName)).size !== replacements.length) {
      throw new Error("Duplicate image names were provided.");
    }

    await connectDB();

    const product = await Product.findOne({ slug: productSlug });

    if (!product) {
      throw new Error(`Product not found: ${productSlug}`);
    }

    // Confirm every matching MongoDB image record exists before uploading.
    const updates = replacements.map((item) => {
      const image = product.images.find((entry) =>
        entry.publicId.endsWith(`/${item.imageName}`)
      );

      if (!image) {
        throw new Error(
          `Existing image record not found for: ${item.imageName}`
        );
      }

      return {
        ...item,
        image,
      };
    });

    console.log("\n====================================");
    console.log("     JEWELCRAFT IMAGE REPLACEMENT");
    console.log("====================================");
    console.log("Product:", product.name);

    for (const item of updates) {
      const result = await cloudinary.uploader.upload(item.filePath, {
        public_id: item.image.publicId,
        resource_type: "image",
        overwrite: true,
        invalidate: true,
      });

      item.image.url = result.secure_url;

      await product.save();

      console.log("UPDATED:", item.imageName);
    }

    console.log("\nSUCCESS: All requested images replaced.");
    console.log("Other product images and product details preserved.");
  } catch (error) {
    console.error("\nIMAGE REPLACEMENT FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

replaceProductImages();
