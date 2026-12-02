
import "dotenv/config";

import path from "node:path";
import mongoose from "mongoose";

import connectDB from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";

const productSlug = "golden-temple-radiance-necklace-set";

const replaceFrontImage = async () => {
  try {
    await connectDB();

    const product = await Product.findOne({ slug: productSlug });

    if (!product) {
      throw new Error("Necklace-3 product was not found.");
    }

    const existingImage = product.images.find((image) =>
      image.publicId.endsWith("/front")
    );

    if (!existingImage) {
      throw new Error("Existing front image record was not found.");
    }

    const filePath = path.resolve(
      "product-images/necklaces/necklace-3/front.png"
    );

    console.log("\nReplacing front image for:", product.name);

    const result = await cloudinary.uploader.upload(filePath, {
      public_id: existingImage.publicId,
      resource_type: "image",
      overwrite: true,
      invalidate: true,
    });

    existingImage.url = result.secure_url;

    await product.save();

    console.log("\nSUCCESS: Front image replaced.");
    console.log("Full-set image preserved.");
    console.log("Lifestyle image preserved.");
    console.log("All product details unchanged.");
  } catch (error) {
    console.error("\nIMAGE REPLACEMENT FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

replaceFrontImage();
