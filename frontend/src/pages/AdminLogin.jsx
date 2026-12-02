
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";

import {
  ShieldCheck,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  Gem,
  Sparkles,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

function AdminLogin() {
  const navigate = useNavigate();
  const { login, logout, user, isAuthenticated, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  if (isAuthenticated && user?.role === "admin") {
    return <Navigate to="/admin" replace />;
  }

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const response = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      if (response.user?.role !== "admin") {
        logout();
        setError("Access denied. Administrator access only.");
        return;
      }

      navigate("/admin", { replace: true });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to sign in. Please try again."
      );
    }
  };

  return (
    <main className="flex min-h-screen w-full items-center justify-center bg-[#F5F1E8] px-5 py-12 sm:px-8 lg:px-12">

      <div className="grid w-full max-w-[1200px] overflow-hidden rounded-2xl bg-white shadow-[0_25px_90px_rgba(48,39,30,0.13)] lg:grid-cols-[0.95fr_1.05fr]">

        {/* LEFT BRAND PANEL */}

        <section className="relative flex min-h-[420px] flex-col justify-between overflow-hidden bg-[#30271E] px-9 py-12 text-white sm:px-14 sm:py-14 lg:min-h-[680px] lg:px-16 lg:py-16">

          {/* Decorative circles */}

          <div className="pointer-events-none absolute -right-32 -top-24 h-[430px] w-[430px] rounded-full border border-[#D8B77D]/15" />

          <div className="pointer-events-none absolute -right-20 -top-12 h-[300px] w-[300px] rounded-full border border-[#D8B77D]/15" />

          <div className="pointer-events-none absolute -bottom-40 -left-28 h-[450px] w-[450px] rounded-full border border-[#D8B77D]/10" />

          <div className="relative z-10">

            <Link to="/" className="inline-block">
              <h1 className="font-serif text-4xl tracking-[0.15em] text-[#D8B77D] sm:text-5xl">
                JEWELCRAFT
              </h1>

              <p className="mt-3 text-[10px] tracking-[0.32em] text-[#D6C8B4] sm:text-xs">
                YOUR JEWELLERY, YOUR DESIGN
              </p>
            </Link>

            <div className="mt-20 lg:mt-28">

              <div className="mb-8 flex h-16 w-16 items-center justify-center rounded-full border border-[#C6A46D]/40 bg-[#C6A46D]/10">
                <Gem size={30} className="text-[#D8B77D]" />
              </div>

              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.3em] text-[#D8B77D]">
                Administration Portal
              </p>

              <h2 className="max-w-lg font-serif text-4xl leading-tight sm:text-5xl lg:text-[54px]">
                Every detail.
                <span className="mt-2 block italic text-[#D8B77D]">
                  Beautifully managed.
                </span>
              </h2>

              <p className="mt-8 max-w-md text-sm leading-8 text-[#D2C6B5] sm:text-base">
                Take control of your JewelCraft store. Manage your jewellery
                collections, monitor customer orders and oversee your
                business from one elegant workspace.
              </p>

            </div>

          </div>

          <div className="relative z-10 mt-16 border-t border-white/10 pt-7">

            <div className="flex items-center gap-3">
              <ShieldCheck size={20} className="text-[#D8B77D]" />

              <p className="text-sm text-[#D2C6B5]">
                Secure access for authorised administrators
              </p>
            </div>

          </div>

        </section>

        {/* RIGHT LOGIN PANEL */}

        <section className="flex items-center justify-center px-7 py-12 sm:px-14 sm:py-16 lg:px-16 xl:px-20">

          <div className="w-full max-w-[480px]">

            <div className="mb-10">

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-xl bg-[#F5EFE3]">
                <ShieldCheck size={27} className="text-[#A78651]" />
              </div>

              <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[#A78651]">
                Secure Administrator Login
              </p>

              <h3 className="font-serif text-4xl text-[#30271E] sm:text-[42px]">
                Welcome back.
              </h3>

              <p className="mt-4 text-sm leading-7 text-[#887D6F] sm:text-base">
                Sign in with your administrator credentials to access
                your JewelCraft management dashboard.
              </p>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div
                role="alert"
                className="mb-7 rounded-lg border border-red-200 bg-red-50 px-5 py-4 text-sm leading-6 text-red-700"
              >
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-7">

              {/* EMAIL */}

              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-3 block text-sm font-semibold text-[#514536]"
                >
                  Email Address
                </label>

                <div className="flex h-[62px] items-center rounded-lg border border-[#E6DFD3] bg-[#FCFBF8] transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/10">

                  <Mail
                    size={21}
                    className="ml-5 shrink-0 text-[#A78651]"
                  />

                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email address"
                    autoComplete="username"
                    required
                    className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 text-base text-[#30271E] outline-none placeholder:text-[#B6AC9D] focus:ring-0"
                  />

                </div>
              </div>

              {/* PASSWORD */}

              <div>
                <label
                  htmlFor="admin-password"
                  className="mb-3 block text-sm font-semibold text-[#514536]"
                >
                  Password
                </label>

                <div className="flex h-[62px] items-center rounded-lg border border-[#E6DFD3] bg-[#FCFBF8] transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/10">

                  <Lock
                    size={21}
                    className="ml-5 shrink-0 text-[#A78651]"
                  />

                  <input
                    id="admin-password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="h-full min-w-0 flex-1 border-0 bg-transparent px-4 text-base text-[#30271E] outline-none placeholder:text-[#B6AC9D] focus:ring-0"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((value) => !value)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="mr-5 text-[#94836B] transition hover:text-[#A78651]"
                  >
                    {showPassword ? (
                      <EyeOff size={21} />
                    ) : (
                      <Eye size={21} />
                    )}
                  </button>

                </div>
              </div>

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className="group flex h-[62px] w-full items-center justify-center gap-3 rounded-lg bg-[#A78651] text-sm font-semibold uppercase tracking-[0.17em] text-white transition duration-300 hover:bg-[#8F6D3E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <LoaderCircle size={20} className="animate-spin" />
                    Signing In...
                  </>
                ) : (
                  <>
                    Sign In to Dashboard
                    <ArrowRight
                      size={20}
                      className="transition-transform group-hover:translate-x-1"
                    />
                  </>
                )}
              </button>

            </form>

            {/* BOTTOM INFORMATION */}

            <div className="mt-10 border-t border-[#EEE8DE] pt-8">

              <div className="flex items-center gap-3">
                <Sparkles size={17} className="shrink-0 text-[#A78651]" />

                <p className="text-sm leading-6 text-[#887D6F]">
                  Your JewelCraft store, all in one place.
                </p>
              </div>

              <div className="mt-7 flex items-center gap-2">
                <ShieldCheck size={17} className="shrink-0 text-[#A78651]" />

                <p className="text-xs text-[#887D6F]">
                  Restricted administrator access
                </p>
              </div>

              <div className="mt-9">
                <Link
                  to="/"
                  className="text-xs font-semibold uppercase tracking-[0.14em] text-[#796A55] transition hover:text-[#A78651]"
                >
                  ← Back to JewelCraft Store
                </Link>
              </div>

            </div>

          </div>

        </section>

      </div>

    </main>
  );
}

export default AdminLogin;
