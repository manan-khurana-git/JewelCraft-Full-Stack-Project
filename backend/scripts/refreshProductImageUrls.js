
import "dotenv/config";

import mongoose from "mongoose";

import connectDB from "../config/db.js";
import cloudinary from "../config/cloudinary.js";
import Product from "../models/Product.js";
import products from "../data/products.js";

const refreshProductImageUrls = async () => {
  try {
    console.log("\n====================================");
    console.log("   JEWELCRAFT IMAGE URL REFRESH");
    console.log("====================================\n");

    await connectDB();

    let updatedProducts = 0;
    let updatedImages = 0;

    for (const catalogueProduct of products) {
      const product = await Product.findOne({
        slug: catalogueProduct.slug,
      });

      if (!product) {
        console.log(`NOT FOUND: ${catalogueProduct.name}`);
        continue;
      }

      if (!product.images || product.images.length === 0) {
        console.log(`NO IMAGES: ${product.name}`);
        continue;
      }

      let productChanged = false;

      for (const image of product.images) {
        if (!image.publicId) {
          throw new Error(
            `Missing Cloudinary publicId for ${product.name}`
          );
        }

        // Retrieve the current Cloudinary resource URL.
        const resource = await cloudinary.api.resource(
          image.publicId,
          { resource_type: "image" }
        );

        if (!resource.secure_url) {
          throw new Error(
            `No secure URL returned for ${image.publicId}`
          );
        }

        image.url = resource.secure_url;

        updatedImages++;
        productChanged = true;
      }

      if (productChanged) {
        await product.save();
        updatedProducts++;
      }

      console.log(`REFRESHED: ${product.name}`);
    }

    console.log("\n====================================");
    console.log("          REFRESH SUMMARY");
    console.log("====================================");
    console.log("Products refreshed:", updatedProducts);
    console.log("Image URLs refreshed:", updatedImages);
    console.log("\nIMAGE URL REFRESH COMPLETED!");
  } catch (error) {
    console.error("\nIMAGE REFRESH FAILED!");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.connection.close();
    }
  }
};

refreshProductImageUrls();
