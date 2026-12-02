
import { useCallback, useEffect, useState } from "react";
import axios from "axios";

import {
  ShoppingBag,
  Package,
  Users,
  Clock,
  TrendingUp,
  Wallet,
  CalendarDays,
  CheckCircle2,
  AlertCircle,
  ArrowUpRight,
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

const formatDate = (date) => {
  if (!date) return "—";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const statusStyles = {
  PLACED: "bg-blue-50 text-blue-700",
  CONFIRMED: "bg-indigo-50 text-indigo-700",
  PROCESSING: "bg-amber-50 text-amber-700",
  SHIPPED: "bg-purple-50 text-purple-700",
  DELIVERED: "bg-green-50 text-green-700",
  CANCELLED: "bg-red-50 text-red-700",
};

function AdminDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) setRefreshing(true);
      else setLoading(true);

      setError("");

      const token = localStorage.getItem("jewelcraft-token");

      if (!token) {
        setError("Admin session not found. Please sign in again.");
        return;
      }

      const response = await axios.get(`${API_URL}/admin/dashboard`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.data?.success || !response.data?.dashboard) {
        throw new Error("Invalid dashboard response.");
      }

      setDashboard(response.data.dashboard);
    } catch (err) {
      console.error("Dashboard Error:", err);

      if (err.response?.status === 401) {
        setError("Your session has expired. Please sign in again.");
      } else if (err.response?.status === 403) {
        setError("Administrator access is required.");
      } else {
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load dashboard data."
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const stats = dashboard?.statistics || {};

  const statCards = [
    {
      title: "Total Orders",
      value: stats.totalOrders ?? 0,
      description: "All customer orders",
      icon: ShoppingBag,
      color: "bg-blue-50 text-blue-700",
    },
    {
      title: "Total Products",
      value: stats.totalProducts ?? 0,
      description: `${stats.activeProducts ?? 0} active products`,
      icon: Package,
      color: "bg-amber-50 text-[#A78651]",
    },
    {
      title: "Total Customers",
      value: stats.totalCustomers ?? 0,
      description: "Registered customer accounts",
      icon: Users,
      color: "bg-purple-50 text-purple-700",
    },
    {
      title: "Pending Orders",
      value: stats.pendingOrders ?? 0,
      description: "Orders awaiting processing",
      icon: Clock,
      color: "bg-orange-50 text-orange-700",
    },
  ];

  const today = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <AdminLayout
      title="Dashboard Overview"
      onRefresh={() => fetchDashboard(true)}
      refreshing={refreshing || loading}
    >
      {/* WELCOME */}
      <section className="mb-10 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A78651]">
            Store Overview
          </p>

          <h1 className="font-serif text-3xl text-[#30271E] sm:text-4xl xl:text-5xl">
            Welcome back, JewelCraft.
          </h1>

          <p className="mt-3 text-sm text-[#887D6F] sm:text-base">
            Here's what's happening with your store today.
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-xl border border-[#EAE5DC] bg-white px-4 py-3 text-sm text-[#796A55] shadow-sm">
          <CalendarDays size={18} className="text-[#A78651]" />
          {today}
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-red-200 bg-red-50 p-5">
          <div className="flex items-center gap-3">
            <AlertCircle size={22} className="shrink-0 text-red-600" />
            <p className="text-sm text-red-700">{error}</p>
          </div>

          <button
            onClick={() => fetchDashboard()}
            className="text-sm font-semibold text-red-700 underline"
          >
            Try again
          </button>
        </div>
      )}

      {/* STATISTICS */}
      <section className="mb-10">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-[#30271E]">
            Key Statistics
          </h2>
          <p className="mt-1.5 text-sm text-[#968A79]">
            An overview of your JewelCraft store.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 2xl:grid-cols-4">
          {statCards.map((stat) => {
            const Icon = stat.icon;

            return (
              <div
                key={stat.title}
                className="min-h-[170px] rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-[0_4px_20px_rgba(48,39,30,0.035)] transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-medium text-[#887D6F]">
                    {stat.title}
                  </p>
                  <div className={`rounded-xl p-3 ${stat.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="mt-5 text-3xl font-semibold tracking-tight text-[#30271E]">
                  {loading ? "—" : stat.value}
                </h3>

                <p className="mt-3 text-xs text-[#A09585]">
                  {stat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* FINANCIAL OVERVIEW */}
      <section className="mb-10">
        <div className="mb-5">
          <h2 className="text-xl font-semibold text-[#30271E]">
            Financial Overview
          </h2>
          <p className="mt-1.5 text-sm text-[#968A79]">
            Track received payments and outstanding order value.
          </p>
        </div>

        <div className="grid gap-5 lg:grid-cols-2">
          <div className="relative flex min-h-[210px] items-center justify-between gap-5 overflow-hidden rounded-2xl bg-[#30271E] p-7 text-white shadow-lg sm:p-9">
            <div className="pointer-events-none absolute -right-12 -top-16 h-64 w-64 rounded-full border border-[#D8B77D]/20" />
            <div className="pointer-events-none absolute -right-3 -top-7 h-44 w-44 rounded-full border border-[#D8B77D]/10" />

            <div className="relative min-w-0">
              <p className="text-sm font-medium text-[#D6C8B4]">
                Collected Revenue
              </p>

              <h3 className="mt-5 break-words font-serif text-3xl text-[#D8B77D] sm:text-4xl">
                {loading ? "Loading..." : formatCurrency(stats.totalRevenue)}
              </h3>

              <p className="mt-4 text-sm text-[#C6B7A2]">
                Successfully paid orders
              </p>
            </div>

            <div className="relative shrink-0 rounded-2xl border border-[#D8B77D]/30 bg-[#D8B77D]/10 p-4">
              <TrendingUp size={27} className="text-[#D8B77D]" />
            </div>
          </div>

          <div className="flex min-h-[210px] items-center justify-between gap-5 rounded-2xl border border-[#EAE5DC] bg-white p-7 shadow-sm sm:p-9">
            <div className="min-w-0">
              <p className="text-sm font-medium text-[#887D6F]">
                Pending Payment Value
              </p>

              <h3 className="mt-5 break-words font-serif text-3xl text-[#30271E] sm:text-4xl">
                {loading ? "Loading..." : formatCurrency(stats.pendingPayment)}
              </h3>

              <p className="mt-4 text-sm text-[#A09585]">
                Unpaid orders, excluding cancelled orders
              </p>
            </div>

            <div className="shrink-0 rounded-2xl bg-[#FBF2E5] p-4 text-[#A78651]">
              <Wallet size={27} />
            </div>
          </div>
        </div>
      </section>

      {/* ORDER SUMMARY */}
      <section className="mb-10 grid gap-5 md:grid-cols-2">
        <div className="flex items-center justify-between gap-5 rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
          <div>
            <p className="text-sm text-[#887D6F]">Delivered Orders</p>
            <p className="mt-3 text-3xl font-semibold text-[#30271E]">
              {loading ? "—" : stats.deliveredOrders ?? 0}
            </p>
            <p className="mt-2 text-xs text-[#A09585]">
              Successfully delivered to customers
            </p>
          </div>
          <div className="rounded-xl bg-green-50 p-4 text-green-700">
            <CheckCircle2 size={24} />
          </div>
        </div>

        <div className="flex items-center justify-between gap-5 rounded-2xl border border-[#EAE5DC] bg-white p-6 shadow-sm">
          <div>
            <p className="text-sm text-[#887D6F]">Active Products</p>
            <p className="mt-3 text-3xl font-semibold text-[#30271E]">
              {loading ? "—" : stats.activeProducts ?? 0}
            </p>
            <p className="mt-2 text-xs text-[#A09585]">
              Products currently available in your catalogue
            </p>
          </div>
          <div className="rounded-xl bg-[#F7F0E4] p-4 text-[#A78651]">
            <Package size={24} />
          </div>
        </div>
      </section>

      {/* RECENT ORDERS */}
      <section className="overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#EEE9E0] px-6 py-6 sm:px-8">
          <div>
            <h2 className="text-xl font-semibold text-[#30271E]">
              Recent Orders
            </h2>
            <p className="mt-1.5 text-sm text-[#9A8D7B]">
              The latest purchases from your customers.
            </p>
          </div>

          <div className="flex items-center gap-2 rounded-full bg-[#F6F1E7] px-4 py-2.5 text-xs font-semibold text-[#A78651]">
            <ShoppingBag size={15} />
            Latest 6 orders
          </div>
        </div>

        {loading ? (
          <div className="space-y-4 p-7">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="h-14 animate-pulse rounded-lg bg-[#F5F2EC]"
              />
            ))}
          </div>
        ) : dashboard?.recentOrders?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left">
              <thead>
                <tr className="bg-[#FAF9F6] text-xs uppercase tracking-wider text-[#938675]">
                  <th className="px-6 py-4 font-semibold sm:px-7">Order ID</th>
                  <th className="px-6 py-4 font-semibold sm:px-7">Customer</th>
                  <th className="px-6 py-4 font-semibold sm:px-7">Date</th>
                  <th className="px-6 py-4 font-semibold sm:px-7">Amount</th>
                  <th className="px-6 py-4 font-semibold sm:px-7">Payment</th>
                  <th className="px-6 py-4 font-semibold sm:px-7">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#F0ECE5]">
                {dashboard.recentOrders.map((order) => (
                  <tr key={order._id} className="transition hover:bg-[#FCFBF8]">
                    <td className="whitespace-nowrap px-6 py-5 text-sm font-semibold text-[#A78651] sm:px-7">
                      {order.orderNumber || order._id?.slice(-8)}
                    </td>

                    <td className="px-6 py-5 sm:px-7">
                      <p className="text-sm font-semibold text-[#30271E]">
                        {order.user?.name ||
                          order.shippingAddress?.fullName ||
                          "Customer"}
                      </p>
                      <p className="mt-1 text-xs text-[#9A8D7B]">
                        {order.user?.email || "—"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm text-[#796A55] sm:px-7">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm font-semibold text-[#30271E] sm:px-7">
                      {formatCurrency(order.totalAmount)}
                    </td>

                    <td className="px-6 py-5 sm:px-7">
                      <span className="text-xs font-medium text-[#796A55]">
                        {order.paymentStatus || "PENDING"}
                      </span>
                    </td>

                    <td className="px-6 py-5 sm:px-7">
                      <span
                        className={`inline-flex rounded-full px-3 py-2 text-[10px] font-semibold tracking-wide ${
                          statusStyles[order.orderStatus] ||
                          "bg-gray-100 text-gray-600"
                        }`}
                      >
                        {order.orderStatus || "UNKNOWN"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-[#F6F1E7] text-[#A78651]">
              <ShoppingBag size={30} />
            </div>
            <h3 className="text-lg font-semibold text-[#30271E]">
              No orders yet
            </h3>
            <p className="mt-2 text-sm text-[#968A79]">
              Customer orders will appear here when someone makes a purchase.
            </p>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#EEE9E0] bg-[#FCFBF9] px-6 py-5 sm:px-8">
          <p className="text-xs text-[#9A8D7B]">
            Showing the latest orders from your database.
          </p>
          <button
            onClick={() => fetchDashboard(true)}
            disabled={refreshing}
            className="flex items-center gap-2 text-sm font-semibold text-[#A78651] transition hover:text-[#806238] disabled:opacity-50"
          >
            Refresh orders
            <ArrowUpRight size={17} />
          </button>
        </div>
      </section>
    </AdminLayout>
  );
}

export default AdminDashboard;
