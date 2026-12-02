
import mongoose from "mongoose";
import Product from "../models/Product.js";
import cloudinary from "../config/cloudinary.js";

// @desc    Get all products, including inactive products
// @route   GET /api/admin/products
export const getAdminProducts = async (req, res) => {
  try {
    const {
      search = "",
      category = "",
      status = "all",
      page = 1,
      limit = 20,
      sort = "newest",
    } = req.query;

    const filter = {};

    if (category) {
      filter.category = category;
    }

    if (status === "active") {
      filter.isActive = true;
    } else if (status === "inactive") {
      filter.isActive = false;
    }

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      filter.$or = [
        { name: { $regex: escapedSearch, $options: "i" } },
        { sku: { $regex: escapedSearch, $options: "i" } },
        { slug: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const limitNumber = Math.min(
      100,
      Math.max(1, Number(limit) || 20)
    );

    let sortOption = { createdAt: -1 };

    if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "price-low") {
      sortOption = { price: 1 };
    } else if (sort === "price-high") {
      sortOption = { price: -1 };
    } else if (sort === "name") {
      sortOption = { name: 1 };
    }

    const [products, totalProducts] = await Promise.all([
      Product.find(filter)
        .sort(sortOption)
        .skip((pageNumber - 1) * limitNumber)
        .limit(limitNumber),

      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      totalProducts,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalProducts / limitNumber),
      products,
    });
  } catch (error) {
    console.error("Admin Get Products Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve products.",
    });
  }
};

// @desc    Get a single product for admin editing
// @route   GET /api/admin/products/:id
export const getAdminProductById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    return res.status(200).json({
      success: true,
      product,
    });
  } catch (error) {
    console.error("Admin Get Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to retrieve product.",
    });
  }
};

// @desc    Update product and clean up removed Cloudinary images
// @route   PUT /api/admin/products/:id
export const updateAdminProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Only allow these product fields to be updated.
    const allowedFields = [
      "name",
      "slug",
      "description",
      "category",
      "price",
      "compareAtPrice",
      "images",
      "metalType",
      "purity",
      "gemstone",
      "weight",
      "stock",
      "sku",
      "isFeatured",
      "isActive",
    ];

    // Keep the old image list for comparison.
    const oldImages = (product.images || []).map((image) => ({
      url: image.url,
      publicId: image.publicId,
    }));

    // Update only fields supplied in the request.
    for (const field of allowedFields) {
      if (Object.prototype.hasOwnProperty.call(req.body, field)) {
        product[field] = req.body[field];
      }
    }

    // Save MongoDB changes before deleting any Cloudinary images.
    await product.save();

    // Identify old Cloudinary images no longer used by the product.
    const remainingPublicIds = new Set(
      (product.images || [])
        .map((image) => image.publicId)
        .filter(Boolean)
    );

    const removedPublicIds = [
      ...new Set(
        oldImages
          .map((image) => image.publicId)
          .filter(
            (publicId) =>
              publicId && !remainingPublicIds.has(publicId)
          )
      ),
    ];

    // Delete only images that were removed from the product.
    const cleanupResults = await Promise.allSettled(
      removedPublicIds.map((publicId) =>
        cloudinary.uploader.destroy(publicId)
      )
    );

    const cleanupFailed = cleanupResults.some(
      (result) =>
        result.status === "rejected" ||
        result.value?.result === "error"
    );

    return res.status(200).json({
      success: true,
      message: cleanupFailed
        ? "Product updated, but some removed images could not be deleted from Cloudinary."
        : "Product updated successfully.",
      product,
      imageCleanup: {
        removedImages: removedPublicIds.length,
        failed: cleanupFailed,
      },
    });
  } catch (error) {
    console.error("Admin Update Product Error:", error);

    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: "A product with this SKU or slug already exists.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: "Unable to update product.",
    });
  }
};

// @desc    Delete product and its Cloudinary images
// @route   DELETE /api/admin/products/:id
export const deleteAdminProduct = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID.",
      });
    }

    const product = await Product.findById(id);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found.",
      });
    }

    // Delete the database record first.
    await Product.deleteOne({ _id: product._id });

    // Clean up associated Cloudinary images.
    const publicIds = [
      ...new Set(
        (product.images || [])
          .map((image) => image.publicId)
          .filter(Boolean)
      ),
    ];

    const cleanupResults = await Promise.allSettled(
      publicIds.map((publicId) =>
        cloudinary.uploader.destroy(publicId)
      )
    );

    const cleanupFailed = cleanupResults.some(
      (result) =>
        result.status === "rejected" ||
        result.value?.result === "error"
    );

    return res.status(200).json({
      success: true,
      message: cleanupFailed
        ? "Product deleted. Some images could not be removed from Cloudinary."
        : "Product and associated images deleted successfully.",
    });
  } catch (error) {
    console.error("Admin Delete Product Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete product.",
    });
  }
};
