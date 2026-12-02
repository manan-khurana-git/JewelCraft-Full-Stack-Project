
import { useEffect } from "react";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";

// Customer pages
import Home from "./pages/Home.jsx";
import Shop from "./pages/Shop.jsx";
import ProductDetails from "./pages/ProductDetails.jsx";
import Cart from "./pages/Cart.jsx";
import Checkout from "./pages/Checkout.jsx";
import Wishlist from "./pages/Wishlist.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import MyAccount from "./pages/MyAccount.jsx";
import Orders from "./pages/Orders.jsx";
import OrderDetails from "./pages/OrderDetails.jsx";
import CustomRequests from "./pages/CustomRequests.jsx";

// Admin pages
import AdminLogin from "./pages/AdminLogin.jsx";
import AdminDashboard from "./pages/AdminDashboard.jsx";
import AdminProducts from "./pages/AdminProducts.jsx";
import AdminProductForm from "./pages/AdminProductForm.jsx";
import AdminOrders from "./pages/AdminOrders.jsx";
import AdminCustomers from "./pages/AdminCustomers.jsx";
import AdminCustomRequests from "./pages/admin/AdminCustomRequests.jsx";
import AdminRoute from "./components/AdminRoute.jsx";
import AdminSettings from "./pages/admin/AdminSettings.jsx";

// Context providers
import { CartProvider } from "./context/CartContext.jsx";
import { WishlistProvider } from "./context/WishlistContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";

// Scroll handling
function ScrollToHash() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (pathname === "/" && hash) {
      const sectionId = hash.substring(1);

      const timer = setTimeout(() => {
        const section = document.getElementById(sectionId);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);

      return () => clearTimeout(timer);
    }

    if (!hash) {
      window.scrollTo({
        top: 0,
        behavior: "instant",
      });
    }
  }, [pathname, hash]);

  return null;
}

// Application routes
function AppContent() {
  const location = useLocation();

  const isAdminRoute = location.pathname.startsWith("/admin");

  const isCustomRequestsPage =
    location.pathname === "/custom-requests";

  return (
    <div className="app-layout">
      <ScrollToHash />

      {!isAdminRoute && <Navbar />}

      {/* Main page wrapper */}
      <div
        className={
          isAdminRoute || isCustomRequestsPage
            ? "w-full min-w-0"
            : "app-main"
        }
      >
        <Routes>
          {/* ================= CUSTOMER ROUTES ================= */}

          <Route path="/" element={<Home />} />

          <Route path="/shop" element={<Shop />} />

          <Route
            path="/products/:id"
            element={<ProductDetails />}
          />

          <Route path="/cart" element={<Cart />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/wishlist" element={<Wishlist />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />

          <Route path="/account" element={<MyAccount />} />

          <Route path="/orders" element={<Orders />} />

          <Route
            path="/orders/:id"
            element={<OrderDetails />}
          />

          {/* ================= CUSTOMER CUSTOM REQUESTS ================= */}

          <Route
            path="/custom-requests"
            element={<CustomRequests />}
          />

          {/* ================= ADMIN LOGIN ================= */}

          <Route
            path="/admin/login"
            element={<AdminLogin />}
          />

          {/* ================= PROTECTED ADMIN ROUTES ================= */}

          <Route element={<AdminRoute />}>

            <Route
              path="/admin"
              element={<AdminDashboard />}
            />

            {/* PRODUCT MANAGEMENT */}
            <Route
              path="/admin/products"
              element={<AdminProducts />}
            />

            <Route
              path="/admin/products/new"
              element={<AdminProductForm />}
            />

            <Route
              path="/admin/products/:id/edit"
              element={<AdminProductForm />}
            />

            {/* ORDER MANAGEMENT */}
            <Route
              path="/admin/orders"
              element={<AdminOrders />}
            />

            {/* CUSTOMER MANAGEMENT */}
            <Route
              path="/admin/customers"
              element={<AdminCustomers />}
            />

            <Route
              path="/admin/settings"
              element={<AdminSettings />}
            />

            {/* CUSTOM JEWELLERY REQUEST MANAGEMENT */}
            <Route
              path="/admin/custom-requests"
              element={<AdminCustomRequests />}
            />

          </Route>
        </Routes>
      </div>

      {/* Customer footer */}
      {!isAdminRoute && <Footer />}
    </div>
  );
}

// Main App
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>
            <AppContent />
          </WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
