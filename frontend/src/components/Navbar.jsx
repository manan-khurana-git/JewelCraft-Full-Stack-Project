
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Menu,
  X,
  Search,
  Heart,
  ShoppingBag,
  UserRound,
  LogOut,
  ChevronDown,
} from "lucide-react";

import { useCart } from "../context/CartContext.jsx";
import { useWishlist } from "../context/WishlistContext.jsx";
import { useAuth } from "../context/AuthContext.jsx";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const navigate = useNavigate();

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  const { user, isAuthenticated, logout } = useAuth();

  const navLinks = [
    { name: "Home", to: "/" },
    { name: "Collections", href: "/#collections" },
    { name: "Shop", to: "/shop" },
    { name: "About Us", href: "/#about" },
    { name: "Custom Design", to: "/custom-requests" },
  ];

  const renderNavLink = (link) => {
    const className =
      "text-sm text-[#51483B] hover:text-[#A47D42] transition-colors";

    if (link.to) {
      return (
        <Link
          key={link.name}
          to={link.to}
          onClick={() => {
            setMenuOpen(false);
            setAccountOpen(false);
          }}
          className={className}
        >
          {link.name}
        </Link>
      );
    }

    return (
      <a
        key={link.name}
        href={link.href}
        onClick={() => {
          setMenuOpen(false);
          setAccountOpen(false);
        }}
        className={className}
      >
        {link.name}
      </a>
    );
  };

  // LOGOUT
  const handleLogout = () => {
    logout();

    setAccountOpen(false);
    setMenuOpen(false);

    navigate("/", { replace: true });
  };

  // ACCOUNT ACTION
  const handleAccountClick = () => {
    if (!isAuthenticated) {
      navigate("/login");
      setMenuOpen(false);
      return;
    }

    setAccountOpen((previous) => !previous);
  };

  // OPEN MY ACCOUNT
  const handleMyAccount = () => {
    setAccountOpen(false);
    setMenuOpen(false);
    navigate("/account");
  };

  return (
    <header className="sticky top-0 z-50 border-b border-[#E9E1D3] bg-[#FAF8F3]/95 backdrop-blur-md">

      <div className="site-container px-5 lg:px-10">

        <div className="flex h-20 items-center justify-between">

          {/* LOGO */}
          <Link
            to="/"
            onClick={() => {
              setMenuOpen(false);
              setAccountOpen(false);
            }}
            className="flex flex-col"
          >
            <span className="font-serif text-2xl tracking-widest text-[#987541] md:text-3xl">
              JEWELCRAFT
            </span>

            <span className="text-center text-[9px] tracking-[0.3em] text-[#766A58]">
              YOUR JEWELLERY, YOUR DESIGN
            </span>
          </Link>

          {/* DESKTOP NAVIGATION */}
          <nav className="hidden items-center gap-8 lg:flex">
            {navLinks.map((link) => renderNavLink(link))}
          </nav>

          {/* ACTION ICONS */}
          <div className="flex items-center gap-4">

            {/* SEARCH */}
            <button
              type="button"
              aria-label="Search"
              className="hidden text-[#51483B] transition-colors hover:text-[#A47D42] sm:block"
            >
              <Search size={20} />
            </button>

            {/* WISHLIST */}
            <Link
              to="/wishlist"
              aria-label={`Wishlist, ${wishlistCount} items`}
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
              }}
              className="relative hidden text-[#51483B] transition-colors hover:text-red-500 sm:block"
            >
              <Heart size={20} />

              {wishlistCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-medium leading-none text-white">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* DESKTOP ACCOUNT */}
            <div className="relative hidden sm:block">

              {isAuthenticated ? (
                <>
                  <button
                    type="button"
                    aria-label="Account menu"
                    aria-expanded={accountOpen}
                    onClick={handleAccountClick}
                    className="flex items-center gap-1 text-[#51483B] transition-colors hover:text-[#A47D42]"
                  >
                    <UserRound size={20} />
                    <ChevronDown size={13} />
                  </button>

                  {accountOpen && (
                    <div className="absolute right-0 top-12 z-50 w-64 rounded-xl border border-[#E9E1D3] bg-white p-4 shadow-xl">

                      {/* CUSTOMER INFORMATION */}
                      <div className="mb-3 border-b border-[#EEE8DE] pb-4">
                        <p className="text-sm font-semibold text-[#40372C]">
                          {user?.name || "Customer"}
                        </p>

                        <p className="mt-1 break-all text-xs text-[#827665]">
                          {user?.email || ""}
                        </p>
                      </div>

                      <p className="mb-3 text-xs uppercase tracking-wider text-[#A78651]">
                        My Account
                      </p>

                      {/* MY ACCOUNT */}
                      <button
                        type="button"
                        onClick={handleMyAccount}
                        className="mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#51483B] transition-colors hover:bg-[#FAF8F3] hover:text-[#A78651]"
                      >
                        <UserRound size={17} />
                        Account Dashboard
                      </button>

                      {/* CUSTOM REQUESTS */}
                      <button
                        type="button"
                        onClick={() => {
                          setAccountOpen(false);
                          navigate("/custom-requests");
                        }}
                        className="mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-[#51483B] transition-colors hover:bg-[#FAF8F3] hover:text-[#A78651]"
                      >
                        <ShoppingBag size={17} />
                        Custom Jewellery Requests
                      </button>

                      {/* LOGOUT */}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut size={17} />
                        Logout
                      </button>

                    </div>
                  )}
                </>
              ) : (
                <Link
                  to="/login"
                  aria-label="Login"
                  onClick={() => {
                    setAccountOpen(false);
                    setMenuOpen(false);
                  }}
                  className="text-[#51483B] transition-colors hover:text-[#A47D42]"
                >
                  <UserRound size={20} />
                </Link>
              )}

            </div>

            {/* SHOPPING CART */}
            <Link
              to="/cart"
              aria-label={`Shopping cart, ${cartCount} items`}
              onClick={() => {
                setMenuOpen(false);
                setAccountOpen(false);
              }}
              className="relative text-[#51483B] transition-colors hover:text-[#A47D42]"
            >
              <ShoppingBag size={20} />

              {cartCount > 0 && (
                <span className="absolute -right-2 -top-2 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#A78651] px-1 text-[10px] font-medium leading-none text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            {/* MOBILE MENU BUTTON */}
            <button
              type="button"
              aria-label="Toggle menu"
              aria-expanded={menuOpen}
              onClick={() => {
                setMenuOpen(!menuOpen);
                setAccountOpen(false);
              }}
              className="text-[#51483B] lg:hidden"
            >
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>

          </div>
        </div>

        {/* MOBILE NAVIGATION */}
        {menuOpen && (
          <nav className="flex flex-col gap-5 border-t border-[#E9E1D3] py-5 lg:hidden">

            {navLinks.map((link) => renderNavLink(link))}

            {/* MOBILE WISHLIST */}
            <Link
              to="/wishlist"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 text-sm text-[#51483B] transition-colors hover:text-red-500"
            >
              <Heart size={17} />
              Wishlist ({wishlistCount})
            </Link>

            {/* MOBILE ACCOUNT */}
            {isAuthenticated ? (
              <div className="border-t border-[#E9E1D3] pt-4">

                <div className="mb-4 flex items-center gap-3">
                  <UserRound
                    size={20}
                    className="shrink-0 text-[#A78651]"
                  />

                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#40372C]">
                      {user?.name || "Customer"}
                    </p>

                    <p className="break-all text-xs text-[#827665]">
                      {user?.email || ""}
                    </p>
                  </div>
                </div>

                {/* MOBILE MY ACCOUNT */}
                <button
                  type="button"
                  onClick={handleMyAccount}
                  className="mb-4 flex items-center gap-2 text-sm text-[#51483B] transition-colors hover:text-[#A47D42]"
                >
                  <UserRound size={17} />
                  My Account
                </button>

                {/* MOBILE CUSTOM REQUESTS */}
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate("/custom-requests");
                  }}
                  className="mb-4 flex items-center gap-2 text-sm text-[#51483B] transition-colors hover:text-[#A47D42]"
                >
                  <ShoppingBag size={17} />
                  Custom Jewellery Requests
                </button>

                {/* MOBILE LOGOUT */}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-2 text-sm text-red-600 transition-colors hover:text-red-700"
                >
                  <LogOut size={17} />
                  Logout
                </button>

              </div>
            ) : (
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="flex items-center gap-2 text-sm text-[#51483B] transition-colors hover:text-[#A47D42]"
              >
                <UserRound size={17} />
                Login / Register
              </Link>
            )}

          </nav>
        )}

      </div>
    </header>
  );
}

export default Navbar;
