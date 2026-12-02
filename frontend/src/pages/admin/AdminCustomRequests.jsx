
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import {
  Search,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  Gem,
  X,
  CalendarDays,
  IndianRupee,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
  Image as ImageIcon,
  MessageSquare,
} from "lucide-react";

import AdminLayout from "../../components/AdminLayout.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const REQUEST_STATUSES = ["PENDING", "ACCEPTED", "REJECTED"];

const statusStyles = {
  PENDING: "bg-amber-50 text-amber-700",
  ACCEPTED: "bg-green-50 text-green-700",
  REJECTED: "bg-red-50 text-red-700",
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

function AdminCustomRequests() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalRequests, setTotalRequests] = useState(0);

  const [selectedRequest, setSelectedRequest] = useState(null);
  const [adminResponse, setAdminResponse] = useState("");

  const [updatingRequest, setUpdatingRequest] = useState(false);
  const [notice, setNotice] = useState("");

  // FETCH ALL REQUESTS
  const fetchRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(
        `${API_URL}/custom-requests`,
        {
          ...getAuthConfig(),
          params: {
            page,
            limit: 10,
            search: search.trim() || undefined,
            status: status || undefined,
          },
        }
      );

      setRequests(response.data.requests || []);
      setTotalPages(response.data.totalPages || 1);
      setTotalRequests(response.data.totalRequests || 0);
    } catch (err) {
      console.error("Admin Custom Requests Error:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load custom requests. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  // OPEN REQUEST DETAILS
  const openRequestDetails = (request) => {
    setSelectedRequest(request);
    setAdminResponse(request.adminResponse || "");
    setNotice("");
  };

  // CLOSE REQUEST DETAILS
  const closeRequestDetails = () => {
    if (updatingRequest) return;

    setSelectedRequest(null);
    setAdminResponse("");
    setNotice("");
  };

  // ACCEPT OR REJECT REQUEST
  const updateRequestStatus = async (newStatus) => {
    if (!selectedRequest || updatingRequest) return;

    if (!adminResponse.trim()) {
      setNotice("Please write a response to the customer first.");
      return;
    }

    if (adminResponse.trim().length > 1000) {
      setNotice("Response cannot exceed 1000 characters.");
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to ${newStatus.toLowerCase()} this request?`
    );

    if (!confirmed) return;

    try {
      setUpdatingRequest(true);
      setNotice("");

      const response = await axios.patch(
        `${API_URL}/custom-requests/${selectedRequest._id}`,
        {
          status: newStatus,
          adminResponse: adminResponse.trim(),
        },
        getAuthConfig()
      );

      const updatedRequest = response.data.request;

      setSelectedRequest(updatedRequest);
      setAdminResponse(updatedRequest.adminResponse || "");

      setNotice(
        response.data.message || "Request updated successfully."
      );

      await fetchRequests();
    } catch (err) {
      console.error("Update Custom Request Error:", err);

      setNotice(
        err.response?.data?.message ||
          "Unable to update this request."
      );
    } finally {
      setUpdatingRequest(false);
    }
  };

  // RESET FILTERS
  const resetFilters = () => {
    setSearch("");
    setStatus("");
    setPage(1);
  };

  // SUMMARY COUNTS FOR CURRENT PAGE
  const pendingRequests = requests.filter(
    (request) => request.status === "PENDING"
  ).length;

  const acceptedRequests = requests.filter(
    (request) => request.status === "ACCEPTED"
  ).length;

  const rejectedRequests = requests.filter(
    (request) => request.status === "REJECTED"
  ).length;

  return (
    <AdminLayout
      title="Custom Requests"
      subtitle="Customer Design Requests"
      onRefresh={fetchRequests}
      refreshing={loading}
    >
      <div className="w-full">

        {/* PAGE INTRODUCTION */}
        <section className="mb-8">
          <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.25em] text-[#A78651]">
            Customer Designs
          </p>

          <h1 className="font-serif text-3xl text-[#30291F] sm:text-4xl">
            Custom Jewellery Requests
          </h1>

          <p className="mt-2 text-sm text-[#81796D]">
            Review customer ideas and manage custom jewellery requests.
          </p>
        </section>

        {/* NOTICE */}
        {notice && !selectedRequest && (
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
        <section className="mb-7 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#81796D]">Total Requests</p>
              <Gem size={21} className="text-[#A78651]" />
            </div>

            <p className="mt-4 text-3xl font-semibold text-[#30291F]">
              {loading ? "—" : totalRequests}
            </p>

            <p className="mt-2 text-xs text-[#A39A8D]">
              Requests matching current filters
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#81796D]">Pending</p>
              <Clock size={21} className="text-amber-600" />
            </div>

            <p className="mt-4 text-3xl font-semibold text-[#30291F]">
              {loading ? "—" : pendingRequests}
            </p>

            <p className="mt-2 text-xs text-[#A39A8D]">
              On this page
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#81796D]">Accepted</p>
              <CheckCircle size={21} className="text-green-600" />
            </div>

            <p className="mt-4 text-3xl font-semibold text-[#30291F]">
              {loading ? "—" : acceptedRequests}
            </p>

            <p className="mt-2 text-xs text-[#A39A8D]">
              On this page
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm text-[#81796D]">Rejected</p>
              <XCircle size={21} className="text-red-600" />
            </div>

            <p className="mt-4 text-3xl font-semibold text-[#30291F]">
              {loading ? "—" : rejectedRequests}
            </p>

            <p className="mt-2 text-xs text-[#A39A8D]">
              On this page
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
              Find requests by jewellery type, customer information or status.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[minmax(280px,1.6fr)_minmax(190px,1fr)_auto]">

            <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#EAE5DC] bg-[#FDFCFA] px-4 py-3 transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/10">
              <Search size={19} className="shrink-0 text-[#A78651]" />

              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Search jewellery type or customer..."
                aria-label="Search custom requests"
                className="w-full min-w-0 border-0 bg-transparent p-0 text-sm text-[#30291F] outline-none placeholder:text-[#A39A8D] focus:border-0 focus:outline-none focus:ring-0"
              />

              {search && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setPage(1);
                  }}
                  className="shrink-0 text-[#A39A8D] hover:text-[#493D2D]"
                  aria-label="Clear search"
                >
                  <X size={16} />
                </button>
              )}
            </div>

            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full min-w-0 rounded-xl border border-[#EAE5DC] bg-[#FDFCFA] px-4 py-3 text-sm text-[#66563E] outline-none focus:border-[#A78651]"
            >
              <option value="">All Request Statuses</option>

              {REQUEST_STATUSES.map((item) => (
                <option key={item} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={resetFilters}
              className="whitespace-nowrap rounded-xl border border-[#EAE5DC] px-5 py-3 text-sm font-medium text-[#76664D] transition hover:border-[#A78651] hover:bg-[#F8F6F1]"
            >
              Clear Filters
            </button>

          </div>
        </section>

        {/* REQUESTS TABLE */}
        <section className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F0EBE3] px-5 py-5 sm:px-6">
            <div>
              <h2 className="font-serif text-xl text-[#30291F]">
                Customer Requests
              </h2>

              <p className="mt-1 text-xs text-[#A39A8D]">
                Latest customer requests appear first
              </p>
            </div>

            <span className="rounded-full bg-[#F5F0E7] px-3 py-2 text-xs font-semibold text-[#8B7045]">
              {totalRequests} Requests
            </span>
          </div>

          {loading ? (
            <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-[#A78651]">
              <RefreshCw size={25} className="animate-spin" />
              <p className="text-sm text-[#81796D]">
                Loading custom requests...
              </p>
            </div>
          ) : error ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <AlertCircle size={30} className="mb-3 text-red-500" />

              <p className="text-sm text-red-600">{error}</p>

              <button
                type="button"
                onClick={fetchRequests}
                className="mt-4 rounded-lg bg-[#A78651] px-5 py-2.5 text-sm text-white hover:bg-[#8F7044]"
              >
                Try Again
              </button>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <Gem size={35} className="mb-3 text-[#C5BBAA]" />

              <h3 className="font-serif text-xl text-[#30291F]">
                No Requests Found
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
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Jewellery Type</th>
                      <th className="px-5 py-4 font-semibold">Metal</th>
                      <th className="px-5 py-4 font-semibold">Budget</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-center font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F1ECE4]">
                    {requests.map((request) => (
                      <tr
                        key={request._id}
                        className="transition hover:bg-[#FDFCFA]"
                      >
                        <td className="px-5 py-4">
                          <p className="text-sm font-semibold text-[#493D2D]">
                            {request.customer?.name || "Customer"}
                          </p>

                          <p className="mt-1 text-xs text-[#A39A8D]">
                            {request.customer?.email || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-[#493D2D]">
                            {request.jewelleryType || "—"}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-[#766C5F]">
                          {request.metalType || "Not specified"}
                        </td>

                        <td className="px-5 py-4 text-sm font-semibold text-[#493D2D]">
                          {request.budget !== null && request.budget !== undefined
                            ? formatPrice(request.budget)
                            : "Not specified"}
                        </td>

                        <td className="px-5 py-4 text-sm text-[#766C5F]">
                          {formatDate(request.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={request.status} />
                        </td>

                        <td className="px-5 py-4">
                          <div className="flex items-center justify-center">
                            <button
                              type="button"
                              onClick={() => openRequestDetails(request)}
                              title="View request details"
                              aria-label="View request details"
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
                  Page {page} of {totalPages} · {totalRequests} total requests
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((current) => current - 1)}
                    className="rounded-lg border border-[#EAE4D9] p-2 text-[#76664D] hover:bg-[#F8F6F1] disabled:cursor-not-allowed disabled:opacity-40"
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
                    className="rounded-lg border border-[#EAE4D9] p-2 text-[#76664D] hover:bg-[#F8F6F1] disabled:cursor-not-allowed disabled:opacity-40"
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

      {/* REQUEST DETAILS MODAL */}
      {selectedRequest && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeRequestDetails();
          }}
        >
          <div className="relative max-h-[92vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-[#FDFCFA] shadow-2xl">

            {/* MODAL HEADER */}
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#EEE8DE] bg-white px-5 py-4 sm:px-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78651]">
                  Custom Jewellery Request
                </p>

                <h2 className="mt-1 font-serif text-xl text-[#30291F]">
                  Request Details
                </h2>
              </div>

              <button
                type="button"
                onClick={closeRequestDetails}
                disabled={updatingRequest}
                className="rounded-full border border-[#EAE4D9] p-2 text-[#766C5F] hover:bg-[#F8F6F1] disabled:opacity-40"
                aria-label="Close request details"
              >
                <X size={19} />
              </button>
            </div>

            <div className="space-y-6 p-5 sm:p-7">

              {/* MODAL NOTICE */}
              {notice && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-[#E8DDC9] bg-[#F4EFE5] px-4 py-3 text-sm text-[#725C39]">
                  <span>{notice}</span>

                  <button
                    type="button"
                    onClick={() => setNotice("")}
                    aria-label="Close notice"
                  >
                    <X size={16} />
                  </button>
                </div>
              )}

              {/* STATUS AND DATE */}
              <div className="flex flex-wrap items-center justify-between gap-3">
                <StatusBadge status={selectedRequest.status} />

                <p className="flex items-center gap-2 text-xs text-[#81796D]">
                  <CalendarDays size={15} />
                  Submitted on {formatDate(selectedRequest.createdAt)}
                </p>
              </div>

              {/* CUSTOMER INFORMATION */}
              <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                  Customer Information
                </h3>

                <p className="text-sm font-medium text-[#493D2D]">
                  {selectedRequest.customer?.name || "Customer"}
                </p>

                <p className="mt-2 break-all text-xs text-[#81796D]">
                  {selectedRequest.customer?.email || "Email not available"}
                </p>
              </div>

              {/* DESIGN DETAILS */}
              <div>
                <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                  Jewellery Design Details
                </h3>

                <div className="grid gap-4 sm:grid-cols-2">

                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                    <p className="text-xs text-[#A39A8D]">Jewellery Type</p>
                    <p className="mt-2 text-sm font-semibold text-[#493D2D]">
                      {selectedRequest.jewelleryType || "—"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                    <p className="text-xs text-[#A39A8D]">Preferred Metal</p>
                    <p className="mt-2 text-sm font-semibold text-[#493D2D]">
                      {selectedRequest.metalType || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                    <p className="text-xs text-[#A39A8D]">Purity</p>
                    <p className="mt-2 text-sm font-semibold text-[#493D2D]">
                      {selectedRequest.purity || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                    <p className="text-xs text-[#A39A8D]">Gemstone</p>
                    <p className="mt-2 text-sm font-semibold text-[#493D2D]">
                      {selectedRequest.gemstone || "Not specified"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#EEE8DE] bg-white p-4 sm:col-span-2">
                    <p className="text-xs text-[#A39A8D]">Approximate Budget</p>

                    <p className="mt-2 flex items-center gap-1 text-sm font-semibold text-[#493D2D]">
                      <IndianRupee size={15} />

                      {selectedRequest.budget !== null &&
                      selectedRequest.budget !== undefined
                        ? Number(selectedRequest.budget).toLocaleString("en-IN")
                        : "Not specified"}
                    </p>
                  </div>
                </div>
              </div>

              {/* DESCRIPTION */}
              <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                  Customer's Design Description
                </h3>

                <p className="whitespace-pre-wrap text-sm leading-7 text-[#766C5F]">
                  {selectedRequest.description || "No description provided."}
                </p>
              </div>

              {/* REFERENCE IMAGE */}
              {selectedRequest.referenceImage?.url && (
                <div>
                  <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#493D2D]">
                    <ImageIcon size={17} className="text-[#A78651]" />
                    Reference Image
                  </h3>

                  <a
                    href={selectedRequest.referenceImage.url}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <img
                      src={selectedRequest.referenceImage.url}
                      alt="Customer jewellery reference"
                      className="max-h-80 w-full rounded-xl border border-[#EEE8DE] bg-white object-contain"
                    />
                  </a>

                  <p className="mt-2 text-xs text-[#A39A8D]">
                    Click the image to view it in full size.
                  </p>
                </div>
              )}

              {/* ADMIN RESPONSE */}
              <div className="rounded-xl border border-[#E8DDC9] bg-[#F7F2E9] p-4">
                <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-[#493D2D]">
                  <MessageSquare size={17} className="text-[#A78651]" />
                  Admin Response
                </h3>

                <textarea
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  disabled={selectedRequest.status !== "PENDING" || updatingRequest}
                  rows={4}
                  maxLength={1000}
                  placeholder="Write your response to the customer..."
                  className="w-full resize-y rounded-lg border border-[#E5DCCB] bg-white px-4 py-3 text-sm text-[#493D2D] outline-none placeholder:text-[#A39A8D] focus:border-[#A78651] disabled:cursor-not-allowed disabled:bg-[#F5F2ED]"
                />

                <p className="mt-2 text-right text-[11px] text-[#A39A8D]">
                  {adminResponse.length}/1000 characters
                </p>
              </div>

              {/* REVIEW ACTIONS */}
              {selectedRequest.status === "PENDING" ? (
                <div className="rounded-xl border border-[#E8DDC9] bg-white p-4">
                  <h3 className="mb-3 text-sm font-semibold text-[#493D2D]">
                    Review Customer Request
                  </h3>

                  <p className="mb-4 text-xs leading-6 text-[#81796D]">
                    Write a response and choose whether to accept or reject
                    this design request.
                  </p>

                  <div className="flex flex-col gap-3 sm:flex-row">
                    <button
                      type="button"
                      onClick={() => updateRequestStatus("ACCEPTED")}
                      disabled={updatingRequest}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-green-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <CheckCircle size={17} />
                      {updatingRequest ? "Updating..." : "Accept Request"}
                    </button>

                    <button
                      type="button"
                      onClick={() => updateRequestStatus("REJECTED")}
                      disabled={updatingRequest}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <XCircle size={17} />
                      {updatingRequest ? "Updating..." : "Reject Request"}
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#EEE8DE] bg-white p-4">
                  <div className="flex items-center gap-2">
                    {selectedRequest.status === "ACCEPTED" ? (
                      <CheckCircle size={18} className="text-green-600" />
                    ) : (
                      <XCircle size={18} className="text-red-600" />
                    )}

                    <p className="text-sm font-semibold text-[#493D2D]">
                      This request has already been reviewed.
                    </p>
                  </div>

                  {selectedRequest.reviewedAt && (
                    <p className="mt-2 text-xs text-[#A39A8D]">
                      Reviewed on {formatDate(selectedRequest.reviewedAt)}
                    </p>
                  )}
                </div>
              )}

            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}

export default AdminCustomRequests;
