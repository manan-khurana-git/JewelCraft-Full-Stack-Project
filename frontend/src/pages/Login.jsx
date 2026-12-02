
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  ArrowRight,
  Sparkles,
  Gem,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";

function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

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

      // Redirect according to the authenticated user's role
      if (response.user?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/", { replace: true });
      }

    } catch (error) {
      setError(
        error.response?.data?.message ||
        error.message ||
        "Unable to login. Please try again."
      );
    }
  };

  return (
    <main className="w-full flex justify-center bg-[#F7F4ED] px-4 py-10 sm:px-6 sm:py-14 lg:py-16">

      <div className="grid w-full max-w-6xl mx-auto overflow-hidden rounded-2xl bg-white shadow-[0_20px_70px_rgba(63,49,31,0.10)] lg:grid-cols-2">

        {/* Left Welcome Panel */}
        <section className="relative flex min-w-0 flex-col justify-between overflow-hidden bg-[#30271E] px-7 py-9 text-white sm:px-12 sm:py-12 lg:min-h-[620px] lg:px-14">

          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border border-[#B99A68]/20" />

          <div className="pointer-events-none absolute -right-10 -top-10 h-52 w-52 rounded-full border border-[#B99A68]/20" />

          <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full border border-[#B99A68]/20" />

          {/* Logo */}
          <div className="relative z-10">
            <Link to="/" className="inline-block">
              <span className="font-serif text-2xl tracking-[0.16em] text-[#D6B77F]">
                JEWELCRAFT
              </span>
            </Link>

            <p className="mt-2 text-[10px] tracking-[0.25em] text-[#D4C7B0]">
              YOUR JEWELLERY, YOUR DESIGN
            </p>
          </div>

          {/* Welcome Content */}
          <div className="relative z-10 my-10 max-w-md">

            <div className="mb-7 flex h-16 w-16 items-center justify-center rounded-full border border-[#C5A46D]/50 bg-[#C5A46D]/10">
              <Gem
                size={30}
                className="text-[#D6B77F]"
                strokeWidth={1.2}
              />
            </div>

            <p className="mb-4 text-xs uppercase tracking-[0.25em] text-[#D6B77F]">
              Welcome to JewelCraft
            </p>

            <h2 className="font-serif text-4xl leading-[1.2] sm:text-5xl">
              Elegance begins with
              <span className="block italic text-[#D6B77F]">
                your story.
              </span>
            </h2>

            <p className="mt-6 max-w-sm text-sm leading-7 text-[#D4C7B0]">
              Discover jewellery that celebrates your individuality.
              Sign in and continue exploring pieces made to be yours.
            </p>

          </div>

          {/* Bottom Message */}
          <div className="relative z-10 flex items-center gap-3 border-t border-white/10 pt-6">
            <Sparkles size={17} className="shrink-0 text-[#D6B77F]" />

            <p className="text-xs tracking-wider text-[#D4C7B0]">
              Crafted with elegance. Designed for you.
            </p>
          </div>

        </section>

        {/* Right Login Form */}
        <section className="flex min-w-0 items-center justify-center bg-white px-6 py-12 sm:px-12 lg:px-14 lg:py-16">

          <div className="mx-auto w-full max-w-[390px]">

            {/* Heading */}
            <div className="mb-9">
              <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#A78651]">
                Your Account
              </p>

              <h1 className="font-serif text-3xl text-[#352C22] sm:text-4xl">
                Welcome Back
              </h1>

              <p className="mt-3 text-sm leading-6 text-[#827665]">
                Sign in to access your account, wishlist and favourite collections.
              </p>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="mb-6 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-600"
              >
                {error}
              </div>
            )}

            {/* Login Form */}
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Email */}
              <div className="w-full">

                <label
                  htmlFor="email"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#594B3B]"
                >
                  Email Address
                </label>

                <div className="flex h-14 w-full items-center overflow-hidden rounded-lg border border-[#E5DED2] bg-[#FAF9F6] transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/15">

                  <div className="flex h-full w-12 shrink-0 items-center justify-center">
                    <Mail size={19} className="text-[#A78651]" />
                  </div>

                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    autoComplete="email"
                    required
                    className="h-full min-w-0 flex-1 border-0 bg-transparent px-2 text-sm text-[#352C22] outline-none focus:ring-0 placeholder:text-[#A99E8D]"
                  />

                </div>
              </div>

              {/* Password */}
              <div className="w-full">

                <label
                  htmlFor="password"
                  className="mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#594B3B]"
                >
                  Password
                </label>

                <div className="flex h-14 w-full items-center overflow-hidden rounded-lg border border-[#E5DED2] bg-[#FAF9F6] transition focus-within:border-[#A78651] focus-within:ring-2 focus-within:ring-[#A78651]/15">

                  <div className="flex h-full w-12 shrink-0 items-center justify-center">
                    <Lock size={19} className="text-[#A78651]" />
                  </div>

                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="h-full min-w-0 flex-1 border-0 bg-transparent px-2 text-sm text-[#352C22] outline-none focus:ring-0 placeholder:text-[#A99E8D]"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="flex h-full w-12 shrink-0 items-center justify-center text-[#88765D] transition hover:text-[#A78651]"
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>

                </div>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="flex h-14 w-full items-center justify-center gap-3 rounded-lg bg-[#A78651] text-xs font-semibold uppercase tracking-[0.2em] text-white shadow-md transition hover:bg-[#8F6D3E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing In..." : "Sign In"}

                {!loading && <ArrowRight size={18} />}
              </button>

            </form>

            {/* Security Message */}
            <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#827665]">
              <ShieldCheck size={16} className="shrink-0 text-[#A78651]" />
              <span>Your account information is protected.</span>
            </div>

            {/* Registration Link */}
            <div className="mt-8 border-t border-[#EEE8DE] pt-7 text-center">

              <p className="text-sm text-[#827665]">
                New to JewelCraft?
              </p>

              <Link
                to="/register"
                className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-[#A78651] transition hover:text-[#76582F]"
              >
                Create an Account
                <ArrowRight size={15} />
              </Link>

            </div>

            {/* Continue Shopping */}
            <div className="mt-7 text-center">
              <Link
                to="/shop"
                className="text-xs font-medium uppercase tracking-[0.15em] text-[#827665] transition hover:text-[#A78651]"
              >
                Continue Shopping
              </Link>
            </div>

          </div>
        </section>

      </div>
    </main>
  );
}

export default Login;
