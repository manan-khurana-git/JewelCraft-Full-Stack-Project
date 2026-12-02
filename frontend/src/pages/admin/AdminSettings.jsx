
import { useEffect, useState } from "react";

import {
  User,
  Mail,
  LockKeyhole,
  Save,
  Eye,
  EyeOff,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  KeyRound,
  ChevronRight,
} from "lucide-react";

import AdminLayout from "../../components/AdminLayout.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

function AdminSettings() {
  const { user, updateProfile, changePassword, loading } = useAuth();

  // Admin profile
  const [profile, setProfile] = useState({
    name: user?.name || "",
    email: user?.email || "",
  });

  // Password fields
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  // Password visibility
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });

  // Notifications
  const [profileMessage, setProfileMessage] = useState({
    type: "",
    text: "",
  });

  const [passwordMessage, setPasswordMessage] = useState({
    type: "",
    text: "",
  });

  // Update profile when AuthContext changes
  useEffect(() => {
    setProfile({
      name: user?.name || "",
      email: user?.email || "",
    });
  }, [user]);

  // Handle profile changes
  const handleProfileChange = (e) => {
    setProfile((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Handle password changes
  const handlePasswordChange = (e) => {
    setPasswords((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Toggle password visibility
  const togglePassword = (field) => {
    setShowPasswords((prev) => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // Save profile
  const handleProfileSubmit = async (e) => {
    e.preventDefault();

    setProfileMessage({
      type: "",
      text: "",
    });

    try {
      const response = await updateProfile({
        name: profile.name.trim(),
        email: profile.email.trim(),
      });

      setProfileMessage({
        type: "success",
        text: response.message || "Profile updated successfully!",
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to update profile. Please try again.",
      });
    }
  };

  // Change password
  const handlePasswordSubmit = async (e) => {
    e.preventDefault();

    setPasswordMessage({
      type: "",
      text: "",
    });

    if (passwords.newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirm password do not match.",
      });
      return;
    }

    if (passwords.newPassword === passwords.currentPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password must be different from your current password.",
      });
      return;
    }

    try {
      const response = await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswordMessage({
        type: "success",
        text: response.message || "Password changed successfully!",
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error.response?.data?.message ||
          "Unable to change password. Please try again.",
      });
    }
  };

  // Notification component
  const Message = ({ message }) => {
    if (!message.text) return null;

    const success = message.type === "success";

    return (
      <div
        role="status"
        className={`mb-6 flex items-start gap-3 rounded-xl border p-4 ${
          success
            ? "border-green-200 bg-green-50 text-green-700"
            : "border-red-200 bg-red-50 text-red-700"
        }`}
      >
        {success ? (
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
        ) : (
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
        )}

        <p className="text-sm leading-6">{message.text}</p>
      </div>
    );
  };

  // Password input component
  const PasswordField = ({
    label,
    name,
    value,
    visibilityKey,
    placeholder,
  }) => (
    <div>
      <label
        htmlFor={name}
        className="mb-2.5 block text-sm font-semibold text-[#514536]"
      >
        {label}
      </label>

      <div className="relative">
        <LockKeyhole
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#A78651]"
        />

        <input
          id={name}
          type={showPasswords[visibilityKey] ? "text" : "password"}
          name={name}
          value={value}
          onChange={handlePasswordChange}
          placeholder={placeholder}
          required
          autoComplete="new-password"
          style={{
            paddingLeft: "46px",
            paddingRight: "48px",
          }}
          className="h-12 w-full rounded-xl border border-[#E8E1D5] bg-[#FCFBF8] text-sm text-[#30271E] outline-none transition placeholder:text-[#B0A494] hover:border-[#CBB58E] focus:border-[#A78651] focus:ring-4 focus:ring-[#A78651]/10"
        />

        <button
          type="button"
          onClick={() => togglePassword(visibilityKey)}
          aria-label={`Toggle ${label} visibility`}
          className="absolute right-4 top-1/2 -translate-y-1/2 text-[#948675] transition hover:text-[#A78651]"
        >
          {showPasswords[visibilityKey] ? (
            <EyeOff size={18} />
          ) : (
            <Eye size={18} />
          )}
        </button>
      </div>
    </div>
  );

  // Common input styling
  const inputClass =
    "h-12 w-full rounded-xl border border-[#E8E1D5] bg-[#FCFBF8] text-sm text-[#30271E] outline-none transition placeholder:text-[#B0A494] hover:border-[#CBB58E] focus:border-[#A78651] focus:ring-4 focus:ring-[#A78651]/10";

  return (
    <AdminLayout
      title="Settings"
      subtitle="Account Management"
    >
      <div className="w-full">

        {/* PAGE INTRODUCTION */}
        <section className="mb-9">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#A78651]">
            <span>Account Preferences</span>
            <ChevronRight size={13} />
            <span>Settings</span>
          </div>

          <h1 className="font-serif text-3xl text-[#30271E] sm:text-4xl">
            Account Settings
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-6 text-[#887D6F]">
            Manage your administrator profile and protect your
            JewelCraft account.
          </p>
        </section>

        {/* ADMIN ACCOUNT BANNER */}
        <section className="relative mb-9 overflow-hidden rounded-2xl bg-[#30271E] p-6 text-white shadow-md sm:p-8">

          <div className="pointer-events-none absolute -right-12 -top-24 h-64 w-64 rounded-full border border-[#D8B77D]/20" />

          <div className="pointer-events-none absolute -right-5 -top-16 h-48 w-48 rounded-full border border-[#D8B77D]/15" />

          <div className="relative flex flex-wrap items-center gap-5">

            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-[#D8B77D]/40 bg-[#A78651] font-serif text-3xl text-white shadow-lg">
              {user?.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0 flex-1">
              <p className="mb-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#D8B77D]">
                Store Administrator
              </p>

              <h2 className="truncate font-serif text-2xl sm:text-3xl">
                {user?.name || "Administrator"}
              </h2>

              <p className="mt-2 truncate text-sm text-[#C9BCA9]">
                {user?.email}
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-full border border-[#D8B77D]/30 bg-[#D8B77D]/10 px-4 py-2.5 text-xs font-medium text-[#E6CB9C]">
              <ShieldCheck size={16} />
              Administrator
            </div>

          </div>
        </section>

        {/* PROFILE CARD */}
        <section className="mb-9 w-full overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-[0_4px_24px_rgba(48,39,30,0.04)]">

          {/* CARD HEADER */}
          <div className="flex items-center gap-4 border-b border-[#EEE9E0] px-6 py-6 sm:px-8">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F6F0E5] text-[#A78651]">
              <User size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#30271E]">
                Personal Information
              </h2>

              <p className="mt-1 text-sm text-[#968A79]">
                Update your name and email address.
              </p>
            </div>

          </div>

          {/* PROFILE FORM */}
          <form
            onSubmit={handleProfileSubmit}
            className="p-6 sm:p-8"
          >
            <Message message={profileMessage} />

            <div className="grid w-full grid-cols-1 gap-7 lg:grid-cols-2">

              {/* FULL NAME */}
              <div>
                <label
                  htmlFor="admin-name"
                  className="mb-2.5 block text-sm font-semibold text-[#514536]"
                >
                  Full Name
                </label>

                <div className="relative">

                  <User
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#A78651]"
                  />

                  <input
                    id="admin-name"
                    name="name"
                    type="text"
                    value={profile.name}
                    onChange={handleProfileChange}
                    minLength={2}
                    maxLength={50}
                    required
                    placeholder="Enter your full name"
                    style={{
                      paddingLeft: "46px",
                      paddingRight: "16px",
                    }}
                    className={inputClass}
                  />

                </div>

                <p className="mt-2 text-xs text-[#A09585]">
                  Your name will appear in the admin dashboard.
                </p>
              </div>

              {/* EMAIL */}
              <div>
                <label
                  htmlFor="admin-email"
                  className="mb-2.5 block text-sm font-semibold text-[#514536]"
                >
                  Email Address
                </label>

                <div className="relative">

                  <Mail
                    size={18}
                    className="pointer-events-none absolute left-4 top-1/2 z-10 -translate-y-1/2 text-[#A78651]"
                  />

                  <input
                    id="admin-email"
                    name="email"
                    type="email"
                    value={profile.email}
                    onChange={handleProfileChange}
                    required
                    placeholder="Enter your email address"
                    style={{
                      paddingLeft: "46px",
                      paddingRight: "16px",
                    }}
                    className={inputClass}
                  />

                </div>

                <p className="mt-2 text-xs text-[#A09585]">
                  Use a valid email address.
                </p>
              </div>

            </div>

            {/* SAVE PROFILE */}
            <div className="mt-9 flex justify-end border-t border-[#F0ECE5] pt-6">

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#A78651] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#896A3E] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <Save size={17} />
                {loading ? "Saving Changes..." : "Save Changes"}
              </button>

            </div>
          </form>
        </section>

        {/* PASSWORD CARD */}
        <section className="w-full overflow-hidden rounded-2xl border border-[#EAE5DC] bg-white shadow-[0_4px_24px_rgba(48,39,30,0.04)]">

          {/* CARD HEADER */}
          <div className="flex items-center gap-4 border-b border-[#EEE9E0] px-6 py-6 sm:px-8">

            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F6F0E5] text-[#A78651]">
              <LockKeyhole size={22} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-[#30271E]">
                Security & Password
              </h2>

              <p className="mt-1 text-sm text-[#968A79]">
                Change your password to keep your account secure.
              </p>
            </div>

          </div>

          {/* PASSWORD FORM */}
          <form
            onSubmit={handlePasswordSubmit}
            className="p-6 sm:p-8"
          >
            <Message message={passwordMessage} />

            <div className="grid w-full grid-cols-1 gap-6 lg:grid-cols-2">

              <PasswordField
                label="Current Password"
                name="currentPassword"
                value={passwords.currentPassword}
                visibilityKey="current"
                placeholder="Enter your current password"
              />

              <PasswordField
                label="New Password"
                name="newPassword"
                value={passwords.newPassword}
                visibilityKey="new"
                placeholder="Enter your new password"
              />

              <PasswordField
                label="Confirm New Password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                visibilityKey="confirm"
                placeholder="Confirm your new password"
              />

            </div>

            {/* PASSWORD REQUIREMENTS */}
            <div className="mt-8 flex items-start gap-4 rounded-xl border border-[#EEE5D5] bg-[#FAF7F0] p-5">

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white text-[#A78651] shadow-sm">
                <KeyRound size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-[#554838]">
                  Password Requirements
                </h3>

                <p className="mt-2 text-xs leading-6 text-[#968A79]">
                  Your password must contain at least 8 characters.
                  Choose a new password that is different from your
                  current password.
                </p>
              </div>

            </div>

            {/* UPDATE PASSWORD */}
            <div className="mt-9 flex justify-end border-t border-[#F0ECE5] pt-6">

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#30271E] px-7 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#493A2C] disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LockKeyhole size={17} />
                {loading ? "Updating..." : "Update Password"}
              </button>

            </div>
          </form>
        </section>

      </div>
    </AdminLayout>
  );
}

export default AdminSettings;
