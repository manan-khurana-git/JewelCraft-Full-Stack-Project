
import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";

import api from "../services/api.js";
import ProductCard from "../components/ProductCard.jsx";

const categories = [
  "All",
  "Rings",
  "Necklaces",
  "Earrings",
  "Bracelets",
  "Pendants",
];

function Shop() {
  const [products, setProducts] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch products from MongoDB
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/products", {
          params: {
            limit: 100,
            sort: "newest",
          },
        });

        setProducts(response.data.products || []);
      } catch (err) {
        console.error("Shop products error:", err);
        setError("Unable to load products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Search, category filtering and sorting
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "All") {
      result = result.filter(
        (product) => product.category === selectedCategory
      );
    }

    if (searchTerm.trim()) {
      const search = searchTerm.trim().toLowerCase();

      result = result.filter((product) =>
        product.name.toLowerCase().includes(search)
      );
    }

    if (sortBy === "price-low") {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-high") {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result.sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
      );
    }

    return result;
  }, [products, selectedCategory, searchTerm, sortBy]);

  return (
    <main className="min-h-screen w-full bg-[#FAF8F4]">

      {/* Shop Heading */}
      <section className="w-full text-center px-5 pt-16 pb-10">
        <p className="text-xs tracking-[0.35em] text-[#A78651] uppercase mb-3">
          Discover Your Style
        </p>

        <h1 className="font-serif text-4xl sm:text-5xl text-[#33271D]">
          Shop Jewellery
        </h1>

        <p className="text-sm text-[#8A7968] mt-4">
          Explore our collection of timeless designs.
        </p>
      </section>

      {/* Search, Sorting and Categories */}
      <section className="w-full px-5 pb-8">

        {/* Search and Sorting */}
        <div className="w-full flex flex-col sm:flex-row items-center justify-center gap-4">

          {/* Search Bar */}
          <div className="relative w-full sm:w-[420px]">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-[#A78651] pointer-events-none"
            />

            <input
              type="text"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search jewellery..."
              style={{ paddingLeft: "48px" }}
              className="w-full h-12 bg-white border border-[#E5DED2] pr-4 text-sm outline-none focus:border-[#A78651]"
            />
          </div>

          {/* Sorting */}
          <select
            value={sortBy}
            onChange={(event) => setSortBy(event.target.value)}
            className="w-full sm:w-[210px] h-12 bg-white border border-[#E5DED2] px-4 text-sm text-[#594A36] outline-none focus:border-[#A78651]"
          >
            <option value="newest">Newest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>

        </div>

        {/* Category Filters */}
        <div className="w-full flex flex-wrap items-center justify-center gap-3 mt-8">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-5 py-2.5 text-xs tracking-wider uppercase border transition ${
                selectedCategory === category
                  ? "bg-[#A78651] border-[#A78651] text-white"
                  : "bg-transparent border-[#D8CCBA] text-[#594A36] hover:border-[#A78651]"
              }`}
            >
              {category}
            </button>
          ))}
        </div>

      </section>

      {/* Product Count */}
      <section className="w-full px-5 pb-5">
        <p className="text-sm text-[#8A7968] text-center">
          Showing {filteredProducts.length} products
        </p>
      </section>

      {/* Product Grid */}
      <section className="w-full pb-20">

        {loading ? (
          <div className="text-center py-24 text-[#8A7968]">
            Loading our collection...
          </div>
        ) : error ? (
          <div className="text-center py-24 text-red-600">
            {error}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-24">
            <h2 className="font-serif text-2xl text-[#33271D]">
              No products found
            </h2>

            <p className="text-sm text-[#8A7968] mt-2">
              Try another search or category.
            </p>

            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
              }}
              className="mt-5 text-sm text-[#A78651] underline"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="w-full flex justify-center px-5">
            <div className="w-full max-w-[1280px] grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-5 gap-y-12">
              {filteredProducts.map((product) => (
                <ProductCard
                  key={product._id}
                  product={product}
                />
              ))}
            </div>
          </div>
        )}

      </section>
    </main>
  );
}

export default Shop;
