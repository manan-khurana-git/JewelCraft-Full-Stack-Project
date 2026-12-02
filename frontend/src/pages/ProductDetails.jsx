
import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import api from "../services/api.js";

function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get(`/products/${id}`);

        setProduct(response.data.product);
        setSelectedImage(0);
      } catch (err) {
        setError(
          err.response?.data?.message ||
          "Unable to load this product. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[#FAF8F4]">
        <p className="text-[#806B4D] font-serif text-xl">
          Loading your jewellery...
        </p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center bg-[#FAF8F4] px-5 text-center">
        <h2 className="font-serif text-3xl text-[#33271D] mb-4">
          Product Not Found
        </h2>

        <p className="text-[#806B4D] mb-6">
          {error || "This product is currently unavailable."}
        </p>

        <Link
          to="/shop"
          className="bg-[#A78651] text-white px-6 py-3 text-sm tracking-widest uppercase"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  const images = product.images || [];
  const hasImages = images.length > 0;

  return (
    <main className="bg-[#FAF8F4] py-8 sm:py-10">

      {/* Centred Main Container */}
      <div className="w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12">

        {/* Centred Product Content */}
        <div className="w-full max-w-[1200px] mx-auto">

          {/* Continue Shopping */}
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 text-sm text-[#806B4D] hover:text-[#A78651] transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Continue Shopping
          </Link>

          {/* Product Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14 xl:gap-20 items-start">

            {/* Product Images */}
            <div className="w-full max-w-[480px] mx-auto">

              {/* Main Product Image */}
              <div className="w-full aspect-square overflow-hidden bg-[#F0EADF]">
                {hasImages ? (
                  <img
                    src={images[selectedImage]?.url}
                    alt={product.name}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#806B4D]">
                    Image unavailable
                  </div>
                )}
              </div>

              {/* Product Thumbnails */}
              {images.length > 1 && (
                <div className="grid grid-cols-4 gap-3 mt-4">
                  {images.map((image, index) => (
                    <button
                      key={image.publicId || index}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      aria-label={`View product image ${index + 1}`}
                      className={`aspect-square overflow-hidden bg-[#F0EADF] border-2 transition-colors ${
                        selectedImage === index
                          ? "border-[#A78651]"
                          : "border-transparent hover:border-[#C9B38E]"
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={`${product.name} view ${index + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Information */}
            <div className="w-full max-w-[560px] mx-auto lg:pt-8">

              {/* Category */}
              <p className="text-xs tracking-[0.3em] uppercase text-[#A78651] mb-4">
                {product.category}
              </p>

              {/* Product Name */}
              <h1 className="font-serif text-3xl sm:text-4xl text-[#33271D] leading-tight mb-5">
                {product.name}
              </h1>

              {/* Price */}
              <p className="text-2xl text-[#806B4D] mb-7">
                ₹{Number(product.price).toLocaleString("en-IN")}
              </p>

              {/* Description */}
              <div className="border-t border-[#DED5C7] pt-6">
                <h3 className="font-serif text-xl text-[#33271D] mb-3">
                  Product Description
                </h3>

                <p className="text-sm leading-7 text-[#806B4D]">
                  {product.description}
                </p>
              </div>

              {/* Specifications */}
              <div className="border-t border-[#DED5C7] mt-7 pt-6">
                <h3 className="font-serif text-xl text-[#33271D] mb-5">
                  Product Specifications
                </h3>

                <div className="space-y-4 text-sm">

                  <div className="flex justify-between gap-4">
                    <span className="text-[#806B4D]">Metal Type</span>
                    <span className="text-[#33271D] text-right">
                      {product.metalType || "Not specified"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-[#806B4D]">Purity</span>
                    <span className="text-[#33271D] text-right">
                      {product.purity || "Not specified"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-[#806B4D]">Gemstone</span>
                    <span className="text-[#33271D] text-right">
                      {product.gemstone || "Not specified"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-[#806B4D]">Weight</span>
                    <span className="text-[#33271D] text-right">
                      {product.weight > 0
                        ? `${product.weight} g`
                        : "Not specified"}
                    </span>
                  </div>

                  <div className="flex justify-between gap-4">
                    <span className="text-[#806B4D]">Availability</span>
                    <span
                      className={
                        product.stock > 0
                          ? "text-green-700"
                          : "text-red-600"
                      }
                    >
                      {product.stock > 0 ? "In Stock" : "Out of Stock"}
                    </span>
                  </div>

                </div>
              </div>

              {/* SKU */}
              <div className="border-t border-[#DED5C7] mt-7 pt-6">
                <p className="text-xs text-[#806B4D] tracking-wide">
                  SKU: {product.sku || "Not available"}
                </p>
              </div>

            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default ProductDetails;
