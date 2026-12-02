
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";

import { useCart } from "../context/CartContext.jsx";

function Cart() {
  const {
    cartItems,
    cartCount,
    cartSubtotal,
    updateQuantity,
    removeFromCart,
  } = useCart();

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  // Empty Cart
  if (cartItems.length === 0) {
    return (
      <main className="min-h-[70vh] bg-[#FAF8F4] flex items-center justify-center px-5 py-20">
        <div className="max-w-lg w-full text-center">
          <div className="w-24 h-24 mx-auto mb-8 rounded-full bg-[#F0EADF] flex items-center justify-center">
            <ShoppingBag size={38} className="text-[#A78651]" />
          </div>

          <p className="text-xs tracking-[0.3em] uppercase text-[#A78651] mb-4">
            Your Collection
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl text-[#40372C]">
            Your Shopping Bag is Empty
          </h1>

          <p className="text-sm text-[#806B4D] leading-8 mt-5 mb-9">
            Your next favourite piece is waiting to be discovered.
            Explore our collections and find something special.
          </p>

          <Link
            to="/shop"
            className="inline-flex items-center gap-3 bg-[#A78651] hover:bg-[#8F6D3E] text-white px-9 py-4 text-xs tracking-[0.2em] uppercase transition"
          >
            Explore Collection
            <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="w-full bg-[#FAF8F4] py-12 sm:py-16">
      {/* Main Container */}
      <div className="cart-page-container">
        {/* Page Heading */}
        <div className="text-center mb-12 sm:mb-16">
          <p className="text-xs tracking-[0.35em] uppercase text-[#A78651] mb-4">
            Your Collection
          </p>

          <h1 className="font-serif text-4xl sm:text-5xl text-[#40372C]">
            Shopping Bag
          </h1>

          <div className="w-16 h-[1px] bg-[#A78651] mx-auto mt-6 mb-5" />

          <p className="text-sm text-[#806B4D]">
            You have {cartCount} {cartCount === 1 ? "item" : "items"} in your bag.
          </p>
        </div>

        {/* Cart Layout */}
        <div className="cart-page-layout">
          {/* Cart Products */}
          <section className="cart-products">
            {/* Table Heading */}
            <div className="hidden sm:grid grid-cols-[minmax(0,1fr)_145px_125px] gap-5 border-b border-[#DED5C7] pb-5 mb-7">
              <p className="text-[11px] tracking-[0.2em] uppercase text-[#806B4D]">
                Product
              </p>

              <p className="text-[11px] tracking-[0.2em] uppercase text-[#806B4D] text-center">
                Quantity
              </p>

              <p className="text-[11px] tracking-[0.2em] uppercase text-[#806B4D] text-right">
                Total
              </p>
            </div>

            {/* Product List */}
            <div className="space-y-7">
              {cartItems.map((item) => {
                const productImage =
                  item.images?.[0]?.url ||
                  item.image ||
                  "https://placehold.co/400x400?text=JewelCraft";

                const itemTotal =
                  Number(item.price) * item.quantity;

                const stock = Number(item.stock) || 0;

                return (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 sm:grid-cols-[minmax(0,1fr)_145px_125px] gap-5 items-center border-b border-[#DED5C7] pb-7"
                  >
                    {/* Product Details */}
                    <div className="flex gap-5 items-center min-w-0">
                      <Link
                        to={`/products/${item.id}`}
                        className="cart-product-image shrink-0 overflow-hidden"
                      >
                        <img
                          src={productImage}
                          alt={item.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                        />
                      </Link>

                      <div className="min-w-0">
                        <p className="text-[10px] tracking-[0.2em] uppercase text-[#A78651] mb-2">
                          {item.category}
                        </p>

                        <Link
                          to={`/products/${item.id}`}
                          className="font-serif text-base sm:text-lg text-[#40372C] hover:text-[#A78651] transition leading-snug"
                        >
                          {item.name}
                        </Link>

                        <p className="text-sm text-[#806B4D] mt-3">
                          {formatPrice(item.price)}
                        </p>

                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="inline-flex items-center gap-2 text-xs text-[#987B65] hover:text-red-600 mt-4 transition"
                        >
                          <Trash2 size={13} />
                          Remove
                        </button>
                      </div>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center sm:justify-center gap-4">
                      <span className="text-xs text-[#806B4D] sm:hidden">
                        Quantity
                      </span>

                      <div className="flex items-center border border-[#D9CCB9] bg-white">
                        <button
                          type="button"
                          onClick={() => {
                            if (item.quantity <= 1) {
                              removeFromCart(item.id);
                            } else {
                              updateQuantity(
                                item.id,
                                item.quantity - 1
                              );
                            }
                          }}
                          aria-label="Decrease quantity"
                          className="w-10 h-10 flex items-center justify-center text-[#594A36] hover:bg-[#F0EADF] transition"
                        >
                          <Minus size={14} />
                        </button>

                        <span className="w-9 text-center text-sm text-[#40372C] tabular-nums">
                          {item.quantity}
                        </span>

                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              item.quantity + 1
                            )
                          }
                          disabled={item.quantity >= stock}
                          aria-label="Increase quantity"
                          className="w-10 h-10 flex items-center justify-center text-[#594A36] hover:bg-[#F0EADF] transition disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Item Total */}
                    <div className="flex justify-between items-center sm:block sm:text-right">
                      <span className="text-xs text-[#806B4D] sm:hidden">
                        Item Total
                      </span>

                      <p className="text-sm font-medium text-[#40372C]">
                        {formatPrice(itemTotal)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Continue Shopping */}
            <Link
              to="/shop"
              className="inline-flex items-center gap-3 text-xs tracking-[0.18em] uppercase text-[#806B4D] hover:text-[#A78651] mt-9 transition"
            >
              <ArrowLeft size={16} />
              Continue Shopping
            </Link>
          </section>

          {/* Order Summary */}
          <aside className="cart-summary bg-white border border-[#E7DFD3] p-6 sm:p-8 lg:sticky lg:top-28">
            <p className="text-[10px] tracking-[0.25em] uppercase text-[#A78651] mb-3">
              Your Purchase
            </p>

            <h2 className="font-serif text-2xl sm:text-3xl text-[#40372C]">
              Order Summary
            </h2>

            <div className="w-12 h-[1px] bg-[#A78651] mt-5 mb-7" />

            {/* Summary Details */}
            <div className="space-y-5 border-b border-[#E7DFD3] pb-7">
              <div className="flex justify-between items-center gap-4 text-sm">
                <span className="text-[#806B4D]">
                  Subtotal ({cartCount} items)
                </span>

                <span className="text-[#40372C] font-medium tabular-nums">
                  {formatPrice(cartSubtotal)}
                </span>
              </div>

              <div className="flex justify-between items-start gap-4 text-sm">
                <span className="text-[#806B4D]">
                  Shipping
                </span>

                <span className="text-[#806B4D] text-right text-xs">
                  Calculated at checkout
                </span>
              </div>
            </div>

            {/* Grand Total */}
            <div className="flex justify-between items-center gap-4 py-7">
              <span className="font-serif text-xl text-[#40372C]">
                Subtotal
              </span>

              <span className="font-serif text-xl text-[#A78651] font-medium tabular-nums">
                {formatPrice(cartSubtotal)}
              </span>
            </div>

            {/* Checkout */}
            <Link
              to="/checkout"
              className="w-full flex items-center justify-center gap-3 bg-[#A78651] hover:bg-[#8F6D3E] text-white py-4 text-xs tracking-[0.2em] uppercase transition"
            >
              Proceed to Checkout
              <ArrowRight size={15} />
            </Link>

            {/* Security */}
            <div className="flex items-center justify-center gap-2 mt-6 text-[#806B4D]">
              <ShieldCheck size={17} />

              <span className="text-[11px] tracking-wide">
                Secure Shopping Experience
              </span>
            </div>

            <div className="border-t border-[#E7DFD3] mt-6 pt-5 text-center">
              <p className="font-serif text-sm italic text-[#A78651]">
                Your Jewellery, Your Design.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;
