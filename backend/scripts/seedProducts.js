
import "dotenv/config";

import fs from "node:fs";
import path from "node:path";

import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import products from "../data/products.js";

const uploadedImagesPath = path.resolve("data/uploadedImages.json");

const seedProducts = async () => {
  try {
    console.log("\n====================================");
    console.log("      JEWELCRAFT PRODUCT SEED");
    console.log("====================================\n");

    // Check that the Cloudinary upload results exist.
    if (!fs.existsSync(uploadedImagesPath)) {
      throw new Error("uploadedImages.json was not found.");
    }

    const uploadData = JSON.parse(
      fs.readFileSync(uploadedImagesPath, "utf8")
    );

    const uploadedProducts = new Map(
      uploadData.products.map((product) => [
        product.slug,
        product.images,
      ])
    );

    if (products.length !== 20) {
      throw new Error(
        `Expected 20 catalogue products, found ${products.length}.`
      );
    }

    // Validate all catalogue products before updating the database.
    for (const product of products) {
      const images = uploadedProducts.get(product.slug);

      if (!images || images.length === 0) {
        throw new Error(
          `No uploaded images found for ${product.name}.`
        );
      }

      if (
        !Number.isInteger(product.stock) ||
        product.stock < 0
      ) {
        throw new Error(
          `Invalid stock value for ${product.name}.`
        );
      }
    }

    await connectDB();

    let inserted = 0;
    let updated = 0;

    for (const product of products) {
      // Get the older uploaded image data as a fallback.
      const uploadedImages = uploadedProducts.get(product.slug);

      // Find the existing MongoDB product.
      const existingProduct = await Product.findOne({
        slug: product.slug,
      });

      // Preserve existing MongoDB images if available.
      // Otherwise, use uploadedImages.json.
      const productImages =
        existingProduct?.images?.length > 0
          ? existingProduct.images
          : uploadedImages;

      const productData = {
        name: product.name,
        slug: product.slug,
        description: product.description,
        category: product.category,
        price: product.price,
        images: productImages,
        metalType: product.metalType,
        purity: product.purity,
        gemstone: product.gemstone,
        sku: product.sku,
        stock: product.stock,
        isFeatured: product.isFeatured,
        isActive: true,
      };

      const result = await Product.updateOne(
        { slug: product.slug },
        { $set: productData },
        {
          upsert: true,
          runValidators: true,
          setDefaultsOnInsert: true,
        }
      );

      if (result.upsertedCount > 0) {
        inserted++;

        console.log(
          `INSERTED: ${product.name} | Stock: ${product.stock}`
        );
      } else if (result.modifiedCount > 0) {
        updated++;

        console.log(
          `UPDATED: ${product.name} | Stock: ${product.stock} | Existing images preserved`
        );
      } else {
        console.log(
          `UNCHANGED: ${product.name} | Stock: ${product.stock}`
        );
      }
    }

    const totalProducts = await Product.countDocuments();

    // Verify stock and image records for all 20 catalogue products.
    const catalogueSlugs = products.map(
      (product) => product.slug
    );

    const verifiedProducts = await Product.find({
      slug: { $in: catalogueSlugs },
    }).select("name slug stock images");

    console.log("\n====================================");
    console.log("          STOCK VERIFICATION");
    console.log("====================================");

    verifiedProducts.forEach((product) => {
      console.log(
        `${product.name}: ${product.stock} units | Images: ${product.images.length}`
      );
    });

    console.log("\n====================================");
    console.log("          SEED SUMMARY");
    console.log("====================================");

    console.log("New products inserted:", inserted);
    console.log("Existing products updated:", updated);
    console.log(
      "Catalogue products verified:",
      verifiedProducts.length
    );
    console.log("Total products in database:", totalProducts);

    console.log(
      "\nPRODUCT SEED COMPLETED SUCCESSFULLY!"
    );
  } catch (error) {
    console.error("\nPRODUCT SEED FAILED!");
    console.error(error.message);
    process.exitCode = 1;
  } finally {
    const mongoose = await import("mongoose");

    if (mongoose.default.connection.readyState !== 0) {
      await mongoose.default.connection.close();
    }
  }
};

seedProducts();
