
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

import {
  Search,
  Package,
  Plus,
  RefreshCw,
  Trash2,
  Edit3,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  Gem,
  Filter,
  X,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const categories = [
  "Rings",
  "Necklaces",
  "Earrings",
  "Bracelets",
  "Pendants",
];

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);

  const [deletingId, setDeletingId] = useState(null);

  // FETCH PRODUCTS
  const fetchProducts = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const token = localStorage.getItem("jewelcraft-token");

        if (!token) {
          setError("Admin session not found. Please sign in again.");
          return;
        }

        const response = await axios.get(
          `${API_URL}/admin/products`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            params: {
              search,
              category,
              status,
              sort,
              page,
              limit: 10,
            },
          }
        );

        if (!response.data?.success) {
          throw new Error("Unable to retrieve products.");
        }

        setProducts(response.data.products || []);
        setTotalProducts(response.data.totalProducts || 0);
        setTotalPages(response.data.totalPages || 1);
      } catch (err) {
        console.error("Admin Products Error:", err);

        if (err.response?.status === 401) {
          setError("Your session has expired. Please sign in again.");
        } else if (err.response?.status === 403) {
          setError("Administrator access is required.");
        } else {
          setError(
            err.response?.data?.message ||
              "Unable to load products. Please try again."
          );
        }
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [search, category, status, sort, page]
  );

  // SEARCH DEBOUNCE
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchProducts]);

  // DELETE PRODUCT
  const handleDelete = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to permanently delete "${product.name}"?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(product._id);
      setError("");

      const token = localStorage.getItem("jewelcraft-token");

      if (!token) {
        throw new Error("Admin session not found. Please sign in again.");
      }

      await axios.delete(
        `${API_URL}/admin/products/${product._id}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (products.length === 1 && page > 1) {
        setPage((previous) => previous - 1);
      } else {
        await fetchProducts(true);
      }
    } catch (err) {
      console.error("Delete Product Error:", err);

      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to delete this product."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // CLEAR FILTERS
  const clearFilters = () => {
    setSearch("");
    setCategory("");
    setStatus("all");
    setSort("newest");
    setPage(1);
  };

  const hasFilters =
    search || category || status !== "all" || sort !== "newest";

  return (
    <AdminLayout
      title="Product Management"
      onRefresh={() => fetchProducts(true)}
      refreshing={refreshing || loading}
    >
      {/* PAGE INTRODUCTION */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#A78651]">
            Catalogue Management
          </p>

          <h1 className="font-serif text-3xl text-[#30271E] sm:text-4xl">
            Your Jewellery Catalogue
          </h1>

          <p className="mt-2 text-sm text-[#887D6F]">
            Manage your jewellery catalogue, prices and inventory.
          </p>
        </div>

        {/* ADD PRODUCT BUTTON */}
        <Link
          to="/admin/products/new"
          className="flex items-center gap-2 rounded-lg bg-[#A78651] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#8F6D3E]"
        >
          <Plus size={18} />
          Add Product
        </Link>
      </div>

      {/* SUMMARY CARDS */}
      <div className="mb-8 grid gap-5 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#887D6F]">
              Total Products
            </p>

            <div className="rounded-xl bg-[#F6F0E5] p-3 text-[#A78651]">
              <Package size={21} />
            </div>
          </div>

          <h2 className="mt-4 text-3xl font-semibold text-[#30271E]">
            {loading ? "—" : totalProducts}
          </h2>

          <p className="mt-2 text-xs text-[#A09585]">
            Products matching your current filters
          </p>
        </div>

        <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm text-[#887D6F]">
              Current Page
            </p>

            <div className="rounded-xl bg-[#F6F0E5] p-3 text-[#A78651]">
              <Filter size={21} />
            </div>
          </div>

          <h2 className="mt-4 text-3xl font-semibold text-[#30271E]">
            {loading ? "—" : `${page} / ${totalPages}`}
          </h2>

          <p className="mt-2 text-xs text-[#A09585]">
            Showing up to 10 products per page
          </p>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-3">
            <AlertCircle
              size={21}
              className="shrink-0 text-red-600"
            />

            <p className="text-sm text-red-700">
              {error}
            </p>
          </div>

          <button
            type="button"
            onClick={() => fetchProducts(true)}
            className="text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* SEARCH AND FILTERS */}
      <section className="mb-8 rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5">
          <h2 className="text-lg font-semibold text-[#30271E]">
            Search and Filter
          </h2>

          <p className="mt-1 text-xs text-[#9A8D7B]">
            Find products by name, category, status or price.
          </p>
        </div>

        <div className="grid min-w-0 gap-4 md:grid-cols-2 xl:grid-cols-4">

          {/* SEARCH INPUT */}
          <div className="flex h-12 min-w-0 items-center gap-3 rounded-lg border border-[#EAE5DC] bg-[#FCFBF8] px-4 transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/10">
            <Search
              size={18}
              className="shrink-0 text-[#A78651]"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              placeholder="Search name, SKU or slug..."
              className="h-full min-w-0 w-full border-0 bg-transparent p-0 text-sm text-[#30271E] outline-none placeholder:text-[#A09585] focus:border-0 focus:outline-none focus:ring-0"
            />

            {search && (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="shrink-0 text-[#968A79] hover:text-[#A78651]"
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* CATEGORY FILTER */}
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            className="h-12 min-w-0 rounded-lg border border-[#EAE5DC] bg-[#FCFBF8] px-4 text-sm text-[#514536] outline-none focus:border-[#A78651]"
          >
            <option value="">All Categories</option>

            {categories.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>

          {/* STATUS FILTER */}
          <select
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
            className="h-12 min-w-0 rounded-lg border border-[#EAE5DC] bg-[#FCFBF8] px-4 text-sm text-[#514536] outline-none focus:border-[#A78651]"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          {/* SORT */}
          <select
            value={sort}
            onChange={(event) => {
              setSort(event.target.value);
              setPage(1);
            }}
            className="h-12 min-w-0 rounded-lg border border-[#EAE5DC] bg-[#FCFBF8] px-4 text-sm text-[#514536] outline-none focus:border-[#A78651]"
          >
            <option value="newest">Newest First</option>
            <option value="oldest">Oldest First</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="name">Name: A to Z</option>
          </select>
        </div>

        {hasFilters && (
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 flex items-center gap-2 text-xs font-semibold text-[#A78651] hover:text-[#806238]"
          >
            <X size={14} />
            Clear filters
          </button>
        )}
      </section>

      {/* PRODUCT TABLE */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm">

        {/* TABLE HEADER */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EEE9E0] px-6 py-5 sm:px-7">
          <div>
            <h2 className="font-semibold text-[#30271E]">
              Product Catalogue
            </h2>

            <p className="mt-1 text-xs text-[#9A8D7B]">
              Product information from your database.
            </p>
          </div>

          <span className="rounded-full bg-[#F6F1E7] px-4 py-2 text-xs font-semibold text-[#A78651]">
            {totalProducts} Products
          </span>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="space-y-4 p-7">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="h-16 animate-pulse rounded-lg bg-[#F5F2EC]"
              />
            ))}
          </div>
        ) : products.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead>
                <tr className="bg-[#FAF9F6] text-[11px] uppercase tracking-wider text-[#938675]">
                  <th className="px-6 py-5 font-semibold">
                    Product
                  </th>

                  <th className="px-5 py-5 font-semibold">
                    Category
                  </th>

                  <th className="px-5 py-5 font-semibold">
                    Price
                  </th>

                  <th className="px-5 py-5 font-semibold">
                    Stock
                  </th>

                  <th className="px-5 py-5 font-semibold">
                    Status
                  </th>

                  <th className="px-6 py-5 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0ECE5]">
                {products.map((product) => (
                  <tr
                    key={product._id}
                    className="transition hover:bg-[#FCFBF8]"
                  >
                    {/* PRODUCT */}
                    <td className="px-6 py-5">
                      <div className="flex min-w-[240px] items-center gap-4">
                        <div className="h-[62px] w-[62px] shrink-0 overflow-hidden rounded-lg border border-[#EEE8DE] bg-[#F8F5EF]">
                          {product.images?.[0]?.url ? (
                            <img
                              src={product.images[0].url}
                              alt={product.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full items-center justify-center text-[#A78651]">
                              <Gem size={23} />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0">
                          <p className="max-w-[220px] truncate text-sm font-semibold text-[#30271E]">
                            {product.name}
                          </p>

                          <p className="mt-1 text-xs text-[#9A8D7B]">
                            SKU: {product.sku || "—"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* CATEGORY */}
                    <td className="px-5 py-5 text-sm text-[#796A55]">
                      {product.category}
                    </td>

                    {/* PRICE */}
                    <td className="px-5 py-5 text-sm font-semibold text-[#30271E]">
                      {formatCurrency(product.price)}

                      {product.compareAtPrice > product.price && (
                        <p className="mt-1 text-xs font-normal text-[#A09585] line-through">
                          {formatCurrency(product.compareAtPrice)}
                        </p>
                      )}
                    </td>

                    {/* STOCK */}
                    <td className="px-5 py-5">
                      <span
                        className={`text-sm font-semibold ${
                          product.stock <= 5
                            ? "text-red-600"
                            : "text-[#514536]"
                        }`}
                      >
                        {product.stock}
                      </span>

                      <p className="mt-1 text-[10px] text-[#9A8D7B]">
                        {product.stock === 0
                          ? "Out of stock"
                          : product.stock <= 5
                          ? "Low stock"
                          : "Available"}
                      </p>
                    </td>

                    {/* STATUS */}
                    <td className="px-5 py-5">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-[10px] font-semibold ${
                          product.isActive
                            ? "bg-green-50 text-green-700"
                            : "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {product.isActive ? "ACTIVE" : "INACTIVE"}
                      </span>
                    </td>

                    {/* ACTIONS: EDIT + DELETE */}
                    <td className="px-6 py-5">
                      <div className="flex items-center justify-end gap-2">

                        {/* EDIT BUTTON */}
                        <Link
                          to={`/admin/products/${product._id}/edit`}
                          title="Edit product"
                          aria-label={`Edit ${product.name}`}
                          className="rounded-lg border border-[#EAE5DC] p-2.5 text-[#A78651] transition hover:border-[#A78651] hover:bg-[#F8F4EC]"
                        >
                          <Edit3 size={16} />
                        </Link>

                        {/* DELETE BUTTON */}
                        <button
                          type="button"
                          onClick={() => handleDelete(product)}
                          disabled={deletingId === product._id}
                          title="Delete product"
                          aria-label={`Delete ${product.name}`}
                          className="rounded-lg border border-red-100 p-2.5 text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                        >
                          {deletingId === product._id ? (
                            <RefreshCw
                              size={16}
                              className="animate-spin"
                            />
                          ) : (
                            <Trash2 size={16} />
                          )}
                        </button>

                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* EMPTY STATE */
          <div className="flex flex-col items-center justify-center px-6 py-20 text-center">
            <div className="mb-5 rounded-full bg-[#F6F1E7] p-6 text-[#A78651]">
              <Package size={32} />
            </div>

            <h3 className="text-lg font-semibold text-[#30271E]">
              No products found
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-[#968A79]">
              Try changing your search or filters. Products will appear here
              when they match your selection.
            </p>

            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="mt-5 text-sm font-semibold text-[#A78651] hover:underline"
              >
                Clear all filters
              </button>
            )}
          </div>
        )}

        {/* PAGINATION */}
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EEE9E0] bg-[#FCFBF9] px-6 py-5 sm:px-7">
          <p className="text-xs text-[#9A8D7B]">
            Page {page} of {totalPages}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setPage((previous) => Math.max(1, previous - 1))
              }
              disabled={page <= 1 || loading}
              className="flex items-center gap-1 rounded-lg border border-[#EAE5DC] px-3 py-2.5 text-xs font-semibold text-[#796A55] transition hover:border-[#A78651] disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <button
              type="button"
              onClick={() =>
                setPage((previous) =>
                  Math.min(totalPages, previous + 1)
                )
              }
              disabled={page >= totalPages || loading}
              className="flex items-center gap-1 rounded-lg border border-[#EAE5DC] px-3 py-2.5 text-xs font-semibold text-[#796A55] transition hover:border-[#A78651] disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminProducts;
