
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import {
  Search,
  X,
  Users,
  Mail,
  Phone,
  CalendarDays,
  ShoppingBag,
  IndianRupee,
  Eye,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  UserX,
  MapPin,
  Package,
  Clock,
  AlertCircle,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import AdminLayout from "../components/AdminLayout.jsx";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const getAuthConfig = () => ({
  headers: {
    Authorization: `Bearer ${localStorage.getItem("jewelcraft-token")}`,
  },
});

const formatCurrency = (amount = 0) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatusStyle = (isActive) =>
  isActive
    ? "border-green-200 bg-green-50 text-green-700"
    : "border-red-200 bg-red-50 text-red-700";

function AdminCustomers() {
  const [customers, setCustomers] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);

  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [customerDetails, setCustomerDetails] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState("");

  // FETCH CUSTOMERS
  const fetchCustomers = useCallback(
    async (showRefresh = false) => {
      try {
        if (showRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const response = await axios.get(`${API_URL}/admin/customers`, {
          ...getAuthConfig(),
          params: {
            page,
            limit: 10,
            search: search.trim(),
            status,
          },
        });

        const data = response.data;

        setCustomers(data.customers || []);
        setTotalCustomers(data.totalCustomers || 0);
        setTotalPages(Math.max(1, data.totalPages || 1));
      } catch (err) {
        console.error("Customer fetch error:", err);

        setError(
          err.response?.data?.message ||
            "Unable to load customers. Please try again."
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [page, search, status]
  );

  // SEARCH AND FILTER
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchCustomers();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchCustomers]);

  // FETCH CUSTOMER DETAILS
  const openCustomerDetails = async (customer) => {
    setSelectedCustomer(customer);
    setCustomerDetails(null);
    setDetailsError("");
    setDetailsLoading(true);

    try {
      const response = await axios.get(
        `${API_URL}/admin/customers/${customer._id}`,
        getAuthConfig()
      );

      setCustomerDetails({
        ...response.data.customer,
        orders: response.data.orders || [],
      });
    } catch (err) {
      console.error("Customer details error:", err);

      setDetailsError(
        err.response?.data?.message ||
          "Unable to load customer details."
      );
    } finally {
      setDetailsLoading(false);
    }
  };

  // ACTIVATE / DEACTIVATE CUSTOMER
  const handleStatusChange = async (customer) => {
    const newStatus = !customer.isActive;

    const confirmed = window.confirm(
      newStatus
        ? `Are you sure you want to activate ${customer.name}'s account?`
        : `Are you sure you want to deactivate ${customer.name}'s account?`
    );

    if (!confirmed) return;

    try {
      setActionLoading(customer._id);
      setNotice("");

      const response = await axios.patch(
        `${API_URL}/admin/customers/${customer._id}/status`,
        { isActive: newStatus },
        getAuthConfig()
      );

      const updatedCustomer = response.data.customer;

      setCustomers((previous) =>
        previous.map((item) =>
          item._id === customer._id
            ? { ...item, ...updatedCustomer }
            : item
        )
      );

      setSelectedCustomer((previous) =>
        previous?._id === customer._id
          ? { ...previous, ...updatedCustomer }
          : previous
      );

      setCustomerDetails((previous) =>
        previous?._id === customer._id
          ? { ...previous, ...updatedCustomer }
          : previous
      );

      setNotice(
        response.data.message ||
          `Customer ${newStatus ? "activated" : "deactivated"} successfully.`
      );
    } catch (err) {
      console.error("Customer status update error:", err);

      setNotice(
        err.response?.data?.message ||
          "Unable to update customer status."
      );
    } finally {
      setActionLoading("");
    }
  };

  const closeDetails = () => {
    setSelectedCustomer(null);
    setCustomerDetails(null);
    setDetailsError("");
  };

  const displayedCustomer = customerDetails || selectedCustomer;

  const activeCount = customers.filter(
    (customer) => customer.isActive
  ).length;

  const inactiveCount = customers.length - activeCount;

  return (
    <AdminLayout
      title="Customer Management"
      subtitle="Manage Your Customers"
      onRefresh={() => fetchCustomers(true)}
      refreshing={refreshing}
    >
      <div className="space-y-7">

        {/* PAGE INTRO */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-serif text-2xl text-[#30271E] sm:text-3xl">
              Customers
            </h3>

            <p className="mt-2 text-sm text-[#958878]">
              View customer information, monitor activity and manage accounts.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-[#A78651]">
            <Users size={19} />
            <span className="font-medium">Customer Directory</span>
          </div>
        </div>

        {/* NOTIFICATION */}
        {notice && (
          <div className="flex items-start justify-between gap-3 rounded-xl border border-[#EAE5DC] bg-white px-4 py-3 text-sm text-[#655846]">
            <p className="flex items-center gap-2">
              <AlertCircle
                size={17}
                className="shrink-0 text-[#A78651]"
              />
              {notice}
            </p>

            <button
              type="button"
              onClick={() => setNotice("")}
              className="text-[#958878] hover:text-[#30271E]"
              aria-label="Dismiss notification"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {/* STAT CARDS */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#958878]">
                  Total Customers
                </p>

                <h3 className="mt-3 text-3xl font-semibold text-[#30271E]">
                  {totalCustomers}
                </h3>

                <p className="mt-2 text-xs text-[#A09585]">
                  Registered customer accounts
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#F2EBDD] text-[#A78651]">
                <Users size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#958878]">
                  Active Customers
                </p>

                <h3 className="mt-3 text-3xl font-semibold text-[#30271E]">
                  {loading ? "—" : activeCount}
                </h3>

                <p className="mt-2 text-xs text-[#A09585]">
                  Active on this page
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600">
                <UserCheck size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#958878]">
                  Inactive Customers
                </p>

                <h3 className="mt-3 text-3xl font-semibold text-[#30271E]">
                  {loading ? "—" : inactiveCount}
                </h3>

                <p className="mt-2 text-xs text-[#A09585]">
                  Inactive on this page
                </p>
              </div>

              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-50 text-red-500">
                <UserX size={23} />
              </div>
            </div>
          </div>

        </div>

        {/* CUSTOMER TABLE */}
        <div className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm">

          {/* TABLE HEADER */}
          <div className="border-b border-[#EAE5DC] p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 xl:flex-row xl:items-center">

              <div>
                <h3 className="text-lg font-semibold text-[#30271E]">
                  All Customers
                </h3>

                <p className="mt-1 text-sm text-[#958878]">
                  {totalCustomers} customer accounts found
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:flex-row xl:w-auto">

                {/* SEARCH */}
                <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#EAE5DC] px-4 py-3 sm:w-[320px]">
                  <Search
                    size={18}
                    className="shrink-0 text-[#A78651]"
                  />

                  <input
                    type="search"
                    value={search}
                    onChange={(event) => {
                      setSearch(event.target.value);
                      setPage(1);
                    }}
                    placeholder="Search name, email or phone..."
                    className="w-full min-w-0 bg-transparent text-sm text-[#30271E] outline-none placeholder:text-[#B4A999]"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => {
                        setSearch("");
                        setPage(1);
                      }}
                      className="shrink-0 text-[#958878] hover:text-[#30271E]"
                      aria-label="Clear search"
                    >
                      <X size={17} />
                    </button>
                  )}
                </div>

                {/* STATUS FILTER */}
                <select
                  value={status}
                  onChange={(event) => {
                    setStatus(event.target.value);
                    setPage(1);
                  }}
                  className="rounded-xl border border-[#EAE5DC] bg-white px-4 py-3 text-sm text-[#655846] outline-none focus:border-[#A78651]"
                >
                  <option value="all">All Customers</option>
                  <option value="active">Active Only</option>
                  <option value="inactive">Inactive Only</option>
                </select>

              </div>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div className="m-5 flex flex-col items-center gap-3 rounded-xl bg-red-50 p-6 text-center text-sm text-red-600">
              <AlertCircle size={25} />

              <p>{error}</p>

              <button
                type="button"
                onClick={() => fetchCustomers()}
                className="rounded-lg bg-[#30271E] px-5 py-2 text-white hover:bg-[#514536]"
              >
                Try Again
              </button>
            </div>
          )}

          {/* LOADING */}
          {loading && !error && (
            <div className="flex min-h-[260px] flex-col items-center justify-center gap-3 text-[#A78651]">
              <LoaderCircle size={32} className="animate-spin" />

              <p className="text-sm text-[#958878]">
                Loading customers...
              </p>
            </div>
          )}

          {/* EMPTY STATE */}
          {!loading && !error && customers.length === 0 && (
            <div className="flex min-h-[280px] flex-col items-center justify-center px-5 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F7F5F0] text-[#A78651]">
                <Users size={30} />
              </div>

              <h4 className="mt-5 font-semibold text-[#30271E]">
                No customers found
              </h4>

              <p className="mt-2 max-w-sm text-sm text-[#958878]">
                No customer accounts match your search or selected filter.
              </p>

              {(search || status !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setSearch("");
                    setStatus("all");
                    setPage(1);
                  }}
                  className="mt-4 text-sm font-semibold text-[#A78651] hover:underline"
                >
                  Clear Filters
                </button>
              )}
            </div>
          )}

          {/* CUSTOMER TABLE */}
          {!loading && !error && customers.length > 0 && (
            <>
              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[850px] text-left">

                  <thead className="bg-[#FAF9F6]">
                    <tr className="text-[11px] uppercase tracking-wider text-[#958878]">
                      <th className="px-6 py-4 font-semibold">
                        Customer
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Status
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Registered
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Orders
                      </th>

                      <th className="px-6 py-4 font-semibold">
                        Total Spent
                      </th>

                      <th className="px-6 py-4 text-right font-semibold">
                        Actions
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-[#F0ECE5]">
                    {customers.map((customer) => (
                      <tr
                        key={customer._id}
                        className="transition hover:bg-[#FCFBF9]"
                      >
                        <td className="px-6 py-5">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2EBDD] font-serif text-lg font-semibold text-[#A78651]">
                              {customer.name?.charAt(0)?.toUpperCase() || "C"}
                            </div>

                            <div className="min-w-0">
                              <p className="max-w-[190px] truncate text-sm font-semibold text-[#30271E]">
                                {customer.name}
                              </p>

                              <p className="mt-1 max-w-[210px] truncate text-xs text-[#958878]">
                                {customer.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-6 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium ${getStatusStyle(customer.isActive)}`}
                          >
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                customer.isActive
                                  ? "bg-green-500"
                                  : "bg-red-500"
                              }`}
                            />

                            {customer.isActive ? "Active" : "Inactive"}
                          </span>
                        </td>

                        <td className="px-6 py-5 text-sm text-[#655846]">
                          {formatDate(customer.createdAt)}
                        </td>

                        <td className="px-6 py-5 text-sm font-medium text-[#30271E]">
                          {customer.totalOrders ?? 0}
                        </td>

                        <td className="px-6 py-5 text-sm font-semibold text-[#30271E]">
                          {formatCurrency(customer.totalSpent || 0)}
                        </td>

                        <td className="px-6 py-5">
                          <div className="flex items-center justify-end gap-2">

                            <button
                              type="button"
                              onClick={() => openCustomerDetails(customer)}
                              title="View customer"
                              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE5DC] text-[#A78651] transition hover:border-[#A78651] hover:bg-[#F7F5F0]"
                            >
                              <Eye size={17} />
                            </button>

                            <button
                              type="button"
                              disabled={actionLoading === customer._id}
                              onClick={() => handleStatusChange(customer)}
                              title={
                                customer.isActive
                                  ? "Deactivate customer"
                                  : "Activate customer"
                              }
                              className={`flex h-9 w-9 items-center justify-center rounded-lg border transition disabled:opacity-50 ${
                                customer.isActive
                                  ? "border-red-100 text-red-500 hover:bg-red-50"
                                  : "border-green-100 text-green-600 hover:bg-green-50"
                              }`}
                            >
                              {actionLoading === customer._id ? (
                                <LoaderCircle size={16} className="animate-spin" />
                              ) : customer.isActive ? (
                                <UserX size={17} />
                              ) : (
                                <UserCheck size={17} />
                              )}
                            </button>

                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>

                </table>
              </div>

              {/* PAGINATION */}
              <div className="flex flex-col justify-between gap-4 border-t border-[#EAE5DC] px-5 py-5 sm:flex-row sm:items-center sm:px-6">
                <p className="text-sm text-[#958878]">
                  Showing{" "}
                  <span className="font-semibold text-[#30271E]">
                    {(page - 1) * 10 + 1}
                  </span>
                  {" "}to{" "}
                  <span className="font-semibold text-[#30271E]">
                    {(page - 1) * 10 + customers.length}
                  </span>
                  {" "}of{" "}
                  <span className="font-semibold text-[#30271E]">
                    {totalCustomers}
                  </span>
                  {" "}customers
                </p>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage((previous) => previous - 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE5DC] text-[#655846] transition hover:border-[#A78651] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Previous page"
                  >
                    <ChevronLeft size={18} />
                  </button>

                  <span className="px-3 text-sm text-[#655846]">
                    Page <strong>{page}</strong> of{" "}
                    <strong>{totalPages}</strong>
                  </span>

                  <button
                    type="button"
                    disabled={page >= totalPages}
                    onClick={() => setPage((previous) => previous + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#EAE5DC] text-[#655846] transition hover:border-[#A78651] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Next page"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* CUSTOMER DETAILS MODAL */}
      {selectedCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              closeDetails();
            }
          }}
        >
          {/* CENTERED MODAL CONTAINER */}
          <div
            className="flex w-full flex-col overflow-hidden rounded-2xl bg-[#F7F5F0] shadow-2xl"
            style={{
              maxWidth: "900px",
              maxHeight: "90vh",
              minHeight: "300px",
            }}
          >

            {/* MODAL HEADER */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#EAE5DC] bg-white px-5 py-5 sm:px-7">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78651]">
                  Customer Profile
                </p>

                <h3 className="mt-1 text-xl font-semibold text-[#30271E]">
                  Customer Details
                </h3>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg p-2 text-[#958878] transition hover:bg-[#F7F5F0] hover:text-[#30271E]"
                aria-label="Close details"
              >
                <X size={22} />
              </button>
            </div>

            {/* MODAL BODY */}
            <div className="min-h-0 flex-1 overflow-y-auto p-5 sm:p-7">

              {detailsLoading && (
                <div className="flex min-h-[250px] flex-col items-center justify-center gap-3 text-[#A78651]">
                  <LoaderCircle size={32} className="animate-spin" />

                  <p className="text-sm text-[#958878]">
                    Loading customer information...
                  </p>
                </div>
              )}

              {detailsError && !detailsLoading && (
                <div className="rounded-xl bg-red-50 p-5 text-sm text-red-600">
                  {detailsError}
                </div>
              )}

              {!detailsLoading && !detailsError && customerDetails && (
                <div className="space-y-6">

                  {/* PROFILE CARD */}
                  <div className="rounded-2xl border border-[#EAE5DC] bg-white p-5 sm:p-6">
                    <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">

                      <div className="flex min-w-0 items-center gap-4">
                        <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#F2EBDD] font-serif text-2xl font-semibold text-[#A78651]">
                          {customerDetails.name?.charAt(0)?.toUpperCase() || "C"}
                        </div>

                        <div className="min-w-0">
                          <h4 className="break-words text-xl font-semibold text-[#30271E]">
                            {customerDetails.name}
                          </h4>

                          <p className="mt-1 break-all text-sm text-[#958878]">
                            {customerDetails.email}
                          </p>

                          <span
                            className={`mt-3 inline-flex rounded-full border px-3 py-1 text-xs font-medium ${getStatusStyle(customerDetails.isActive)}`}
                          >
                            {customerDetails.isActive
                              ? "Active Account"
                              : "Inactive Account"}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={actionLoading === customerDetails._id}
                        onClick={() => handleStatusChange(customerDetails)}
                        className={`flex shrink-0 items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-medium transition disabled:opacity-50 ${
                          customerDetails.isActive
                            ? "border border-red-200 bg-red-50 text-red-600 hover:bg-red-100"
                            : "bg-green-600 text-white hover:bg-green-700"
                        }`}
                      >
                        {actionLoading === customerDetails._id ? (
                          <LoaderCircle size={17} className="animate-spin" />
                        ) : customerDetails.isActive ? (
                          <UserX size={17} />
                        ) : (
                          <UserCheck size={17} />
                        )}

                        {customerDetails.isActive
                          ? "Deactivate Account"
                          : "Activate Account"}
                      </button>

                    </div>
                  </div>

                  {/* PERSONAL INFORMATION */}
                  <div>
                    <h4 className="mb-4 font-semibold text-[#30271E]">
                      Personal Information
                    </h4>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">

                      <div className="flex min-w-0 items-center gap-3 rounded-xl border border-[#EAE5DC] bg-white p-4">
                        <Mail size={19} className="shrink-0 text-[#A78651]" />

                        <div className="min-w-0">
                          <p className="text-xs text-[#958878]">
                            Email Address
                          </p>

                          <p className="mt-1 break-all text-sm font-medium text-[#30271E]">
                            {customerDetails.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-[#EAE5DC] bg-white p-4">
                        <CalendarDays size={19} className="shrink-0 text-[#A78651]" />

                        <div>
                          <p className="text-xs text-[#958878]">
                            Registered On
                          </p>

                          <p className="mt-1 text-sm font-medium text-[#30271E]">
                            {formatDate(customerDetails.createdAt)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-[#EAE5DC] bg-white p-4">
                        <ShoppingBag size={19} className="shrink-0 text-[#A78651]" />

                        <div>
                          <p className="text-xs text-[#958878]">
                            Total Orders
                          </p>

                          <p className="mt-1 text-sm font-medium text-[#30271E]">
                            {customerDetails.totalOrders ?? 0}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 rounded-xl border border-[#EAE5DC] bg-white p-4">
                        <IndianRupee size={19} className="shrink-0 text-[#A78651]" />

                        <div>
                          <p className="text-xs text-[#958878]">
                            Total Spending
                          </p>

                          <p className="mt-1 text-sm font-medium text-[#30271E]">
                            {formatCurrency(customerDetails.totalSpent || 0)}
                          </p>
                        </div>
                      </div>

                    </div>
                  </div>

                  {/* ORDER HISTORY */}
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <h4 className="font-semibold text-[#30271E]">
                        Order History
                      </h4>

                      <span className="text-xs text-[#958878]">
                        {customerDetails.orders?.length || 0} orders
                      </span>
                    </div>

                    {!customerDetails.orders?.length ? (
                      <div className="rounded-xl border border-dashed border-[#DCD3C5] bg-white px-5 py-10 text-center">
                        <Package
                          size={30}
                          className="mx-auto text-[#B7A88F]"
                        />

                        <p className="mt-3 text-sm font-medium text-[#655846]">
                          No orders yet
                        </p>

                        <p className="mt-1 text-xs text-[#958878]">
                          This customer has not placed any orders.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {customerDetails.orders.map((order) => (
                          <div
                            key={order._id}
                            className="rounded-xl border border-[#EAE5DC] bg-white p-4 sm:p-5"
                          >
                            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">

                              <div>
                                <p className="break-all font-semibold text-[#30271E]">
                                  {order.orderNumber || "Order"}
                                </p>

                                <p className="mt-1 flex items-center gap-1.5 text-xs text-[#958878]">
                                  <Clock size={13} />
                                  {formatDate(order.createdAt)}
                                </p>
                              </div>

                              <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-[#F2EBDD] px-3 py-1.5 text-xs font-medium text-[#8D7046]">
                                  {order.orderStatus || "PLACED"}
                                </span>

                                <span className="rounded-full bg-[#F7F5F0] px-3 py-1.5 text-xs text-[#655846]">
                                  {order.paymentStatus || "PENDING"}
                                </span>
                              </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F0ECE5] pt-4">
                              <p className="text-xs text-[#958878]">
                                {order.items?.length || 0} product types
                                <span className="mx-2">•</span>
                                {order.paymentMethod || "—"}
                              </p>

                              <p className="text-base font-semibold text-[#30271E]">
                                {formatCurrency(order.totalAmount || 0)}
                              </p>
                            </div>

                            {order.shippingAddress && (
                              <div className="mt-3 flex items-start gap-2 border-t border-[#F0ECE5] pt-3 text-xs text-[#958878]">
                                <MapPin
                                  size={15}
                                  className="mt-0.5 shrink-0 text-[#A78651]"
                                />

                                <div>
                                  <p className="font-medium text-[#655846]">
                                    {order.shippingAddress.fullName}
                                  </p>

                                  <p className="mt-1">
                                    {[
                                      order.shippingAddress.addressLine1,
                                      order.shippingAddress.addressLine2,
                                      order.shippingAddress.city,
                                      order.shippingAddress.state,
                                      order.shippingAddress.postalCode,
                                      order.shippingAddress.country,
                                    ]
                                      .filter(Boolean)
                                      .join(", ")}
                                  </p>

                                  {order.shippingAddress.phone && (
                                    <p className="mt-1 flex items-center gap-1">
                                      <Phone size={12} />
                                      {order.shippingAddress.phone}
                                    </p>
                                  )}
                                </div>
                              </div>
                            )}

                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                </div>
              )}
            </div>

            {/* MODAL FOOTER */}
            <div className="flex shrink-0 justify-end border-t border-[#EAE5DC] bg-white px-5 py-4 sm:px-7">
              <button
                type="button"
                onClick={closeDetails}
                className="rounded-xl bg-[#30271E] px-6 py-3 text-sm font-medium text-white transition hover:bg-[#514536]"
              >
                Close
              </button>
            </div>

          </div>
        </div>
      )}

    </AdminLayout>
  );
}

export default AdminCustomers;
