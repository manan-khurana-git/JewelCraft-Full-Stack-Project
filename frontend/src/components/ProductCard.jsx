
import {
  Heart,
  ShoppingBag,
  Minus,
  Plus,
} from "lucide-react";

import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

function ProductCard({ product }) {
  const {
    cartItems,
    addToCart,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const {
    toggleWishlist,
    isInWishlist,
  } = useWishlist();

  const productId = product.id || product._id;
  const stock = Number(product.stock) || 0;

  const cartItem = cartItems.find(
    (item) => String(item.id) === String(productId)
  );

  const quantity = cartItem?.quantity || 0;
  const isWishlisted = isInWishlist(productId);

  const productImage =
    product.images?.[0]?.url ||
    product.image ||
    "https://placehold.co/600x600?text=JewelCraft";

  const handleDecrease = () => {
    if (quantity <= 1) {
      removeFromCart(productId);
    } else {
      updateQuantity(productId, quantity - 1);
    }
  };

  const handleIncrease = () => {
    if (quantity < stock) {
      updateQuantity(productId, quantity + 1);
    }
  };

  return (
    <div className="group">
      <div className="relative overflow-hidden bg-[#F0EADF] aspect-[4/5]">

        {/* Product Image */}
        <Link to={`/products/${productId}`}>
          <img
            src={productImage}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </Link>

        {/* Product Badge */}
        {product.badge && (
          <span className="absolute top-4 left-4 bg-[#A78651] text-white text-[10px] tracking-widest px-3 py-2 uppercase">
            {product.badge}
          </span>
        )}

        {/* Wishlist Button */}
        <button
          type="button"
          aria-label={
            isWishlisted
              ? "Remove from wishlist"
              : "Add to wishlist"
          }
          aria-pressed={isWishlisted}
          onClick={() => toggleWishlist(product)}
          className={`absolute top-4 right-4 p-2 rounded-full transition ${
            isWishlisted
              ? "bg-white text-red-500"
              : "bg-white/90 text-[#594A36] hover:bg-white hover:text-red-500"
          }`}
        >
          <Heart
            size={18}
            fill={isWishlisted ? "currentColor" : "none"}
          />
        </button>

        {/* Add to Cart / Quantity Controls */}
        <div className="absolute bottom-0 left-0 w-full">
          {stock <= 0 ? (
            <button
              type="button"
              disabled
              className="w-full bg-gray-500 text-white py-3 flex items-center justify-center gap-2 cursor-not-allowed"
            >
              <span className="text-xs tracking-widest uppercase">
                Out of Stock
              </span>
            </button>
          ) : quantity === 0 ? (
            <button
              type="button"
              onClick={() => addToCart(product)}
              className="w-full bg-[#A78651] text-white py-3 flex items-center justify-center gap-2 hover:bg-[#8F6D3E] transition-colors"
            >
              <ShoppingBag size={16} />

              <span className="text-xs tracking-widest uppercase">
                Add to Cart
              </span>
            </button>
          ) : (
            <div className="w-full bg-[#A78651] text-white py-2.5 px-3 flex items-center justify-between">

              <button
                type="button"
                onClick={handleDecrease}
                aria-label="Decrease quantity"
                className="w-9 h-8 flex items-center justify-center hover:bg-white/20 rounded transition"
              >
                <Minus size={17} />
              </button>

              <span className="text-sm font-medium tabular-nums">
                {quantity}
              </span>

              <button
                type="button"
                onClick={handleIncrease}
                disabled={quantity >= stock}
                aria-label="Increase quantity"
                className="w-9 h-8 flex items-center justify-center hover:bg-white/20 rounded transition disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus size={17} />
              </button>

            </div>
          )}
        </div>
      </div>

      {/* Product Information */}
      <Link
        to={`/products/${productId}`}
        className="block pt-4 text-center"
      >
        <p className="text-[10px] text-[#A78651] tracking-[0.2em] uppercase mb-2">
          {product.category}
        </p>

        <h3 className="text-sm md:text-base font-serif text-[#40372C]">
          {product.name}
        </h3>

        <p className="text-sm text-[#806B4D] mt-2">
          ₹{Number(product.price).toLocaleString("en-IN")}
        </p>
      </Link>
    </div>
  );
}

export default ProductCard;
