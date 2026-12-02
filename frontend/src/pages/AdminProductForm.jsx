
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  ImagePlus,
  X,
  Save,
  LoaderCircle,
  Gem,
  AlertCircle,
  CheckCircle2,
  Package,
  IndianRupee,
  Eye,
  Star,
  UploadCloud,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const categories = [
  "Rings",
  "Necklaces",
  "Earrings",
  "Bracelets",
  "Pendants",
];

const metalTypes = [
  "Gold",
  "Silver",
  "Platinum",
  "Rose Gold",
];

const initialForm = {
  name: "",
  description: "",
  category: "Rings",
  price: "",
  compareAtPrice: "",
  metalType: "Gold",
  purity: "",
  gemstone: "",
  weight: "",
  stock: "10",
  sku: "",
  isFeatured: false,
  isActive: true,
};

const inputClass =
  "h-12 w-full rounded-xl border border-[#E8E1D6] bg-[#FCFBF8] px-4 text-sm text-[#30271E] outline-none transition placeholder:text-[#B5AA9A] focus:border-[#A78651] focus:ring-2 focus:ring-[#A78651]/10";

const labelClass =
  "mb-2 block text-sm font-semibold text-[#514536]";

function SectionHeader({ icon: Icon, title, description }) {
  return (
    <div className="mb-7 flex items-start gap-4">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#F5EFE3] text-[#A78651]">
        <Icon size={21} />
      </div>

      <div>
        <h2 className="text-lg font-semibold text-[#30271E]">
          {title}
        </h2>

        <p className="mt-1 text-sm leading-6 text-[#968A79]">
          {description}
        </p>
      </div>
    </div>
  );
}

function AdminProductForm() {
  const navigate = useNavigate();
  const { id } = useParams();

  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState(initialForm);

  // Existing images already stored in Cloudinary.
  const [existingImages, setExistingImages] = useState([]);

  // Newly selected local image files.
  const [selectedFiles, setSelectedFiles] = useState([]);

  const [previews, setPreviews] = useState([]);

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(isEditMode);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // --------------------------------------------------
  // FETCH PRODUCT DETAILS WHEN EDITING
  // --------------------------------------------------

  useEffect(() => {
    if (!isEditMode) {
      setFetching(false);
      return;
    }

    const fetchProduct = async () => {
      try {
        setFetching(true);
        setError("");

        const token = localStorage.getItem("jewelcraft-token");

        if (!token) {
          throw new Error(
            "Admin session not found. Please sign in again."
          );
        }

        const response = await axios.get(
          `${API_URL}/admin/products/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const product = response.data?.product;

        if (!product) {
          throw new Error("Product details could not be found.");
        }

        setFormData({
          name: product.name || "",
          description: product.description || "",
          category: product.category || "Rings",
          price: product.price ?? "",
          compareAtPrice: product.compareAtPrice ?? "",
          metalType: product.metalType || "Gold",
          purity: product.purity || "",
          gemstone: product.gemstone || "",
          weight: product.weight ?? "",
          stock: product.stock ?? 0,
          sku: product.sku || "",
          isFeatured: Boolean(product.isFeatured),
          isActive: product.isActive !== false,
        });

        setExistingImages(
          Array.isArray(product.images) ? product.images : []
        );
      } catch (err) {
        console.error("Fetch Product Error:", err);

        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load product details."
        );
      } finally {
        setFetching(false);
      }
    };

    fetchProduct();
  }, [id, isEditMode]);

  // --------------------------------------------------
  // CREATE PREVIEWS FOR NEW IMAGES
  // --------------------------------------------------

  useEffect(() => {
    const urls = selectedFiles.map((file) =>
      URL.createObjectURL(file)
    );

    setPreviews(urls);

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
    };
  }, [selectedFiles]);

  // --------------------------------------------------
  // FORM INPUT HANDLING
  // --------------------------------------------------

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));

    setError("");
  };

  // --------------------------------------------------
  // IMAGE SELECTION
  // --------------------------------------------------

  const handleImageChange = (event) => {
    const files = Array.from(event.target.files || []);

    const totalImages =
      existingImages.length + selectedFiles.length;

    const remainingSlots = 5 - totalImages;

    if (remainingSlots <= 0) {
      setError("You can upload a maximum of 5 images.");
      event.target.value = "";
      return;
    }

    if (files.length > remainingSlots) {
      setError(
        `You can select only ${remainingSlots} more image(s). Maximum 5 images allowed.`
      );
      event.target.value = "";
      return;
    }

    const validFiles = files.filter((file) => {
      const validType = [
        "image/jpeg",
        "image/png",
        "image/webp",
      ].includes(file.type);

      const validSize = file.size <= 5 * 1024 * 1024;

      return validType && validSize;
    });

    if (validFiles.length !== files.length) {
      setError(
        "Only JPG, PNG and WebP images up to 5 MB each are allowed."
      );
    } else {
      setError("");
    }

    setSelectedFiles((previous) => [
      ...previous,
      ...validFiles,
    ]);

    event.target.value = "";
  };

  // Remove an existing Cloudinary image from the product.
  const removeExistingImage = (index) => {
    setExistingImages((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );

    setError("");
  };

  // Remove a newly selected image.
  const removeNewImage = (index) => {
    setSelectedFiles((previous) =>
      previous.filter((_, imageIndex) => imageIndex !== index)
    );

    setError("");
  };

  // --------------------------------------------------
  // SLUG GENERATION
  // --------------------------------------------------

  const createSlug = (name) =>
    name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  // --------------------------------------------------
  // UPLOAD NEW IMAGES TO CLOUDINARY
  // --------------------------------------------------

  const uploadImages = async (token) => {
    if (selectedFiles.length === 0) {
      return [];
    }

    const imageData = new FormData();

    selectedFiles.forEach((file) => {
      imageData.append("images", file);
    });

    const response = await axios.post(
      `${API_URL}/upload`,
      imageData,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.data?.images?.length) {
      throw new Error(
        "Image upload did not return any images."
      );
    }

    return response.data.images;
  };

  // --------------------------------------------------
  // FORM SUBMISSION
  // --------------------------------------------------

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!formData.name.trim() || !formData.description.trim()) {
      setError("Please enter the product name and description.");
      return;
    }

    const totalImages =
      existingImages.length + selectedFiles.length;

    if (totalImages === 0) {
      setError("Please upload at least one product image.");
      return;
    }

    if (totalImages > 5) {
      setError("A product can have a maximum of 5 images.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0
    ) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      formData.compareAtPrice !== "" &&
      Number(formData.compareAtPrice) < Number(formData.price)
    ) {
      setError(
        "Compare-at price should not be less than the selling price."
      );
      return;
    }

    if (
      !Number.isInteger(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    if (
      !Number.isInteger(Number(formData.price))
    ) {
      setError("Selling price must be a whole number.");
      return;
    }

    if (
      formData.weight !== "" &&
      (!Number.isFinite(Number(formData.weight)) ||
        Number(formData.weight) < 0)
    ) {
      setError("Please enter a valid product weight.");
      return;
    }

    if (
      formData.compareAtPrice !== "" &&
      (!Number.isInteger(Number(formData.compareAtPrice)) ||
        Number(formData.compareAtPrice) < 0)
    ) {
      setError("Compare-at price must be a valid whole number.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("jewelcraft-token");

      if (!token) {
        throw new Error(
          "Admin session not found. Please sign in again."
        );
      }

      // Upload only newly selected images.
      const uploadedImages = await uploadImages(token);

      // Keep existing images and add newly uploaded images.
      const finalImages = [
        ...existingImages,
        ...uploadedImages,
      ];

      const productData = {
        name: formData.name.trim(),
        slug: createSlug(formData.name),
        description: formData.description.trim(),
        category: formData.category,
        price: Number(formData.price),
        compareAtPrice: Number(formData.compareAtPrice || 0),
        images: finalImages,
        metalType: formData.metalType,
        purity: formData.purity.trim(),
        gemstone: formData.gemstone.trim(),
        weight: Number(formData.weight || 0),
        stock: Number(formData.stock),
        sku: formData.sku.trim().toUpperCase(),
        isFeatured: formData.isFeatured,
        isActive: formData.isActive,
      };

      let response;

      if (isEditMode) {
        // UPDATE EXISTING PRODUCT.
        response = await axios.put(
          `${API_URL}/admin/products/${id}`,
          productData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      } else {
        // CREATE NEW PRODUCT.
        response = await axios.post(
          `${API_URL}/admin/products`,
          productData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
      }

      if (!response.data?.success) {
        throw new Error("Product could not be saved.");
      }

      setSuccess(
        isEditMode
          ? "Product updated successfully!"
          : "Product added successfully!"
      );

      setTimeout(() => {
        navigate("/admin/products", { replace: true });
      }, 1000);
    } catch (err) {
      console.error("Save Product Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to save product. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // LOADING SCREEN
  // --------------------------------------------------

  if (fetching) {
    return (
      <AdminLayout title="Edit Product">
        <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
          <LoaderCircle
            size={36}
            className="animate-spin text-[#A78651]"
          />

          <p className="text-sm text-[#887D6F]">
            Loading product details...
          </p>
        </div>
      </AdminLayout>
    );
  }

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

  return (
    <AdminLayout
      title={isEditMode ? "Edit Product" : "Add New Product"}
    >
      <div className="mx-auto w-full max-w-none pb-12">

        {/* PAGE HEADING */}
        <div className="mb-8">
          <Link
            to="/admin/products"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-[#A78651] transition hover:text-[#806238]"
          >
            <ArrowLeft size={17} />
            Back to Products
          </Link>

          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.22em] text-[#A78651]">
                Catalogue Management
              </p>

              <h1 className="font-serif text-3xl text-[#30271E] sm:text-4xl">
                {isEditMode
                  ? "Edit Jewellery"
                  : "Add New Jewellery"}
              </h1>

              <p className="mt-3 text-sm text-[#887D6F]">
                {isEditMode
                  ? "Update product information, images and inventory."
                  : "Create a new product for your JewelCraft collection."}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#EAE3D8] bg-white px-4 py-2 text-xs font-medium text-[#796A55]">
              <Gem size={15} className="text-[#A78651]" />

              {isEditMode
                ? "Edit Catalogue Item"
                : "New Catalogue Item"}
            </div>
          </div>
        </div>

        {/* ALERTS */}
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
          >
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <p>{error}</p>
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-6 flex items-center gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
          >
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">

          {/* BASIC INFORMATION */}
          <section className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm sm:p-8">
            <SectionHeader
              icon={Package}
              title="Basic Information"
              description="Enter the name, description and category of your jewellery."
            />

            <div className="grid grid-cols-1 gap-x-7 gap-y-6 md:grid-cols-2">

              <div className="md:col-span-2">
                <label htmlFor="product-name" className={labelClass}>
                  Product Name <span className="text-red-500">*</span>
                </label>

                <input
                  id="product-name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Elegant Diamond Ring"
                  required
                  maxLength={120}
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label
                  htmlFor="product-description"
                  className={labelClass}
                >
                  Product Description{" "}
                  <span className="text-red-500">*</span>
                </label>

                <textarea
                  id="product-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the product, its design and special features..."
                  rows={5}
                  required
                  className="w-full resize-y rounded-xl border border-[#E8E1D6] bg-[#FCFBF8] px-4 py-3 text-sm leading-7 text-[#30271E] outline-none transition placeholder:text-[#B5AA9A] focus:border-[#A78651] focus:ring-2 focus:ring-[#A78651]/10"
                />
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className={labelClass}
                >
                  Category <span className="text-red-500">*</span>
                </label>

                <select
                  id="product-category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  {categories.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="product-sku" className={labelClass}>
                  Product SKU <span className="text-red-500">*</span>
                </label>

                <input
                  id="product-sku"
                  name="sku"
                  value={formData.sku}
                  onChange={handleChange}
                  placeholder="e.g. JC-RING-005"
                  required
                  className={`${inputClass} uppercase`}
                />
              </div>
            </div>
          </section>

          {/* PRODUCT IMAGES */}
          <section className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm sm:p-8">
            <SectionHeader
              icon={ImagePlus}
              title="Product Images"
              description="Upload, preview or remove images of your jewellery."
            />

            <div className="mb-5 rounded-xl bg-[#FAF8F3] px-4 py-3 text-xs leading-6 text-[#887D6F]">
              Maximum 5 images · JPG, PNG or WebP · Maximum 5 MB per image
            </div>

            <label
              htmlFor="product-images"
              className="flex min-h-[190px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[#DCCFB9] bg-[#FCFBF8] px-5 py-8 text-center transition hover:border-[#A78651] hover:bg-[#F9F5ED]"
            >
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F2EBDD] text-[#A78651]">
                <UploadCloud size={28} />
              </div>

              <p className="text-sm font-semibold text-[#514536]">
                Click to upload product images
              </p>

              <p className="mt-2 text-xs text-[#968A79]">
                Select images from your computer
              </p>

              <input
                id="product-images"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={handleImageChange}
                className="hidden"
              />
            </label>

            {/* EXISTING IMAGES */}
            {existingImages.length > 0 && (
              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#514536]">
                    Existing Images
                  </h3>

                  <span className="text-xs text-[#968A79]">
                    {existingImages.length} existing
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {existingImages.map((image, index) => (
                    <div
                      key={image.publicId || image.url || index}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#EAE5DC] bg-[#F8F5EF]"
                    >
                      <img
                        src={image.url}
                        alt={`Existing product image ${index + 1}`}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />

                      <button
                        type="button"
                        onClick={() => removeExistingImage(index)}
                        disabled={loading}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-600 shadow-md transition hover:bg-red-50 disabled:opacity-50"
                        aria-label={`Remove existing image ${index + 1}`}
                      >
                        <X size={16} />
                      </button>

                      {index === 0 && selectedFiles.length === 0 && (
                        <span className="absolute bottom-2 left-2 rounded-md bg-[#30271E]/90 px-2 py-1 text-[10px] font-semibold text-white">
                          Main Image
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* NEW IMAGE PREVIEWS */}
            {previews.length > 0 && (
              <div className="mt-7">
                <div className="mb-4 flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-[#514536]">
                    New Images
                  </h3>

                  <span className="text-xs text-[#968A79]">
                    {previews.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
                  {previews.map((preview, index) => (
                    <div
                      key={preview}
                      className="group relative aspect-square overflow-hidden rounded-xl border border-[#EAE5DC] bg-[#F8F5EF]"
                    >
                      <img
                        src={preview}
                        alt={`New product preview ${index + 1}`}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />

                      <button
                        type="button"
                        onClick={() => removeNewImage(index)}
                        disabled={loading}
                        className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-600 shadow-md transition hover:bg-red-50 disabled:opacity-50"
                        aria-label={`Remove new image ${index + 1}`}
                      >
                        <X size={16} />
                      </button>

                      {existingImages.length === 0 && index === 0 && (
                        <span className="absolute bottom-2 left-2 rounded-md bg-[#30271E]/90 px-2 py-1 text-[10px] font-semibold text-white">
                          Main Image
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <p className="mt-5 text-xs text-[#968A79]">
              Total images: {existingImages.length + selectedFiles.length} of 5
            </p>
          </section>

          {/* PRICING AND INVENTORY */}
          <section className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm sm:p-8">
            <SectionHeader
              icon={IndianRupee}
              title="Pricing and Inventory"
              description="Set the selling price, discount price and available stock."
            />

            <div className="grid grid-cols-1 gap-x-7 gap-y-6 md:grid-cols-2">

              <div>
                <label htmlFor="product-price" className={labelClass}>
                  Selling Price (₹){" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="product-price"
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  min="1"
                  step="1"
                  placeholder="24999"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="compare-price" className={labelClass}>
                  Compare-at Price (₹)
                </label>

                <input
                  id="compare-price"
                  type="number"
                  name="compareAtPrice"
                  value={formData.compareAtPrice}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  placeholder="29999"
                  className={inputClass}
                />

                <p className="mt-2 text-xs text-[#A09585]">
                  Optional original price shown before discount.
                </p>
              </div>

              <div>
                <label htmlFor="product-stock" className={labelClass}>
                  Available Stock{" "}
                  <span className="text-red-500">*</span>
                </label>

                <input
                  id="product-stock"
                  type="number"
                  name="stock"
                  value={formData.stock}
                  onChange={handleChange}
                  min="0"
                  step="1"
                  required
                  className={inputClass}
                />
              </div>

              <div>
                <label htmlFor="product-weight" className={labelClass}>
                  Weight (grams)
                </label>

                <input
                  id="product-weight"
                  type="number"
                  name="weight"
                  value={formData.weight}
                  onChange={handleChange}
                  min="0"
                  step="0.01"
                  placeholder="3.5"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* JEWELLERY SPECIFICATIONS */}
          <section className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm sm:p-8">
            <SectionHeader
              icon={Gem}
              title="Jewellery Specifications"
              description="Provide details about the metal, purity and gemstones."
            />

            <div className="grid grid-cols-1 gap-x-7 gap-y-6 md:grid-cols-2">

              <div>
                <label htmlFor="metal-type" className={labelClass}>
                  Metal Type{" "}
                  <span className="text-red-500">*</span>
                </label>

                <select
                  id="metal-type"
                  name="metalType"
                  value={formData.metalType}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  {metalTypes.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="product-purity" className={labelClass}>
                  Purity
                </label>

                <input
                  id="product-purity"
                  name="purity"
                  value={formData.purity}
                  onChange={handleChange}
                  placeholder="e.g. 18K, 22K, 925"
                  className={inputClass}
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="product-gemstone" className={labelClass}>
                  Gemstone
                </label>

                <input
                  id="product-gemstone"
                  name="gemstone"
                  value={formData.gemstone}
                  onChange={handleChange}
                  placeholder="e.g. Diamond, Ruby, Emerald, Pearl"
                  className={inputClass}
                />
              </div>
            </div>
          </section>

          {/* PRODUCT VISIBILITY */}
          <section className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm sm:p-8">
            <SectionHeader
              icon={Eye}
              title="Product Visibility"
              description="Choose how this product appears in your online store."
            />

            <div className="grid gap-4 md:grid-cols-2">

              <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-[#EAE5DC] bg-[#FCFBF8] p-5 transition hover:border-[#C6A46D]">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={formData.isActive}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-[#A78651]"
                />

                <span>
                  <span className="block text-sm font-semibold text-[#514536]">
                    Active Product
                  </span>

                  <span className="mt-2 block text-xs leading-5 text-[#968A79]">
                    Make this product visible to customers in the shop.
                  </span>
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-4 rounded-xl border border-[#EAE5DC] bg-[#FCFBF8] p-5 transition hover:border-[#C6A46D]">
                <input
                  type="checkbox"
                  name="isFeatured"
                  checked={formData.isFeatured}
                  onChange={handleChange}
                  className="mt-1 h-4 w-4 accent-[#A78651]"
                />

                <span>
                  <span className="flex items-center gap-2 text-sm font-semibold text-[#514536]">
                    Featured Product
                    <Star size={15} className="text-[#A78651]" />
                  </span>

                  <span className="mt-2 block text-xs leading-5 text-[#968A79]">
                    Highlight this product in featured collections.
                  </span>
                </span>
              </label>
            </div>
          </section>

          {/* FORM ACTIONS */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm sm:p-6">
            <Link
              to="/admin/products"
              className="rounded-xl border border-[#E8E1D6] px-6 py-3 text-sm font-semibold text-[#796A55] transition hover:border-[#A78651] hover:bg-[#FCFBF8]"
            >
              Cancel
            </Link>

            <button
              type="submit"
              disabled={loading}
              className="flex min-w-[190px] items-center justify-center gap-3 rounded-xl bg-[#A78651] px-7 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8F6D3E] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? (
                <>
                  <LoaderCircle size={18} className="animate-spin" />
                  Saving Product...
                </>
              ) : (
                <>
                  <Save size={18} />
                  {isEditMode ? "Update Product" : "Save Product"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </AdminLayout>
  );
}

export default AdminProductForm;
