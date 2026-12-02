
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  UserRound,
  Package,
  Heart,
  ShoppingBag,
  LogOut,
  ArrowRight,
  Mail,
  ShieldCheck,
  Gem,
  Pencil,
  LockKeyhole,
  Eye,
  EyeOff,
  X,
  Save,
  KeyRound,
} from "lucide-react";

import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";

function MyAccount() {
  const navigate = useNavigate();

  const {
    user,
    logout,
    updateProfile,
    changePassword,
    loading,
  } = useAuth();

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  // Profile editing state
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");

  // Password form state
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Feedback messages
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");

  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  // Update customer profile
  const handleProfileUpdate = async (event) => {
    event.preventDefault();

    setProfileMessage("");
    setProfileError("");

    const trimmedName = name.trim();

    if (trimmedName.length < 2 || trimmedName.length > 50) {
      setProfileError("Name must contain between 2 and 50 characters.");
      return;
    }

    try {
      const response = await updateProfile({
        name: trimmedName,
      });

      setProfileMessage(
        response.message || "Profile updated successfully!"
      );

      setIsEditing(false);

    } catch (error) {
      setProfileError(
        error.response?.data?.message ||
        "Unable to update your profile. Please try again."
      );
    }
  };

  // Change customer password
  const handlePasswordChange = async (event) => {
    event.preventDefault();

    setPasswordMessage("");
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields.");
      return;
    }

    if (newPassword.length < 8) {
      setPasswordError("New password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirmation do not match.");
      return;
    }

    if (currentPassword === newPassword) {
      setPasswordError(
        "New password must be different from your current password."
      );
      return;
    }

    try {
      const response = await changePassword({
        currentPassword,
        newPassword,
      });

      setPasswordMessage(
        response.message || "Password changed successfully. Please log in again."
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

    } catch (error) {
      setPasswordError(
        error.response?.data?.message ||
        "Unable to change password. Please try again."
      );
    }
  };

  // Login again after password change
  const handlePasswordLogin = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const menuItems = [
    {
      title: "My Orders",
      description: "Track your purchases and stay updated on every order.",
      icon: Package,
      link: "/orders",
      count: null,
    },
    {
      title: "My Wishlist",
      description: "Keep all your favourite jewellery pieces in one place.",
      icon: Heart,
      link: "/wishlist",
      count: wishlistCount,
    },
    {
      title: "My Shopping Bag",
      description: "Review your selected pieces and continue shopping.",
      icon: ShoppingBag,
      link: "/cart",
      count: cartCount,
    },
  ];

  return (
    <main className="account-page">
      <div className="account-page-container">

        {/* Page Heading */}
        <div className="account-heading">
          <p className="mb-3 text-xs font-medium uppercase tracking-[0.28em] text-[#A78651]">
            Your Personal Space
          </p>

          <h1 className="font-serif text-4xl text-[#40372C] sm:text-5xl">
            My Account
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-[#806B4D]">
            Welcome to your personal JewelCraft space. Manage your profile,
            explore your orders and keep your favourite designs close.
          </p>
        </div>

        {/* Dashboard Layout */}
        <div className="account-dashboard-grid">

          {/* Sidebar */}
          <aside className="account-sidebar">

            <div className="account-sidebar-profile">

              <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full border border-[#D6B77F]/50 bg-[#D6B77F]/10">
                <UserRound
                  size={40}
                  className="text-[#D6B77F]"
                  strokeWidth={1.2}
                />
              </div>

              <h2 className="font-serif text-2xl text-white">
                {user?.name || "Customer"}
              </h2>

              <p className="mt-3 break-all text-sm text-[#D4C7B0]">
                {user?.email || ""}
              </p>

              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#D6B77F]/30 px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#D6B77F]">
                <Gem size={14} />
                JewelCraft Member
              </div>
            </div>

            {/* Sidebar Navigation */}
            <div className="account-sidebar-menu">

              <p className="mb-5 px-3 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A78651]">
                Account Menu
              </p>

              <Link
                to="/account"
                className="account-menu-link account-menu-active"
              >
                <UserRound size={19} />
                <span>Account Overview</span>
              </Link>

              {menuItems.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.title}
                    to={item.link}
                    className="account-menu-link"
                  >
                    <span className="flex min-w-0 items-center gap-3">
                      <Icon size={19} />
                      <span>{item.title}</span>
                    </span>

                    {item.count !== null && (
                      <span className="account-count">
                        {item.count}
                      </span>
                    )}
                  </Link>
                );
              })}

              <div className="my-6 border-t border-[#EEE8DE]" />

              <button
                type="button"
                onClick={handleLogout}
                className="account-menu-link account-logout"
              >
                <LogOut size={19} />
                <span>Logout</span>
              </button>

            </div>
          </aside>

          {/* Main Content */}
          <section className="account-main-content">

            {/* Welcome Banner */}
            <div className="account-welcome-banner">

              <div className="account-banner-circle" />

              <div className="relative z-10 max-w-2xl">

                <p className="mb-4 text-xs font-medium uppercase tracking-[0.28em] text-[#D6B77F]">
                  Welcome Back
                </p>

                <h2 className="font-serif text-4xl leading-tight text-white sm:text-5xl">
                  Hello, {user?.name?.split(" ")[0] || "Customer"}!
                </h2>

                <p className="mt-5 max-w-lg text-sm leading-7 text-[#D4C7B0] sm:text-base">
                  We're delighted to have you here. Explore your account
                  and discover jewellery that reflects your style.
                </p>

                <Link
                  to="/shop"
                  className="mt-8 inline-flex items-center gap-4 bg-[#A78651] px-7 py-4 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#8F6D3E]"
                >
                  Explore Collection
                  <ArrowRight size={17} />
                </Link>

              </div>
            </div>

            {/* Quick Access */}
            <div className="account-activities">

              <div className="mb-7">
                <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#A78651]">
                  Quick Access
                </p>

                <h2 className="mt-3 font-serif text-3xl text-[#40372C]">
                  Your Activities
                </h2>

                <p className="mt-2 text-sm leading-6 text-[#806B4D]">
                  Everything you need, conveniently in one place.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">

                {menuItems.map((item) => {
                  const Icon = item.icon;

                  return (
                    <Link
                      key={item.title}
                      to={item.link}
                      className="account-activity-card group"
                    >
                      <div className="flex items-center justify-between">

                        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F5F0E7] text-[#A78651] transition group-hover:bg-[#EDE3D2]">
                          <Icon size={25} strokeWidth={1.5} />
                        </div>

                        <ArrowRight
                          size={20}
                          className="text-[#A78651] transition group-hover:translate-x-1"
                        />

                      </div>

                      <h3 className="mt-7 font-serif text-xl text-[#40372C]">
                        {item.title}
                      </h3>

                      <p className="mt-3 text-xs leading-6 text-[#806B4D]">
                        {item.description}
                      </p>

                      {item.count !== null && (
                        <p className="mt-auto pt-5 text-xs font-semibold tracking-wide text-[#A78651]">
                          {item.count}{" "}
                          {item.title === "My Wishlist"
                            ? "saved items"
                            : "items"}
                        </p>
                      )}

                    </Link>
                  );
                })}

              </div>
            </div>

            {/* Profile Information */}
            <div className="account-profile-card">

              <div className="flex flex-wrap items-center justify-between gap-4">

                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.24em] text-[#A78651]">
                    Personal Information
                  </p>

                  <h2 className="mt-3 font-serif text-3xl text-[#40372C]">
                    Profile Details
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-[#806B4D]">
                    Manage your personal account information.
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F5F0E7]">
                  <ShieldCheck
                    size={25}
                    className="text-[#A78651]"
                    strokeWidth={1.5}
                  />
                </div>

              </div>

              {/* Profile Feedback */}
              {profileMessage && (
                <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                  {profileMessage}
                </div>
              )}

              {profileError && (
                <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                  {profileError}
                </div>
              )}

              {/* Profile Edit Form */}
              {isEditing ? (

                <form
                  onSubmit={handleProfileUpdate}
                  className="mt-8 border-t border-[#EEE8DE] pt-8"
                >

                  <label className="mb-3 block text-xs font-medium uppercase tracking-wider text-[#806B4D]">
                    Full Name
                  </label>

                  <input
                    type="text"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    minLength={2}
                    maxLength={50}
                    required
                    placeholder="Enter your full name"
                    className="w-full rounded-md border border-[#E9E1D3] bg-[#FAF8F3] px-4 py-3 text-sm text-[#40372C] outline-none transition focus:border-[#A78651]"
                  />

                  <p className="mt-2 text-xs text-[#9A8C78]">
                    Your name must contain between 2 and 50 characters.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">

                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center gap-2 bg-[#A78651] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#8F6D3E] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <Save size={16} />
                      {loading ? "Saving..." : "Save Changes"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setName(user?.name || "");
                        setIsEditing(false);
                        setProfileError("");
                        setProfileMessage("");
                      }}
                      className="inline-flex items-center gap-2 border border-[#E9E1D3] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#594B3B] transition hover:bg-[#FAF8F3]"
                    >
                      <X size={16} />
                      Cancel
                    </button>

                  </div>

                </form>

              ) : (

                <div className="mt-9 grid gap-8 border-t border-[#EEE8DE] pt-8 sm:grid-cols-2">

                  <div>
                    <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#9A8C78]">
                      Full Name
                    </p>

                    <div className="flex items-center gap-3 text-sm font-medium text-[#40372C]">
                      <UserRound
                        size={19}
                        className="shrink-0 text-[#A78651]"
                      />
                      {user?.name || "Not available"}
                    </div>
                  </div>

                  <div>
                    <p className="mb-4 text-[11px] font-medium uppercase tracking-[0.16em] text-[#9A8C78]">
                      Email Address
                    </p>

                    <div className="flex min-w-0 items-center gap-3 text-sm font-medium text-[#40372C]">
                      <Mail
                        size={19}
                        className="shrink-0 text-[#A78651]"
                      />

                      <span className="break-all">
                        {user?.email || "Not available"}
                      </span>
                    </div>
                  </div>

                </div>

              )}

              {/* Profile Action Buttons */}
              {!isEditing && (
                <div className="mt-8 flex flex-wrap gap-3">

                  <button
                    type="button"
                    onClick={() => {
                      setName(user?.name || "");
                      setProfileMessage("");
                      setProfileError("");
                      setIsEditing(true);
                    }}
                    className="inline-flex items-center gap-2 bg-[#A78651] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#8F6D3E]"
                  >
                    <Pencil size={15} />
                    Edit Profile
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm((previous) => !previous);
                      setPasswordMessage("");
                      setPasswordError("");
                    }}
                    className="inline-flex items-center gap-2 border border-[#D8C9B1] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-[#806B4D] transition hover:bg-[#FAF8F3]"
                  >
                    <LockKeyhole size={15} />
                    {showPasswordForm ? "Close Password Form" : "Change Password"}
                  </button>

                </div>
              )}

              {/* Change Password Form */}
              {showPasswordForm && (

                <form
                  onSubmit={handlePasswordChange}
                  className="mt-9 border-t border-[#EEE8DE] pt-8"
                >

                  <div className="mb-7">
                    <p className="text-xs font-medium uppercase tracking-[0.2em] text-[#A78651]">
                      Account Security
                    </p>

                    <h3 className="mt-2 font-serif text-2xl text-[#40372C]">
                      Change Password
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#806B4D]">
                      Choose a strong password to keep your account secure.
                    </p>
                  </div>

                  {/* Current Password */}
                  <div className="mb-5">
                    <label className="mb-2 block text-xs font-medium text-[#806B4D]">
                      Current Password
                    </label>

                    <div className="flex items-center rounded-md border border-[#E9E1D3] bg-[#FAF8F3] focus-within:border-[#A78651]">

                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        value={currentPassword}
                        onChange={(event) => setCurrentPassword(event.target.value)}
                        autoComplete="current-password"
                        required
                        placeholder="Enter current password"
                        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#40372C] outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword((previous) => !previous)}
                        aria-label="Toggle current password visibility"
                        className="px-4 text-[#806B4D]"
                      >
                        {showCurrentPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>

                    </div>
                  </div>

                  {/* New Password */}
                  <div className="mb-5">
                    <label className="mb-2 block text-xs font-medium text-[#806B4D]">
                      New Password
                    </label>

                    <div className="flex items-center rounded-md border border-[#E9E1D3] bg-[#FAF8F3] focus-within:border-[#A78651]">

                      <input
                        type={showNewPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(event) => setNewPassword(event.target.value)}
                        autoComplete="new-password"
                        minLength={8}
                        required
                        placeholder="Enter new password"
                        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#40372C] outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowNewPassword((previous) => !previous)}
                        aria-label="Toggle new password visibility"
                        className="px-4 text-[#806B4D]"
                      >
                        {showNewPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>

                    </div>

                    <p className="mt-2 text-xs text-[#9A8C78]">
                      Minimum 8 characters.
                    </p>
                  </div>

                  {/* Confirm Password */}
                  <div className="mb-6">
                    <label className="mb-2 block text-xs font-medium text-[#806B4D]">
                      Confirm New Password
                    </label>

                    <div className="flex items-center rounded-md border border-[#E9E1D3] bg-[#FAF8F3] focus-within:border-[#A78651]">

                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                        autoComplete="new-password"
                        required
                        placeholder="Confirm new password"
                        className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-[#40372C] outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((previous) => !previous)}
                        aria-label="Toggle confirm password visibility"
                        className="px-4 text-[#806B4D]"
                      >
                        {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>

                    </div>
                  </div>

                  {/* Password Feedback */}
                  {passwordError && (
                    <div className="mb-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                      {passwordError}
                    </div>
                  )}

                  {passwordMessage && (
                    <div className="mb-5 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
                      {passwordMessage}

                      <button
                        type="button"
                        onClick={handlePasswordLogin}
                        className="mt-3 block font-semibold underline"
                      >
                        Log in again
                      </button>
                    </div>
                  )}

                  {!passwordMessage && (
                    <button
                      type="submit"
                      disabled={loading}
                      className="inline-flex items-center gap-2 bg-[#30271E] px-6 py-3 text-xs font-semibold uppercase tracking-wider text-white transition hover:bg-[#493B2D] disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <KeyRound size={16} />
                      {loading ? "Updating..." : "Update Password"}
                    </button>
                  )}

                </form>
              )}

              {/* Information */}
              <div className="mt-9 border-t border-[#EEE8DE] pt-6">
                <p className="text-xs leading-6 text-[#9A8C78]">
                  Your personal information is associated with your
                  JewelCraft account and is used to manage your shopping
                  experience.
                </p>
              </div>

            </div>

          </section>
        </div>
      </div>
    </main>
  );
}

export default MyAccount;
