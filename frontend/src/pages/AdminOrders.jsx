
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import {
  Search,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  Package,
  X,
  MapPin,
  Phone,
  Mail,
  CalendarDays,
  IndianRupee,
  CreditCard,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const ORDER_STATUSES = [
  "PLACED",
  "CONFIRMED",
  "PROCESSING",
  "SHIPPED",
  "DELIVERED",
  "CANCELLED",
];

const PAYMENT_STATUSES = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

const NEXT_STATUSES = {
  PLACED: ["CONFIRMED", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["DELIVERED"],
  DELIVERED: [],
  CANCELLED: [],
};

const statusStyles = {
  PLACED: "bg-blue-50 text-blue-700",
  CONFIRMED: "bg-indigo-50 text-indigo-700",
  PROCESSING: "bg-amber-50 text-amber-700",
  SHIPPED: "bg-purple-50 text-purple-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
  PENDING: "bg-amber-50 text-amber-700",
  PAID: "bg-green-50 text-green-700",
  FAILED: "bg-red-50 text-red-700",
  REFUNDED: "bg-purple-50 text-purple-700",
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("jewelcraft-token")}`,
  },
});

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-[11px] font-semibold tracking-wide ${
        statusStyles[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {status || "UNKNOWN"}
    </span>
  );
}

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [orderStatus, setOrderStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalOrders, setTotalOrders] = useState(0);

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [updatingOrder, setUpdatingOrder] = useState("");
  const [selectedNextStatus, setSelectedNextStatus] = useState("");

  const [notice, setNotice] = useState("");

  // Fetch orders
  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(`${API_URL}/admin/orders`, {
        ...getAuthConfig(),
        params: {
          page,
          limit: 10,
          search: search.trim() || undefined,
          orderStatus: orderStatus || undefined,
          paymentStatus: paymentStatus || undefined,
        },
      });

      setOrders(response.data.orders || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalOrders(response.data.totalOrders || 0);
    } catch (err) {
      console.error("Admin Orders Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load orders. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, orderStatus, paymentStatus]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Open order details
  const openOrderDetails = async (id) => {
    try {
      setDetailsLoading(true);
      setSelectedOrder(null);
      setSelectedNextStatus("");
      setNotice("");

      const response = await axios.get(
        `${API_URL}/admin/orders/${id}`,
        getAuthConfig()
      );

      setSelectedOrder(response.data.order);
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Unable to load order details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // Update order status
  const updateOrderStatus = async () => {
    if (!selectedOrder || !selectedNextStatus) return;

    const newStatus = selectedNextStatus;

    const confirmed = window.confirm(
      `Are you sure you want to change this order status to ${newStatus}?`
    );

    if (!confirmed) return;

    try {
      setUpdatingOrder(selectedOrder._id);
      setNotice("");

      const response = await axios.patch(
        `${API_URL}/admin/orders/${selectedOrder._id}/status`,
        { orderStatus: newStatus },
        getAuthConfig()
      );

      setSelectedOrder(response.data.order);
      setSelectedNextStatus("");

      setNotice(response.data.message || "Order status updated.");

      await fetchOrders();
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Unable to update order status."
      );
    } finally {
      setUpdatingOrder("");
    }
  };

  // Mark COD payment as paid
  const markPaymentAsPaid = async (id) => {
    const confirmed = window.confirm(
      "Confirm that you have actually collected the COD payment?"
    );

    if (!confirmed) return;

    try {
      setUpdatingOrder(id);
      setNotice("");

      const response = await axios.patch(
        `${API_URL}/admin/orders/${id}/payment`,
        { paymentStatus: "PAID" },
        getAuthConfig()
      );

      setSelectedOrder(response.data.order);
      setNotice(response.data.message || "Payment status updated.");

      await fetchOrders();
    } catch (err) {
      setNotice(
        err.response?.data?.message ||
          "Unable to update payment status."
      );
    } finally {
      setUpdatingOrder("");
    }
  };

  // Reset filters
  const resetFilters = () => {
    setSearch("");
    setOrderStatus("");
    setPaymentStatus("");
    setPage(1);
  };

  // Close details
  const closeOrderDetails = () => {
    setSelectedOrder(null);
    setDetailsLoading(false);
    setSelectedNextStatus("");
  };

  const nextStatuses =
    NEXT_STATUSES[selectedOrder?.orderStatus] || [];

  return (
    <AdminLayout
      title="Order Management"
      subtitle="Store Operations"
      onRefresh={fetchOrders}
      refreshing={loading}
    >
      <div className="w-full">

        {/* PAGE INTRODUCTION */}
        <section className="mb-8">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A78651]">
            Customer Orders
          </p>

          <h1 className="font-serif text-3xl text-[#30291F] sm:text-4xl">
            Manage Your Orders
          </h1>

          <p className="mt-2 text-sm text-[#81796D]">
            View, manage and track all customer purchases.
          </p>
        </section>

        {/* NOTICE */}
        {notice && (
          <div className="mb-5 flex items-center justify-between rounded-xl border border-[#E8DDC9] bg-[#F4EFE5] px-4 py-3 text-sm text-[#725C39]">
            <span>{notice}</span>

            <button
              type="button"
              onClick={() => setNotice("")}
              aria-label="Close notice"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#81796D]">Total Orders</p>
              <Package size={21} className="text-[#A78651]" />
            </div>

            <p className="mt-4 text-3xl font-semibold text-[#30291F]">
              {loading ? "—" : totalOrders}
            </p>

            <p className="mt-2 text-xs text-[#A39A8D]">
              Orders matching your current filters
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#81796D]">Current Page</p>
              <CalendarDays size={21} className="text-[#A78651]" />
            </div>

            <p className="mt-4 text-3xl font-semibold text-[#30291F]">
              {page}
              <span className="text-lg text-[#A39A8D]">
                {" "}/ {totalPages}
              </span>
            </p>

            <p className="mt-2 text-xs text-[#A39A8D]">
              Showing up to 10 orders per page
            </p>
          </div>
        </section>

        {/* SEARCH AND FILTERS */}
        <section className="mb-7 rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-semibold text-[#30291F]">
              Search and Filters
            </h2>

            <p className="mt-1 text-xs text-[#A39A8D]">
              Find orders using their number or customer information.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(280px,1.6fr)_minmax(170px,1fr)_minmax(170px,1fr)_auto]">

            {/* SEARCH BOX */}
            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#EAE5DC] bg-[#FDFCFA] px-4 py-3 transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/10">
              <Search
                size={19}
                className="shrink-0 text-[#A78651]"
              />

              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search order number, name or phone..."
                aria-label="Search orders"
                className="w-full min-w-0 border-0 bg-transparent p-0 text-sm text-[#30291F] outline-none placeholder:text-[#A39A8D] focus:border-0 focus:outline-none focus:ring-0"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="shrink-0 text-[#A39A8D] transition hover:text-[#493D2D]"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            {/* ORDER STATUS */}
            <select
              value={orderStatus}
              onChange={(e) => {
                setOrderStatus(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 rounded-xl border border-[#EAE5DC] bg-[#FDFCFA] px-4 py-3 text-sm text-[#66563E] outline-none transition focus:border-[#A78651] focus:ring-2 focus:ring-[#A78651]/10"
            >
              <option value="">All Order Statuses</option>

              {ORDER_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {/* PAYMENT STATUS */}
            <select
              value={paymentStatus}
              onChange={(e) => {
                setPaymentStatus(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 rounded-xl border border-[#EAE5DC] bg-[#FDFCFA] px-4 py-3 text-sm text-[#66563E] outline-none transition focus:border-[#A78651] focus:ring-2 focus:ring-[#A78651]/10"
            >
              <option value="">All Payment Statuses</option>

              {PAYMENT_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            {/* CLEAR FILTERS */}
            <button
              type="button"
              onClick={resetFilters}
              className="whitespace-nowrap rounded-xl border border-[#EAE5DC] px-5 py-3 text-sm font-medium text-[#76664D] transition hover:border-[#A78651] hover:bg-[#F8F6F1]"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* ORDERS TABLE */}
        <section className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EBE3] px-5 py-5 sm:px-6">
            <div>
              <h2 className="font-serif text-xl text-[#30291F]">
                Customer Orders
              </h2>

              <p className="mt-1 text-xs text-[#A39A8D]">
                Latest orders appear first
              </p>
            </div>

            <span className="rounded-full bg-[#F5F0E7] px-3 py-2 text-xs font-semibold text-[#8B7045]">
              {totalOrders} Orders
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-[#A78651]">
              <RefreshCw size={25} className="animate-spin" />
              <p className="text-sm text-[#81796D]">Loading orders...</p>
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <AlertCircle size={30} className="mb-3 text-red-500" />

              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={fetchOrders}
                className="mt-4 rounded-lg bg-[#A78651] px-5 py-2.5 text-sm text-white transition hover:bg-[#8F7044]"
              >
                Try Again
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Package size={35} className="mb-3 text-[#C5BBAA]" />

              <h3 className="font-serif text-xl text-[#30291F]">
                No Orders Found
              </h3>

              <p className="mt-2 text-sm text-[#81796D]">
                Try changing your search or filters.
              </p>
            </div>
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full min-w-[950px] text-left">
                  <thead className="bg-[#FAF8F4] text-[11px] uppercase tracking-wider text-[#8B8173]">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Order</th>
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Total</th>
                      <th className="px-5 py-4 font-semibold">Order Status</th>
                      <th className="px-5 py-4 font-semibold">Payment</th>
                      <th className="px-5 py-4 text-center font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F1ECE4]">
                    {orders.map((order) => (
                      <tr
                        key={order._id}
                        className="transition hover:bg-[#FDFCFA]"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-[#493D2D]">
                            {order.orderNumber}
                          </p>

                          <p className="mt-1 text-xs text-[#A39A8D]">
                            {order.items?.length || 0} product(s)
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-[#493D2D]">
                            {order.shippingAddress?.fullName || "Customer"}
                          </p>

                          <p className="mt-1 text-xs text-[#A39A8D]">
                            {order.shippingAddress?.phone}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#766C5F]">
                          {formatDate(order.createdAt)}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-[#493D2D]">
                          {formatPrice(order.totalAmount)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={order.orderStatus} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex flex-col items-start gap-1.5">
                            <StatusBadge status={order.paymentStatus} />

                            <span className="text-[11px] text-[#A39A8D]">
                              {order.paymentMethod}
                            </span>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => openOrderDetails(order._id)}
                              title="View order details"
                              aria-label={`View order ${order.orderNumber}`}
                              className="rounded-lg border border-[#EAE4D9] p-2.5 text-[#A78651] transition hover:border-[#A78651] hover:bg-[#F8F4EC]"
                            >
                              <Eye size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* PAGINATION */}
              <div className="flex flex-col items-center justify-between gap-3 border-t border-[#F0EBE3] px-5 py-4 sm:flex-row">
                <p className="text-xs text-[#A39A8D]">
                  Page {page} of {totalPages} · {totalOrders} total orders
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-[#EAE4D9] p-2 text-[#76664D] transition hover:bg-[#F8F6F1] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="min-w-9 text-center text-sm font-medium text-[#493D2D]">
                    {page}
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((current) => current + 1)}
                    className="rounded-lg border border-[#EAE4D9] p-2 text-[#76664D] transition hover:bg-[#F8F6F1] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </section>
      </div>

      {/* ORDER DETAILS MODAL */}
      {(detailsLoading || selectedOrder) && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6">
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FDFCFA] shadow-2xl">

            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EEE8DE] bg-white px-5 py-4 sm:px-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78651]">
                  Order Details
                </p>

                <h2 className="mt-1 font-serif text-xl text-[#30291F]">
                  {selectedOrder?.orderNumber || "Loading..."}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeOrderDetails}
                className="rounded-full border border-[#EAE4D9] p-2 text-[#766C5F] hover:bg-[#F8F6F1]"
                aria-label="Close order details"
              >
                <X size={19} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="flex min-h-64 items-center justify-center">
                <RefreshCw className="animate-spin text-[#A78651]" size={28} />
              </div>
            ) : selectedOrder ? (
              <div className="space-y-6 p-5 sm:p-7">

                {/* STATUS AND DATE */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    <StatusBadge status={selectedOrder.orderStatus} />
                    <StatusBadge status={selectedOrder.paymentStatus} />
                  </div>

                  <p className="flex items-center gap-2 text-xs text-[#81796D]">
                    <CalendarDays size={15} />
                    {formatDate(selectedOrder.createdAt)}
                  </p>
                </div>

                {/* CUSTOMER AND ADDRESS */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                    <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                      Customer Information
                    </h3>

                    <p className="text-sm font-medium text-[#493D2D]">
                      {selectedOrder.shippingAddress?.fullName}
                    </p>

                    <p className="mt-2 flex items-center gap-2 text-xs text-[#81796D]">
                      <Phone size={14} />
                      {selectedOrder.shippingAddress?.phone}
                    </p>

                    {selectedOrder.user?.email && (
                      <p className="mt-2 flex items-center gap-2 break-all text-xs text-[#81796D]">
                        <Mail size={14} />
                        {selectedOrder.user.email}
                      </p>
                    )}
                  </div>

                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                    <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#493D2D]">
                      <MapPin size={15} className="text-[#A78651]" />
                      Shipping Address
                    </h3>

                    <p className="text-xs leading-6 text-[#766C5F]">
                      {selectedOrder.shippingAddress?.addressLine1}

                      {selectedOrder.shippingAddress?.addressLine2 &&
                        `, ${selectedOrder.shippingAddress.addressLine2}`}

                      <br />

                      {selectedOrder.shippingAddress?.city},{" "}
                      {selectedOrder.shippingAddress?.state}

                      <br />

                      {selectedOrder.shippingAddress?.postalCode},{" "}
                      {selectedOrder.shippingAddress?.country}
                    </p>
                  </div>
                </div>

                {/* PRODUCTS */}
                <div>
                  <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                    Ordered Products
                  </h3>

                  <div className="overflow-hidden rounded-xl border border-[#EEE8DE] bg-white">
                    {selectedOrder.items?.map((item, index) => (
                      <div
                        key={`${item.product?._id || item.product}-${index}`}
                        className="flex items-center gap-3 border-b border-[#F1ECE4] p-3 last:border-0 sm:gap-4 sm:p-4"
                      >
                        <img
                          src={
                            item.image ||
                            item.product?.images?.[0]?.url ||
                            "https://placehold.co/80x80?text=Jewellery"
                          }
                          alt={item.name}
                          className="h-16 w-16 rounded-lg border border-[#EEE8DE] object-cover"
                        />

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium text-[#493D2D]">
                            {item.name}
                          </p>

                          <p className="mt-1 text-xs text-[#A39A8D]">
                            Quantity: {item.quantity}
                          </p>

                          <p className="mt-1 text-xs text-[#81796D]">
                            {formatPrice(item.price)} each
                          </p>
                        </div>

                        <p className="whitespace-nowrap text-sm font-semibold text-[#493D2D]">
                          {formatPrice(item.subtotal)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* PRICE SUMMARY */}
                <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between text-[#81796D]">
                      <span>Subtotal</span>
                      <span>{formatPrice(selectedOrder.subtotal)}</span>
                    </div>

                    <div className="flex justify-between text-[#81796D]">
                      <span>Shipping Fee</span>
                      <span>{formatPrice(selectedOrder.shippingFee)}</span>
                    </div>

                    <div className="flex justify-between text-[#81796D]">
                      <span>Tax</span>
                      <span>{formatPrice(selectedOrder.tax)}</span>
                    </div>

                    <div className="flex justify-between border-t border-[#EEE8DE] pt-3 text-base font-semibold text-[#493D2D]">
                      <span>Total Amount</span>

                      <span className="flex items-center gap-1">
                        <IndianRupee size={15} />
                        {Number(selectedOrder.totalAmount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* PAYMENT INFORMATION */}
                <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#EEE8DE] bg-white p-4">
                  <div className="flex items-center gap-3">
                    <CreditCard className="text-[#A78651]" size={19} />

                    <div>
                      <p className="text-sm font-medium text-[#493D2D]">
                        {selectedOrder.paymentMethod}
                      </p>

                      <p className="mt-1 text-xs text-[#A39A8D]">
                        Payment method
                      </p>
                    </div>
                  </div>

                  {selectedOrder.paymentMethod === "COD" &&
                    selectedOrder.paymentStatus === "PENDING" &&
                    selectedOrder.orderStatus !== "CANCELLED" && (
                      <button
                        type="button"
                        onClick={() => markPaymentAsPaid(selectedOrder._id)}
                        disabled={updatingOrder === selectedOrder._id}
                        className="rounded-lg bg-[#A78651] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#8F7044] disabled:opacity-50"
                      >
                        {updatingOrder === selectedOrder._id
                          ? "Updating..."
                          : "Mark as Paid"}
                      </button>
                    )}
                </div>

                {/* UPDATE ORDER STATUS */}
                <div className="rounded-xl border border-[#E8DDC9] bg-[#F7F2E9] p-4">
                  <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                    Update Order Status
                  </h3>

                  {nextStatuses.length > 0 ? (
                    <div className="flex flex-col gap-3 sm:flex-row">
                      <select
                        value={selectedNextStatus}
                        onChange={(e) => setSelectedNextStatus(e.target.value)}
                        className="flex-1 rounded-lg border border-[#E5DCCB] bg-white px-3 py-2.5 text-sm text-[#66563E] outline-none focus:border-[#A78651]"
                      >
                        <option value="" disabled>
                          Select next status
                        </option>

                        {nextStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={updateOrderStatus}
                        disabled={
                          !selectedNextStatus ||
                          updatingOrder === selectedOrder._id
                        }
                        className="rounded-lg bg-[#A78651] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#8F7044] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {updatingOrder === selectedOrder._id
                          ? "Updating..."
                          : "Update Status"}
                      </button>
                    </div>
                  ) : (
                    <p className="flex items-center gap-2 text-sm text-[#81796D]">
                      <CheckCircle size={16} />
                      This order has reached a final status.
                    </p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminOrders;
