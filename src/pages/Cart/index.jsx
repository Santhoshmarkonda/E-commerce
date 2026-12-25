import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useCart } from "../../context/CartContext";
import { useAuth } from "../../context/AuthContext";
import { createOrderAPI, formatPrice } from "../../services/api";
import { TrashIcon, CheckIcon } from "../../components/Header/icons";

import "./index.css";

const Cart = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const {
    cartItems,
    cartCount,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    subtotal,
  } = useCart();

  const [showCheckout, setShowCheckout] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [orderPlaced, setOrderPlaced] = useState(null);

  const [shipping, setShipping] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    street: user?.address?.street || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    postalCode: user?.address?.postalCode || "",
    country: user?.address?.country || "India",
  });
  const [paymentMethod, setPaymentMethod] = useState("COD");

  const handleShippingChange = (e) => {
    setShipping((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const openCheckout = () => {
    if (!user) {
      navigate("/login", { state: { from: "/cart" } });
      return;
    }
    setShipping((prev) => ({
      fullName: prev.fullName || user.name || "",
      phone: prev.phone || user.phone || "",
      street: prev.street || user.address?.street || "",
      city: prev.city || user.address?.city || "",
      state: prev.state || user.address?.state || "",
      postalCode: prev.postalCode || user.address?.postalCode || "",
      country: prev.country || user.address?.country || "India",
    }));
    setShowCheckout(true);
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const payload = {
        items: cartItems.map((item) => ({
          productId: item._id,
          size: item.size || "M",
          quantity: item.quantity,
        })),
        shippingAddress: shipping,
        paymentMethod,
      };
      const data = await createOrderAPI(payload);
      setOrderPlaced(data.order);
      await clearCart(false);
      setShowCheckout(false);
    } catch (err) {
      setError(err.message || "Unable to place order");
    } finally {
      setSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <div className="container pl-cart-page">
        <div className="pl-order-success fade-up">
          <div className="pl-success-mark">
            <CheckIcon />
          </div>
          <span className="eyebrow">Order Confirmed</span>
          <h1>Thank you for dressing with STYLIN.</h1>
          <p>
            Your order <strong>{orderPlaced.orderNumber}</strong> has been placed
            and is being prepared for dispatch.
          </p>
          <div className="pl-success-meta">
            <div>
              <span>Total</span>
              <strong>{formatPrice(orderPlaced.total)}</strong>
            </div>
            <div>
              <span>Payment</span>
              <strong>{orderPlaced.paymentMethod}</strong>
            </div>
            <div>
              <span>Status</span>
              <strong>{orderPlaced.status}</strong>
            </div>
          </div>
          <div className="pl-success-actions">
            <Link to="/profile" className="btn btn-primary">
              View Order History
            </Link>
            <Link to="/products" className="btn btn-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container pl-cart-page">
      <div className="page-intro">
        <span className="eyebrow">Shopping Bag</span>
        <h1>Your Bag</h1>
        <p>Review your selected pieces, adjust sizes or quantities, and proceed to checkout.</p>
      </div>

      {cartItems.length === 0 ? (
        <div className="pl-cart-empty">
          <span className="eyebrow">Empty Bag</span>
          <h2>Your shopping bag is currently empty.</h2>
          <p>Discover curated menswear essentials built for everyday elegance.</p>
          <Link to="/products" className="btn btn-primary">
            Explore Collections
          </Link>
        </div>
      ) : (
        <div className="pl-cart-layout">
          {/* Items */}
          <div className="pl-cart-items-wrap">
            <div className="pl-cart-list-head">
              <span>
                {cartCount} {cartCount === 1 ? "item" : "items"} in your bag
              </span>
              <button
                type="button"
                className="pl-clear-cart"
                onClick={() => clearCart(true)}
              >
                Clear Bag
              </button>
            </div>

            <div className="pl-cart-list">
              {cartItems.map((item) => (
                <article
                  key={`${item._id}-${item.size || "M"}`}
                  className="pl-cart-item"
                >
                  <Link to={`/products/${item._id}`} className="pl-cart-thumb">
                    <img src={item.thumbnail} alt={item.title} />
                  </Link>

                  <div className="pl-cart-details">
                    <div className="pl-cart-top">
                      <div>
                        <span className="pl-cart-brand">
                          {item.brand || "STYLIN"} · {item.category}
                        </span>
                        <Link to={`/products/${item._id}`} className="pl-cart-title">
                          {item.title}
                        </Link>
                        <div className="pl-cart-attrs">
                          <span>Size: <strong>{item.size || "M"}</strong></span>
                          <span>Unit: <strong>{formatPrice(item.price)}</strong></span>
                        </div>
                      </div>
                      <strong className="pl-cart-line-total">
                        {formatPrice(Number(item.price) * Number(item.quantity))}
                      </strong>
                    </div>

                    <div className="pl-cart-controls">
                      <div className="qty-stepper">
                        <button
                          type="button"
                          onClick={() => decreaseQuantity(item._id, item.size)}
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => increaseQuantity(item._id, item.size)}
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                      </div>

                      <button
                        type="button"
                        className="pl-remove-btn"
                        onClick={() => removeFromCart(item._id, item.size)}
                      >
                        <TrashIcon />
                        <span>Remove</span>
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            {showCheckout && (
              <form className="pl-checkout-form" onSubmit={handlePlaceOrder}>
                <div className="pl-checkout-head">
                  <span className="eyebrow">Step 2</span>
                  <h2>Delivery &amp; Payment</h2>
                </div>

                {error && <div className="pl-alert">{error}</div>}

                <div className="pl-checkout-grid">
                  <label>
                    <span>Full Name *</span>
                    <input
                      name="fullName"
                      required
                      value={shipping.fullName}
                      onChange={handleShippingChange}
                    />
                  </label>
                  <label>
                    <span>Phone *</span>
                    <input
                      name="phone"
                      required
                      value={shipping.phone}
                      onChange={handleShippingChange}
                      placeholder="+91 98765 43210"
                    />
                  </label>
                  <label className="pl-span-2">
                    <span>Street Address *</span>
                    <input
                      name="street"
                      required
                      value={shipping.street}
                      onChange={handleShippingChange}
                      placeholder="Apartment, street, landmark"
                    />
                  </label>
                  <label>
                    <span>City *</span>
                    <input
                      name="city"
                      required
                      value={shipping.city}
                      onChange={handleShippingChange}
                    />
                  </label>
                  <label>
                    <span>State *</span>
                    <input
                      name="state"
                      required
                      value={shipping.state}
                      onChange={handleShippingChange}
                    />
                  </label>
                  <label>
                    <span>Postal Code *</span>
                    <input
                      name="postalCode"
                      required
                      value={shipping.postalCode}
                      onChange={handleShippingChange}
                    />
                  </label>
                  <label>
                    <span>Country *</span>
                    <input
                      name="country"
                      required
                      value={shipping.country}
                      onChange={handleShippingChange}
                    />
                  </label>
                </div>

                <div className="pl-payment-options">
                  <span className="pl-option-title">Payment Method</span>
                  <div className="pl-payment-row">
                    {["COD", "UPI", "CARD"].map((method) => (
                      <button
                        key={method}
                        type="button"
                        className={`pl-pay-btn ${paymentMethod === method ? "is-selected" : ""}`}
                        onClick={() => setPaymentMethod(method)}
                      >
                        {method === "COD"
                          ? "Cash on Delivery"
                          : method === "UPI"
                            ? "UPI"
                            : "Card"}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pl-checkout-submit-row">
                  <button
                    type="button"
                    className="btn btn-ghost"
                    onClick={() => setShowCheckout(false)}
                  >
                    Back
                  </button>
                  <button type="submit" className="btn btn-forest" disabled={submitting}>
                    {submitting
                      ? "Placing Order..."
                      : `Place Order · ${formatPrice(subtotal)}`}
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Summary Sidebar */}
          <aside className="pl-cart-summary">
            <h2>Order Summary</h2>

            <div className="pl-sum-row">
              <span>Items ({cartCount})</span>
              <span>{formatPrice(subtotal)}</span>
            </div>
            <div className="pl-sum-row">
              <span>Shipping</span>
              <span>Complimentary</span>
            </div>
            <div className="pl-sum-divider" />
            <div className="pl-sum-total">
              <span>Order Total</span>
              <span>{formatPrice(subtotal)}</span>
            </div>

            {!showCheckout && (
              <button
                type="button"
                className="btn btn-primary pl-sum-cta"
                onClick={openCheckout}
              >
                Proceed to Checkout
              </button>
            )}

            <Link to="/products" className="pl-sum-continue">
              Continue Shopping
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
};

export default Cart;
