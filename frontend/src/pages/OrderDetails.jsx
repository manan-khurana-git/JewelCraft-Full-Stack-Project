
import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  MapPin,
  CalendarDays,
  CreditCard,
  ShieldCheck,
  CheckCircle,
  Clock,
  Truck,
  XCircle,
  LoaderCircle,
  RefreshCw,
  Ban,
} from "lucide-react";

import api from "../services/api.js";

function OrderDetails() {
  const { id } = useParams();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [cancelling, setCancelling] = useState(false);

  const formatPrice = (price) =>
    `₹${Number(price || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

  const formatDateTime = (date) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatStatus = (status) =>
    String(status || "").replace(/_/g, " ");

  const canCancelOrder = (status) =>
    ["PLACED", "CONFIRMED"].includes(status);

  const fetchOrder = useCallback(async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const response = await api.get(`/orders/${id}`);

      if (!response.data.success || !response.data.order) {
        throw new Error("Unable to retrieve this order.");
      }

      setOrder(response.data.order);
    } catch (error) {
      console.error("Fetch Order Details Error:", error);

      setErrorMessage(
        error.response?.data?.message ||
          error.message ||
          "Unable to load order details. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Cancel the current order
  const handleCancelOrder = async () => {
    if (!order || !canCancelOrder(order.orderStatus)) return;

    const confirmed = window.confirm(
      `Are you sure you want to cancel order ${order.orderNumber}?`
    );

    if (!confirmed) return;

    try {
      setCancelling(true);
      setActionMessage("");
      setActionError("");

      const response = await api.patch(`/orders/${id}/cancel`);

      if (!response.data.success || !response.data.order) {
        throw new Error(
          response.data.message || "Unable to cancel this order."
        );
      }

      setOrder(response.data.order);

      setActionMessage(
        "Your order has been cancelled successfully. Product stock has been restored."
      );
    } catch (error) {
      console.error("Cancel Order Error:", error);

      setActionError(
        error.response?.data?.message ||
          error.message ||
          "Unable to cancel this order. Please try again."
      );
    } finally {
      setCancelling(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "DELIVERED":
        return <CheckCircle size={18} />;
      case "SHIPPED":
        return <Truck size={18} />;
      case "CANCELLED":
        return <XCircle size={18} />;
      case "CONFIRMED":
      case "PROCESSING":
        return <Package size={18} />;
      default:
        return <Clock size={18} />;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "DELIVERED":
        return "order-details-status-delivered";
      case "CANCELLED":
        return "order-details-status-cancelled";
      case "SHIPPED":
        return "order-details-status-shipped";
      default:
        return "order-details-status-pending";
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="order-details-page">
        <div className="order-details-message">
          <LoaderCircle
            size={38}
            className="animate-spin text-[#A78651]"
          />
          <p>Loading your order details...</p>
        </div>
      </main>
    );
  }

  // Error state
  if (errorMessage || !order) {
    return (
      <main className="order-details-page">
        <div className="order-details-message">
          <div className="order-details-message-icon">
            <Package size={34} />
          </div>

          <h1>Order Not Available</h1>

          <p>{errorMessage || "We couldn't find this order."}</p>

          <button
            type="button"
            onClick={fetchOrder}
            className="order-details-primary-button"
          >
            <RefreshCw size={16} />
            Try Again
          </button>

          <Link
            to="/orders"
            className="order-details-back-link"
          >
            <ArrowLeft size={15} />
            Back to My Orders
          </Link>
        </div>
      </main>
    );
  }

  const address = order.shippingAddress || {};

  return (
    <main className="order-details-page">
      <div className="order-details-container">

        {/* Back Link */}
        <Link
          to="/orders"
          className="order-details-back-link"
        >
          <ArrowLeft size={16} />
          Back to My Orders
        </Link>

        {/* Page Heading */}
        <header className="order-details-heading">
          <p className="order-details-eyebrow">
            Your JewelCraft Purchase
          </p>

          <h1>Order Details</h1>

          <div className="order-details-heading-line" />

          <p>
            Review your order information and purchase details.
          </p>
        </header>

        {/* Cancellation feedback */}
        {actionMessage && (
          <div className="order-action-message order-action-success">
            <CheckCircle size={18} />
            <span>{actionMessage}</span>
          </div>
        )}

        {actionError && (
          <div className="order-action-message order-action-error">
            <XCircle size={18} />
            <span>{actionError}</span>
          </div>
        )}

        {/* Order Overview */}
        <section className="order-details-overview">

          <div>
            <span>Order Number</span>
            <strong>{order.orderNumber}</strong>
          </div>

          <div>
            <span>
              <CalendarDays size={14} />
              Order Date
            </span>
            <strong>{formatDateTime(order.createdAt)}</strong>
          </div>

          <div>
            <span>Order Status</span>
            <strong
              className={`order-details-status ${getStatusClass(
                order.orderStatus
              )}`}
            >
              {getStatusIcon(order.orderStatus)}
              {formatStatus(order.orderStatus)}
            </strong>
          </div>

        </section>

        {/* Cancel Order */}
        {canCancelOrder(order.orderStatus) && (
          <div className="order-details-cancel-wrapper">
            <div>
              <strong>Need to cancel this order?</strong>
              <p>
                You can cancel before your order moves to processing.
              </p>
            </div>

            <button
              type="button"
              onClick={handleCancelOrder}
              disabled={cancelling}
              className="order-details-cancel-button"
            >
              {cancelling ? (
                <LoaderCircle
                  size={17}
                  className="animate-spin"
                />
              ) : (
                <Ban size={17} />
              )}

              {cancelling ? "Cancelling..." : "Cancel Order"}
            </button>
          </div>
        )}

        <div className="order-details-layout">

          {/* Left Column */}
          <div className="order-details-main">

            {/* Products */}
            <section className="order-details-panel">

              <div className="order-details-section-heading">
                <div className="order-details-section-icon">
                  <Package size={21} />
                </div>

                <div>
                  <p>Your Purchase</p>
                  <h2>Items Ordered</h2>
                </div>
              </div>

              <div className="order-details-products">

                {order.items?.map((item, index) => (
                  <div
                    className="order-details-product"
                    key={`${order._id}-${index}`}
                  >

                    <div className="order-details-product-image">
                      <img
                        src={
                          item.image ||
                          "https://placehold.co/300x300?text=JewelCraft"
                        }
                        alt={item.name}
                      />
                    </div>

                    <div className="order-details-product-info">
                      <h3>{item.name}</h3>
                      <p>Quantity: {item.quantity}</p>
                      <p>Unit Price: {formatPrice(item.price)}</p>
                    </div>

                    <strong className="order-details-item-total">
                      {formatPrice(item.subtotal)}
                    </strong>

                  </div>
                ))}

              </div>
            </section>

            {/* Shipping Address */}
            <section className="order-details-panel">

              <div className="order-details-section-heading">
                <div className="order-details-section-icon">
                  <MapPin size={21} />
                </div>

                <div>
                  <p>Delivery Information</p>
                  <h2>Shipping Address</h2>
                </div>
              </div>

              <div className="order-details-address">
                <strong>{address.fullName}</strong>
                <p>{address.phone}</p>
                <p>{address.addressLine1}</p>

                {address.addressLine2 && (
                  <p>{address.addressLine2}</p>
                )}

                <p>
                  {[
                    address.city,
                    address.state,
                    address.postalCode,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </p>

                <p>{address.country}</p>
              </div>
            </section>

            {/* Payment Information */}
            <section className="order-details-panel">

              <div className="order-details-section-heading">
                <div className="order-details-section-icon">
                  <CreditCard size={21} />
                </div>

                <div>
                  <p>Payment Information</p>
                  <h2>Payment Details</h2>
                </div>
              </div>

              <div className="order-details-payment-grid">

                <div>
                  <span>Payment Method</span>
                  <strong>
                    {order.paymentMethod === "COD"
                      ? "Cash on Delivery"
                      : "Online Payment"}
                  </strong>
                </div>

                <div>
                  <span>Payment Status</span>
                  <strong>
                    {formatStatus(order.paymentStatus)}
                  </strong>
                </div>

                <div>
                  <span>Order Currency</span>
                  <strong>{order.currency || "INR"}</strong>
                </div>

              </div>
            </section>

          </div>

          {/* Right Column */}
          <aside className="order-details-sidebar">

            <div className="order-details-summary">

              <p className="order-details-eyebrow">
                Your Purchase
              </p>

              <h2>Order Summary</h2>

              <div className="order-details-summary-line" />

              <div className="order-details-summary-row">
                <span>Items ({order.items?.length || 0})</span>
                <strong>{formatPrice(order.subtotal)}</strong>
              </div>

              <div className="order-details-summary-row">
                <span>Shipping</span>
                <strong>
                  {Number(order.shippingFee) === 0
                    ? "Free"
                    : formatPrice(order.shippingFee)}
                </strong>
              </div>

              <div className="order-details-summary-row">
                <span>Tax</span>
                <strong>{formatPrice(order.tax)}</strong>
              </div>

              <div className="order-details-summary-total">
                <span>Total Amount</span>
                <strong>{formatPrice(order.totalAmount)}</strong>
              </div>

              <div className="order-details-security">
                <ShieldCheck size={18} />
                <span>Secure Shopping Experience</span>
              </div>

              <p className="order-details-tagline">
                Your Jewellery, Your Design.
              </p>

            </div>

          </aside>

        </div>

        {/* Continue Shopping */}
        <div className="order-details-bottom">
          <Link to="/shop">
            Continue Shopping
            <ArrowLeft size={15} />
          </Link>
        </div>

      </div>
    </main>
  );
}

export default OrderDetails;
