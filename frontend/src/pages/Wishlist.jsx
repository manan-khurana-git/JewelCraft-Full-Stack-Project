
import { Link } from "react-router-dom";
import { Heart, ArrowRight } from "lucide-react";

import ProductCard from "../components/ProductCard.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

function Wishlist() {
  const { wishlistItems } = useWishlist();

  return (
    <main className="w-full bg-[#FAF8F3] min-h-[60vh] py-12 sm:py-16">
      <div className="site-container">

        {/* Page Heading */}
        <div className="text-center mb-10 sm:mb-14">
          <p className="text-xs tracking-[0.3em] uppercase text-[#A78651] mb-3">
            Your Personal Collection
          </p>

          <h1 className="text-3xl sm:text-4xl font-serif text-[#40372C]">
            My Wishlist
          </h1>

          <p className="text-sm text-[#806B4D] mt-3">
            Your favourite pieces, all in one place.
          </p>
        </div>

        {wishlistItems.length === 0 ? (

          /* Empty Wishlist */
          <div className="flex flex-col items-center justify-center text-center py-16">
            <div className="w-20 h-20 rounded-full bg-[#F0EADF] flex items-center justify-center mb-6">
              <Heart
                size={34}
                strokeWidth={1.3}
                className="text-[#A78651]"
              />
            </div>

            <h2 className="text-xl sm:text-2xl font-serif text-[#40372C]">
              Your Wishlist is Empty
            </h2>

            <p className="text-sm text-[#806B4D] mt-3 max-w-md">
              You haven't saved any jewellery yet.
              Explore our collection and add your favourite pieces here.
            </p>

            <Link
              to="/shop"
              className="mt-8 inline-flex items-center gap-3 bg-[#A78651] hover:bg-[#8F6D3E] text-white px-7 py-3.5 text-xs tracking-widest uppercase transition-colors"
            >
              Explore Collection
              <ArrowRight size={16} />
            </Link>
          </div>

        ) : (

          /* Wishlist Product Grid */
          <>
            <div className="flex items-center justify-between border-b border-[#E5DED2] pb-4 mb-8">
              <p className="text-sm text-[#806B4D]">
                {wishlistItems.length}{" "}
                {wishlistItems.length === 1 ? "Item" : "Items"} Saved
              </p>

              <Link
                to="/shop"
                className="text-xs text-[#A78651] hover:text-[#8F6D3E] tracking-wider uppercase flex items-center gap-2"
              >
                Continue Shopping
                <ArrowRight size={14} />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-10">
              {wishlistItems.map((product) => (
                <ProductCard
                  key={product.id || product._id}
                  product={product}
                />
              ))}
            </div>
          </>
        )}

      </div>
    </main>
  );
}

export default Wishlist;
