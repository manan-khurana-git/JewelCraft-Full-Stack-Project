
import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  Settings,
  LogOut,
  Menu,
  X,
  RefreshCw,
  Gem,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

function AdminLayout({
  title,
  subtitle = "JewelCraft Administration",
  onRefresh,
  refreshing = false,
  children,
}) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Admin navigation items
  const navigationItems = [
    { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
    { label: "Products", icon: Package, path: "/admin/products" },
    { label: "Orders", icon: ShoppingBag, path: "/admin/orders" },
    { label: "Custom Requests", icon: Gem, path: "/admin/custom-requests" },
    { label: "Customers", icon: Users, path: "/admin/customers" },
    { label: "Settings", icon: Settings, path: "/admin/settings" },
  ];

  // Logout
  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen w-full bg-[#F7F5F0] text-[#30271E]">

      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`
          fixed inset-y-0 left-0 z-50
          flex w-[270px] shrink-0 flex-col
          bg-[#30271E] text-white shadow-xl
          transition-transform duration-300
          lg:sticky lg:top-0 lg:h-screen lg:translate-x-0
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* BRAND */}
        <div className="flex min-h-[118px] items-center justify-between border-b border-white/10 px-7">
          <div>
            <h1 className="font-serif text-[26px] tracking-[0.13em] text-[#D8B77D]">
              JEWELCRAFT
            </h1>

            <p className="mt-2 text-[10px] tracking-[0.35em] text-[#C9BCA9]">
              ADMINISTRATION
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 text-[#D8B77D] hover:bg-white/10 lg:hidden"
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* NAVIGATION */}
        <div className="px-5 pt-8">
          <p className="mb-5 px-4 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#AFA18E]">
            Main Menu
          </p>

          <nav className="space-y-2">
            {navigationItems.map((item) => {
              const Icon = item.icon;

              const isActive =
                item.path === "/admin"
                  ? location.pathname === "/admin"
                  : location.pathname.startsWith(item.path);

              return (
                <button
                  key={item.label}
                  type="button"
                  onClick={() => {
                    setSidebarOpen(false);
                    navigate(item.path);
                  }}
                  className={`
                    flex min-h-[52px] w-full items-center
                    justify-between rounded-xl px-5 text-sm
                    transition duration-200
                    ${
                      isActive
                        ? "bg-[#A78651] font-semibold text-white shadow-lg"
                        : "text-[#D0C3B1] hover:bg-white/10 hover:text-white"
                    }
                  `}
                >
                  <span className="flex items-center gap-4">
                    <Icon size={19} strokeWidth={1.8} />
                    {item.label}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* ADMIN PROFILE */}
        <div className="mt-auto border-t border-white/10 p-6">
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#A78651] font-serif text-xl text-white">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-white">
                {user?.name || "Administrator"}
              </p>

              <p className="mt-1 text-xs text-[#BBAE9C]">
                Store Administrator
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex min-h-[46px] w-full items-center gap-4 rounded-xl px-5 text-sm text-[#D8CBB9] transition hover:bg-red-500/15 hover:text-white"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="flex min-h-screen min-w-0 flex-1 flex-col">

        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 flex min-h-[82px] w-full items-center justify-between border-b border-[#EAE5DC] bg-white px-5 sm:px-8 xl:px-10">
          <div className="flex min-w-0 items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg border border-[#EAE5DC] p-2.5 text-[#514536] lg:hidden"
              aria-label="Open sidebar"
            >
              <Menu size={21} />
            </button>

            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A78651]">
                {subtitle}
              </p>

              <h2 className="mt-1 truncate text-xl font-semibold text-[#30271E] sm:text-2xl">
                {title}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">
            {onRefresh && (
              <button
                type="button"
                onClick={onRefresh}
                disabled={refreshing}
                className="flex items-center gap-2 rounded-lg border border-[#EAE5DC] px-3 py-2.5 text-sm text-[#655846] transition hover:border-[#A78651] hover:text-[#A78651] disabled:opacity-50 sm:px-4"
              >
                <RefreshCw
                  size={16}
                  className={refreshing ? "animate-spin" : ""}
                />

                <span className="hidden sm:inline">
                  Refresh Data
                </span>
              </button>
            )}

            <div className="hidden h-9 w-px bg-[#EAE5DC] sm:block" />

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F2EBDD] font-semibold text-[#A78651]">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="w-full min-w-0 flex-1 overflow-x-hidden">
          <div
            className="mx-auto w-full max-w-[1700px]"
            style={{
              padding: "36px clamp(22px, 3vw, 52px)",
              boxSizing: "border-box",
            }}
          >
            {children}

            {/* FOOTER */}
            <footer className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAE5DC] pt-6 pb-3 text-xs text-[#A09585]">
              <p>
                © {new Date().getFullYear()} JewelCraft. All rights reserved.
              </p>

              <p className="flex items-center gap-2">
                <Gem size={15} className="text-[#A78651]" />
                Your Jewellery, Your Design
              </p>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
