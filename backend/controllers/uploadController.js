
import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = (file) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "jewelcraft/products",
        resource_type: "image",
      },
      (error, result) => {
        if (error) {
          reject(error);
        } else {
          resolve({
            url: result.secure_url,
            publicId: result.public_id,
          });
        }
      }
    );

    stream.end(file.buffer);
  });
};

export const uploadImage = async (req, res) => {
  const files = [
    ...(req.files?.image || []),
    ...(req.files?.images || []),
  ];

  if (files.length === 0) {
    return res.status(400).json({
      success: false,
      message: "Please select at least one image.",
    });
  }

  const uploadedImages = [];

  try {
    const results = await Promise.all(
      files.map(async (file) => {
        const image = await uploadToCloudinary(file);
        uploadedImages.push(image);
        return image;
      })
    );

    return res.status(201).json({
      success: true,
      message: `${results.length} image(s) uploaded successfully.`,
      images: results,
      // Retain the previous single-image response property
      image: results[0],
    });
  } catch (error) {
    console.error("Cloudinary upload error:", error.message);

    // Clean up any images uploaded before a failure
    await Promise.all(
      uploadedImages.map((image) =>
        cloudinary.uploader.destroy(image.publicId).catch(() => null)
      )
    );

    return res.status(500).json({
      success: false,
      message: "Image upload failed. Please try again.",
    });
  }
};
