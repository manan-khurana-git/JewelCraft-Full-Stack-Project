
import "dotenv/config";

import fs from "node:fs";
import path from "node:path";
import products from "../data/products.js";
import cloudinary from "../config/cloudinary.js";

const uploadResults = [];
const failedUploads = [];

const uploadProductImages = async () => {
  console.log("\n====================================");
  console.log("       JEWELCRAFT IMAGE UPLOAD");
  console.log("====================================\n");

  let totalImages = 0;

  for (const product of products) {
    console.log(`\nUploading: ${product.name}`);

    const productImages = [];

    const category = product.category.toLowerCase();
    const productFolder = `jewelcraft/${category}/${product.slug}`;

    for (const relativePath of product.imageFiles) {
      const absolutePath = path.resolve(relativePath);

      try {
        if (!fs.existsSync(absolutePath)) {
          throw new Error(`File not found: ${relativePath}`);
        }

        const extension = path.extname(absolutePath);
        const publicId = path.basename(absolutePath, extension);

        const result = await cloudinary.uploader.upload(
          absolutePath,
          {
            folder: productFolder,
            public_id: publicId,
            resource_type: "image",
            overwrite: false,
          }
        );

        const imageData = {
          url: result.secure_url,
          publicId: result.public_id,
        };

        productImages.push(imageData);
        totalImages++;

        console.log(`  SUCCESS: ${path.basename(absolutePath)}`);
      } catch (error) {
        failedUploads.push({
          product: product.name,
          file: relativePath,
          error: error.message,
        });

        console.error(
          `  FAILED: ${path.basename(absolutePath)} - ${error.message}`
        );
      }
    }

    uploadResults.push({
      name: product.name,
      slug: product.slug,
      images: productImages,
    });
  }

  const outputPath = path.resolve("data/uploadedImages.json");

  fs.writeFileSync(
    outputPath,
    JSON.stringify(
      {
        totalProducts: products.length,
        successfulImages: totalImages,
        failedImages: failedUploads.length,
        products: uploadResults,
        failures: failedUploads,
      },
      null,
      2
    )
  );

  console.log("\n====================================");
  console.log("          UPLOAD SUMMARY");
  console.log("====================================");
  console.log("Products:", products.length);
  console.log("Successful images:", totalImages);
  console.log("Failed images:", failedUploads.length);
  console.log("Saved results:", outputPath);

  if (failedUploads.length > 0) {
    console.log("\nSome images failed. Review the failure list before continuing.");
    process.exitCode = 1;
  } else {
    console.log("\nALL PRODUCT IMAGES UPLOADED SUCCESSFULLY!");
  }
};

uploadProductImages().catch((error) => {
  console.error("Upload process failed:", error.message);
  process.exitCode = 1;
});
