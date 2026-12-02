
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import {
    Package,
    ShoppingBag,
    ArrowRight,
    ArrowLeft,
    MapPin,
    CalendarDays,
    CreditCard,
    RefreshCw,
    LoaderCircle,
    ChevronDown,
    ChevronUp,
    CheckCircle,
    Clock,
    Truck,
    XCircle,
    Ban,
} from "lucide-react";

import api from "../services/api.js";

function Orders() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMessage, setErrorMessage] = useState("");
    const [expandedOrder, setExpandedOrder] = useState(null);
    const [cancellingOrderId, setCancellingOrderId] = useState(null);
    const [actionMessage, setActionMessage] = useState("");
    const [actionError, setActionError] = useState("");

    const formatPrice = (price) =>
        `₹${Number(price || 0).toLocaleString("en-IN")}`;

    const formatDate = (date) =>
        new Date(date).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

    const formatStatus = (status) =>
        String(status || "").replace(/_/g, " ");

    const getStatusClass = (status) => {
        switch (status) {
            case "PLACED":
                return "orders-status-placed";
            case "CONFIRMED":
                return "orders-status-confirmed";
            case "PROCESSING":
                return "orders-status-processing";
            case "SHIPPED":
                return "orders-status-shipped";
            case "DELIVERED":
                return "orders-status-delivered";
            case "CANCELLED":
                return "orders-status-cancelled";
            default:
                return "orders-status-default";
        }
    };

    const getStatusIcon = (status) => {
        switch (status) {
            case "DELIVERED":
                return <CheckCircle size={15} />;
            case "SHIPPED":
                return <Truck size={15} />;
            case "CANCELLED":
                return <XCircle size={15} />;
            default:
                return <Clock size={15} />;
        }
    };

    const canCancelOrder = (status) =>
        ["PLACED", "CONFIRMED"].includes(status);

    // Fetch customer's orders
    const fetchOrders = async () => {
        try {
            setLoading(true);
            setErrorMessage("");

            const response = await api.get("/orders");

            if (!response.data.success) {
                throw new Error("Unable to retrieve your orders.");
            }

            setOrders(response.data.orders || []);
        } catch (error) {
            console.error("Fetch Orders Error:", error);

            setErrorMessage(
                error.response?.data?.message ||
                error.message ||
                "Unable to load your orders. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    // Cancel an eligible order
    const handleCancelOrder = async (order) => {
        const confirmed = window.confirm(
            `Are you sure you want to cancel order ${order.orderNumber}?`
        );

        if (!confirmed) return;

        try {
            setCancellingOrderId(order._id);
            setActionMessage("");
            setActionError("");

            const response = await api.patch(
                `/orders/${order._id}/cancel`
            );

            if (!response.data.success) {
                throw new Error(
                    response.data.message || "Unable to cancel this order."
                );
            }

            const updatedOrder = response.data.order;

            setOrders((previousOrders) =>
                previousOrders.map((item) =>
                    item._id === order._id
                        ? { ...item, ...updatedOrder }
                        : item
                )
            );

            setActionMessage(
                `Order ${order.orderNumber} has been cancelled successfully.`
            );
        } catch (error) {
            console.error("Cancel Order Error:", error);

            setActionError(
                error.response?.data?.message ||
                error.message ||
                "Unable to cancel this order. Please try again."
            );
        } finally {
            setCancellingOrderId(null);
        }
    };

    // Loading state
    if (loading) {
        return (
            <main className="orders-page">
                <div className="orders-message">
                    <LoaderCircle
                        size={36}
                        className="animate-spin text-[#A78651]"
                    />
                    <p>Loading your orders...</p>
                </div>
            </main>
        );
    }

    // Error state
    if (errorMessage) {
        return (
            <main className="orders-page">
                <div className="orders-message">
                    <div className="orders-message-icon">
                        <Package size={34} />
                    </div>

                    <h1>Unable to Load Orders</h1>
                    <p>{errorMessage}</p>

                    <button
                        type="button"
                        onClick={fetchOrders}
                        className="orders-primary-button"
                    >
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            </main>
        );
    }

    // Empty orders
    if (orders.length === 0) {
        return (
            <main className="orders-page">
                <div className="orders-message">
                    <div className="orders-message-icon">
                        <ShoppingBag size={36} />
                    </div>

                    <p className="orders-eyebrow">Your Collection</p>
                    <h1>No Orders Yet</h1>

                    <p>
                        You haven't placed any orders yet.
                        Discover something beautiful and make it yours.
                    </p>

                    <Link to="/shop" className="orders-primary-button">
                        Explore Collection
                        <ArrowRight size={16} />
                    </Link>
                </div>
            </main>
        );
    }

    return (
        <main className="orders-page">
            <div className="orders-container">

                {/* Page Heading */}
                <header className="orders-heading">
                    <p className="orders-eyebrow">Your JewelCraft Account</p>
                    <h1>My Orders</h1>
                    <div className="orders-heading-line" />
                    <p>Keep track of your purchases and order details.</p>
                </header>

                {/* Cancellation feedback */}
                {actionMessage && (
                    <div className="orders-action-message orders-action-success">
                        <CheckCircle size={18} />
                        <span>{actionMessage}</span>
                    </div>
                )}

                {actionError && (
                    <div className="orders-action-message orders-action-error">
                        <XCircle size={18} />
                        <span>{actionError}</span>
                    </div>
                )}

                {/* Order Statistics */}
                <div className="orders-statistics">
                    <div className="orders-stat-card">
                        <div className="orders-stat-icon">
                            <Package size={21} />
                        </div>

                        <div>
                            <span>Total Orders</span>
                            <strong>{orders.length}</strong>
                        </div>
                    </div>

                    <div className="orders-stat-card">
                        <div className="orders-stat-icon">
                            <CreditCard size={21} />
                        </div>

                        <div>
                            <span>Total Purchases</span>
                            <strong>
                                {formatPrice(
                                    orders.reduce(
                                        (total, order) =>
                                            total + Number(order.totalAmount || 0),
                                        0
                                    )
                                )}
                            </strong>
                        </div>
                    </div>
                </div>

                {/* Orders List */}
                <div className="orders-list">
                    {orders.map((order) => {
                        const isExpanded = expandedOrder === order._id;
                        const isCancelling =
                            cancellingOrderId === order._id;

                        return (
                            <article className="orders-card" key={order._id}>

                                {/* Order Header */}
                                <div className="orders-card-header">
                                    <div className="orders-header-details">
                                        <div>
                                            <span>Order Number</span>
                                            <strong>{order.orderNumber}</strong>
                                        </div>

                                        <div>
                                            <span>Order Date</span>
                                            <strong className="orders-date">
                                                <CalendarDays size={14} />
                                                {formatDate(order.createdAt)}
                                            </strong>
                                        </div>
                                    </div>

                                    <span
                                        className={`orders-status ${getStatusClass(
                                            order.orderStatus
                                        )}`}
                                    >
                                        {getStatusIcon(order.orderStatus)}
                                        {formatStatus(order.orderStatus)}
                                    </span>
                                </div>

                                {/* Products */}
                                <div className="orders-products">
                                    {order.items?.map((item, index) => (
                                        <div
                                            className="orders-product"
                                            key={`${order._id}-${index}`}
                                        >
                                            <div className="orders-product-image">
                                                <img
                                                    src={
                                                        item.image ||
                                                        "https://placehold.co/200x200?text=JewelCraft"
                                                    }
                                                    alt={item.name}
                                                />
                                            </div>

                                            <div className="orders-product-info">
                                                <h3>{item.name}</h3>
                                                <p>Quantity: {item.quantity}</p>
                                                <p>
                                                    Price: {formatPrice(item.price)}
                                                </p>
                                            </div>

                                            <strong className="orders-product-total">
                                                {formatPrice(item.subtotal)}
                                            </strong>
                                        </div>
                                    ))}
                                </div>

                                {/* Order Footer */}
                                <div className="orders-card-footer">
                                    <div className="orders-payment-info">
                                        <span>Payment Method</span>
                                        <strong>
                                            {order.paymentMethod === "COD"
                                                ? "Cash on Delivery"
                                                : "Online Payment"}
                                        </strong>
                                    </div>

                                    <div className="orders-payment-info">
                                        <span>Payment Status</span>
                                        <strong>
                                            {formatStatus(order.paymentStatus)}
                                        </strong>
                                    </div>

                                    <div className="orders-total">
                                        <span>Order Total</span>
                                        <strong>
                                            {formatPrice(order.totalAmount)}
                                        </strong>
                                    </div>
                                </div>

                                {/* Order Actions */}
                                <div className="orders-action-buttons">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setExpandedOrder(
                                                isExpanded ? null : order._id
                                            )
                                        }
                                        className="orders-details-button"
                                    >
                                        {isExpanded
                                            ? "Hide Order Details"
                                            : "View Order Details"}

                                        {isExpanded ? (
                                            <ChevronUp size={17} />
                                        ) : (
                                            <ChevronDown size={17} />
                                        )}
                                    </button>

                                    <Link
                                        to={`/orders/${order._id}`}
                                        className="orders-details-button"
                                    >
                                        Open Full Order Page
                                        <ArrowRight size={17} />
                                    </Link>

                                    {canCancelOrder(order.orderStatus) && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                handleCancelOrder(order)
                                            }
                                            disabled={isCancelling}
                                            className="orders-cancel-button"
                                        >
                                            {isCancelling ? (
                                                <LoaderCircle
                                                    size={16}
                                                    className="animate-spin"
                                                />
                                            ) : (
                                                <Ban size={16} />
                                            )}

                                            {isCancelling
                                                ? "Cancelling..."
                                                : "Cancel Order"}
                                        </button>
                                    )}
                                </div>

                                {/* Expanded Details */}
                                {isExpanded && (
                                    <div className="orders-expanded-details">
                                        <div className="orders-detail-section">
                                            <div className="orders-detail-heading">
                                                <MapPin size={17} />
                                                <h3>Delivery Address</h3>
                                            </div>

                                            <div className="orders-address">
                                                <strong>
                                                    {order.shippingAddress?.fullName}
                                                </strong>

                                                <p>{order.shippingAddress?.phone}</p>
                                                <p>{order.shippingAddress?.addressLine1}</p>

                                                {order.shippingAddress?.addressLine2 && (
                                                    <p>
                                                        {order.shippingAddress.addressLine2}
                                                    </p>
                                                )}

                                                <p>
                                                    {[
                                                        order.shippingAddress?.city,
                                                        order.shippingAddress?.state,
                                                        order.shippingAddress?.postalCode,
                                                    ]
                                                        .filter(Boolean)
                                                        .join(", ")}
                                                </p>

                                                <p>{order.shippingAddress?.country}</p>
                                            </div>
                                        </div>

                                        <div className="orders-detail-section">
                                            <div className="orders-detail-heading">
                                                <Package size={17} />
                                                <h3>Price Breakdown</h3>
                                            </div>

                                            <div className="orders-price-row">
                                                <span>Subtotal</span>
                                                <strong>
                                                    {formatPrice(order.subtotal)}
                                                </strong>
                                            </div>

                                            <div className="orders-price-row">
                                                <span>Shipping</span>
                                                <strong>
                                                    {formatPrice(order.shippingFee)}
                                                </strong>
                                            </div>

                                            <div className="orders-price-row">
                                                <span>Tax</span>
                                                <strong>
                                                    {formatPrice(order.tax)}
                                                </strong>
                                            </div>

                                            <div className="orders-price-row orders-final-total">
                                                <span>Total</span>
                                                <strong>
                                                    {formatPrice(order.totalAmount)}
                                                </strong>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>

                {/* Continue Shopping */}
                <div className="orders-bottom-link">
                    <Link to="/shop">
                        <ArrowLeft size={16} />
                        Continue Shopping
                    </Link>
                </div>
            </div>
        </main>
    );
}

export default Orders;
