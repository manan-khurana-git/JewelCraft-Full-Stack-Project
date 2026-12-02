
import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  MapPin,
  Package,
  CreditCard,
  CheckCircle,
  LoaderCircle,
} from "lucide-react";

import api from "../services/api.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

function Checkout() {
  const { user, isAuthenticated } = useAuth();
  const { cartItems, cartCount, cartSubtotal, clearCart } = useCart();

  const [shippingAddress, setShippingAddress] = useState({
    fullName: user?.name || "",
    phone: "",
    addressLine1: "",
    addressLine2: "",
    city: "",
    state: "",
    postalCode: "",
    country: "India",
  });

  const [paymentMethod, setPaymentMethod] = useState("COD");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [placedOrder, setPlacedOrder] = useState(null);

  const errorRef = useRef(null);

  useEffect(() => {
    if (errorMessage && errorRef.current) {
      errorRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
    }
  }, [errorMessage]);

  const formatPrice = (price) =>
    `₹${Number(price).toLocaleString("en-IN")}`;

  const handleAddressChange = (event) => {
    const { name, value } = event.target;

    setShippingAddress((previous) => ({
      ...previous,
      [name]: value,
    }));

    if (errorMessage) setErrorMessage("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMessage("");

    if (!isAuthenticated) {
      setErrorMessage("Please log in before placing your order.");
      return;
    }

    if (cartItems.length === 0) {
      setErrorMessage("Your shopping bag is empty.");
      return;
    }

    const requiredFields = [
      ["fullName", "Please enter your full name."],
      ["phone", "Please enter your mobile number."],
      ["addressLine1", "Please enter your address."],
      ["city", "Please enter your city."],
      ["state", "Please enter your state."],
      ["postalCode", "Please enter your PIN code."],
      ["country", "Please enter your country."],
    ];

    for (const [field, message] of requiredFields) {
      if (!shippingAddress[field].trim()) {
        setErrorMessage(message);
        return;
      }
    }

    if (shippingAddress.fullName.trim().length < 2) {
      setErrorMessage("Full name must contain at least 2 characters.");
      return;
    }

    if (!/^[0-9]{10}$/.test(shippingAddress.phone.trim())) {
      setErrorMessage("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^[0-9]{6}$/.test(shippingAddress.postalCode.trim())) {
      setErrorMessage("Please enter a valid 6-digit Indian PIN code.");
      return;
    }

    try {
      setIsSubmitting(true);

      const orderData = {
        items: cartItems.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        shippingAddress: {
          fullName: shippingAddress.fullName.trim(),
          phone: shippingAddress.phone.trim(),
          addressLine1: shippingAddress.addressLine1.trim(),
          addressLine2: shippingAddress.addressLine2.trim(),
          city: shippingAddress.city.trim(),
          state: shippingAddress.state.trim(),
          postalCode: shippingAddress.postalCode.trim(),
          country: shippingAddress.country.trim(),
        },
        paymentMethod,
      };

      const response = await api.post("/orders", orderData);

      if (!response.data.success || !response.data.order) {
        throw new Error("Unable to confirm your order. Please try again.");
      }

      setPlacedOrder(response.data.order);
      clearCart();
    } catch (error) {
      console.error("Checkout Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Something went wrong while placing your order."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Login required
  if (!isAuthenticated) {
    return (
      <main className="checkout-message-page">
        <div className="checkout-message-card">
          <div className="checkout-message-icon">
            <ShieldCheck size={34} />
          </div>
          <p className="checkout-eyebrow">Customer Account</p>
          <h1>Login Required</h1>
          <p>
            Please log in to your JewelCraft account before proceeding
            with checkout.
          </p>
          <Link to="/login" className="checkout-primary-button">
            Login to Continue <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  // Order success
  if (placedOrder) {
    return (
      <main className="checkout-message-page">
        <div className="checkout-success-card">
          <div className="checkout-success-icon">
            <CheckCircle size={42} />
          </div>

          <p className="checkout-eyebrow">JewelCraft</p>
          <h1>Thank You for Your Order!</h1>

          <p className="checkout-success-description">
            Your order has been successfully placed. We appreciate
            your trust in JewelCraft.
          </p>

          <div className="checkout-success-details">
            <div>
              <span>Order Number</span>
              <strong>{placedOrder.orderNumber}</strong>
            </div>
            <div>
              <span>Total Amount</span>
              <strong className="checkout-gold-text">
                {formatPrice(placedOrder.totalAmount)}
              </strong>
            </div>
            <div>
              <span>Payment Method</span>
              <strong>Cash on Delivery</strong>
            </div>
            <div>
              <span>Order Status</span>
              <strong className="checkout-status">
                {placedOrder.orderStatus}
              </strong>
            </div>
          </div>

          <p className="checkout-success-description">
            Your order details are saved in your account.
          </p>

          <div className="checkout-success-actions">
            <Link to="/shop" className="checkout-primary-button">
              Continue Shopping <ArrowRight size={15} />
            </Link>
            <Link to="/account" className="checkout-secondary-button">
              My Account
            </Link>
          </div>
        </div>
      </main>
    );
  }

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <main className="checkout-message-page">
        <div className="checkout-message-card">
          <div className="checkout-message-icon">
            <Package size={34} />
          </div>
          <p className="checkout-eyebrow">Your Collection</p>
          <h1>Your Bag is Empty</h1>
          <p>
            Add something beautiful to your collection before
            proceeding to checkout.
          </p>
          <Link to="/shop" className="checkout-primary-button">
            Explore Collection <ArrowRight size={16} />
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="checkout-page">
      <div className="checkout-container">
        <header className="checkout-heading">
          <p className="checkout-eyebrow">Almost Yours</p>
          <h1>Checkout</h1>
          <div className="checkout-heading-line" />
          <p>Complete your details to place your order.</p>
        </header>

        <form
          onSubmit={handleSubmit}
          className="checkout-layout"
          noValidate
        >
          {/* Left column */}
          <div className="checkout-form-column">
            {errorMessage && (
              <div
                ref={errorRef}
                className="checkout-error"
                role="alert"
                aria-live="assertive"
              >
                {errorMessage}
              </div>
            )}

            {/* Shipping address */}
            <section className="checkout-panel">
              <div className="checkout-section-heading">
                <div className="checkout-section-icon">
                  <MapPin size={21} />
                </div>
                <div>
                  <p>Delivery Details</p>
                  <h2>Shipping Address</h2>
                </div>
              </div>

              <div className="checkout-fields">
                <div className="checkout-field checkout-field-full">
                  <label htmlFor="fullName">Full Name *</label>
                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    value={shippingAddress.fullName}
                    onChange={handleAddressChange}
                    placeholder="Enter your full name"
                    minLength={2}
                    maxLength={60}
                    autoComplete="name"
                  />
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="phone">Mobile Number *</label>
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    value={shippingAddress.phone}
                    onChange={handleAddressChange}
                    placeholder="10-digit mobile number"
                    maxLength={10}
                    inputMode="numeric"
                    autoComplete="tel"
                  />
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="addressLine1">Address Line 1 *</label>
                  <input
                    id="addressLine1"
                    name="addressLine1"
                    type="text"
                    value={shippingAddress.addressLine1}
                    onChange={handleAddressChange}
                    placeholder="House number, street, area"
                    maxLength={150}
                    autoComplete="address-line1"
                  />
                </div>

                <div className="checkout-field checkout-field-full">
                  <label htmlFor="addressLine2">
                    Address Line 2 (Optional)
                  </label>
                  <input
                    id="addressLine2"
                    name="addressLine2"
                    type="text"
                    value={shippingAddress.addressLine2}
                    onChange={handleAddressChange}
                    placeholder="Landmark, apartment, floor"
                    maxLength={150}
                    autoComplete="address-line2"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="city">City *</label>
                  <input
                    id="city"
                    name="city"
                    type="text"
                    value={shippingAddress.city}
                    onChange={handleAddressChange}
                    placeholder="City"
                    maxLength={60}
                    autoComplete="address-level2"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="state">State *</label>
                  <input
                    id="state"
                    name="state"
                    type="text"
                    value={shippingAddress.state}
                    onChange={handleAddressChange}
                    placeholder="State"
                    maxLength={60}
                    autoComplete="address-level1"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="postalCode">PIN Code *</label>
                  <input
                    id="postalCode"
                    name="postalCode"
                    type="text"
                    value={shippingAddress.postalCode}
                    onChange={handleAddressChange}
                    placeholder="6-digit PIN code"
                    maxLength={6}
                    inputMode="numeric"
                    autoComplete="postal-code"
                  />
                </div>

                <div className="checkout-field">
                  <label htmlFor="country">Country *</label>
                  <input
                    id="country"
                    name="country"
                    type="text"
                    value={shippingAddress.country}
                    onChange={handleAddressChange}
                    maxLength={60}
                    autoComplete="country-name"
                  />
                </div>
              </div>
            </section>

            {/* Payment method */}
            <section className="checkout-panel">
              <div className="checkout-section-heading">
                <div className="checkout-section-icon">
                  <CreditCard size={21} />
                </div>
                <div>
                  <p>Payment</p>
                  <h2>Payment Method</h2>
                </div>
              </div>

              <label className="checkout-payment-option">
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === "COD"}
                  onChange={(event) => setPaymentMethod(event.target.value)}
                />
                <span className="checkout-radio-content">
                  <strong>Cash on Delivery (COD)</strong>
                  <span>
                    Pay for your jewellery when your order is delivered.
                  </span>
                </span>
              </label>

              <p className="checkout-payment-note">
                Currently, Cash on Delivery is the available payment option.
              </p>
            </section>

            <button
              type="submit"
              disabled={isSubmitting}
              className="checkout-primary-button checkout-place-order"
            >
              {isSubmitting ? (
                <>
                  <LoaderCircle size={17} className="animate-spin" />
                  Placing Your Order...
                </>
              ) : (
                <>
                  Place Order <ArrowRight size={16} />
                </>
              )}
            </button>

            <Link to="/cart" className="checkout-back-link">
              <ArrowLeft size={15} />
              Return to Shopping Bag
            </Link>
          </div>

          {/* Right column: order summary */}
          <aside className="checkout-summary">
            <p className="checkout-eyebrow">Your Purchase</p>
            <h2>Order Summary</h2>
            <div className="checkout-summary-line" />

            <div className="checkout-summary-products">
              {cartItems.map((item) => (
                <div className="checkout-summary-product" key={item.id}>
                  <div className="checkout-summary-image">
                    <img
                      src={
                        item.images?.[0]?.url ||
                        item.image ||
                        "https://placehold.co/200x200?text=JewelCraft"
                      }
                      alt={item.name}
                    />
                  </div>

                  <div className="checkout-summary-product-info">
                    <p>{item.name}</p>
                    <span>Quantity: {item.quantity}</span>
                    <span>{formatPrice(item.price)} each</span>
                  </div>

                  <strong>
                    {formatPrice(Number(item.price) * item.quantity)}
                  </strong>
                </div>
              ))}
            </div>

            <div className="checkout-summary-breakdown">
              <div>
                <span>Subtotal ({cartCount} pieces)</span>
                <strong>{formatPrice(cartSubtotal)}</strong>
              </div>
              <div>
                <span>Shipping</span>
                <strong className="checkout-free">Free</strong>
              </div>
              <div>
                <span>Tax</span>
                <strong>Included</strong>
              </div>
            </div>

            <div className="checkout-total">
              <span>Total Amount</span>
              <strong>{formatPrice(cartSubtotal)}</strong>
            </div>

            <div className="checkout-security">
              <ShieldCheck size={18} />
              <span>Secure Shopping Experience</span>
            </div>

            <p className="checkout-tagline">
              Your Jewellery, Your Design.
            </p>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default Checkout;
