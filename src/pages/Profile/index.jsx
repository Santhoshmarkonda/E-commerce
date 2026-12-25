import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Loader from "../../components/Loader";
import { useAuth } from "../../context/AuthContext";
import { fetchMyOrders, formatPrice } from "../../services/api";
import { isStaffOrAdmin, normalizeRole } from "../../utils/roles";
import "./index.css";

const Profile = () => {
  const { user, updateProfile, logout } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    street: user?.address?.street || "",
    city: user?.address?.city || "",
    state: user?.address?.state || "",
    postalCode: user?.address?.postalCode || "",
    country: user?.address?.country || "India",
  });
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let active = true;
    const loadOrders = async () => {
      try {
        const data = await fetchMyOrders();
        if (active) setOrders(data.orders || []);
      } catch (err) {
        if (active) setErrorMsg(err.message || "Could not load orders");
      } finally {
        if (active) setOrdersLoading(false);
      }
    };
    loadOrders();
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone,
        address: {
          street: form.street,
          city: form.city,
          state: form.state,
          postalCode: form.postalCode,
          country: form.country,
        },
      });
      setStatusMsg("Account details updated.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to update account");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const role = normalizeRole(user?.role);

  return (
    <div className="container pl-profile-page">
      <div className="page-intro pl-profile-intro">
        <div>
          <span className="eyebrow">Client Account</span>
          <h1>{user?.name || "My Profile"}</h1>
          <p>{user?.email}</p>
        </div>

        <div className="pl-profile-intro-actions">
          <span
            className={`role-badge ${
              role === "STAFF"
                ? "role-badge-staff"
                : role === "CUSTOMER"
                  ? "role-badge-customer"
                  : ""
            }`}
          >
            {role}
          </span>
          {isStaffOrAdmin(role) && (
            <Link to="/admin" className="btn btn-forest">
              Open Dashboard
            </Link>
          )}
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Sign Out
          </button>
        </div>
      </div>

      <div className="pl-profile-grid">
        {/* Account Details */}
        <section className="pl-profile-card">
          <div className="pl-card-head">
            <span className="eyebrow">Account Information</span>
            <h2>Personal Details</h2>
          </div>

          {statusMsg && <div className="pl-alert pl-alert-success">{statusMsg}</div>}
          {errorMsg && <div className="pl-alert">{errorMsg}</div>}

          <form className="pl-profile-form" onSubmit={handleSave}>
            <label>
              <span>Full Name</span>
              <input
                value={form.name}
                required
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </label>

            <label>
              <span>Email (read-only)</span>
              <input value={user?.email || ""} disabled />
            </label>

            <label>
              <span>Phone Number</span>
              <input
                value={form.phone}
                placeholder="+91 98765 43210"
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </label>

            <label>
              <span>Street Address</span>
              <input
                value={form.street}
                onChange={(e) => setForm({ ...form, street: e.target.value })}
              />
            </label>

            <div className="pl-two-col">
              <label>
                <span>City</span>
                <input
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </label>
              <label>
                <span>State</span>
                <input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                />
              </label>
            </div>

            <div className="pl-two-col">
              <label>
                <span>Postal Code</span>
                <input
                  value={form.postalCode}
                  onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                />
              </label>
              <label>
                <span>Country</span>
                <input
                  value={form.country}
                  onChange={(e) => setForm({ ...form, country: e.target.value })}
                />
              </label>
            </div>

            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </section>

        {/* Order History */}
        <section className="pl-profile-card">
          <div className="pl-card-head">
            <span className="eyebrow">Order History</span>
            <h2>Your Orders ({orders.length})</h2>
          </div>

          {ordersLoading ? (
            <div className="page-loader">
              <Loader label="Loading orders" />
            </div>
          ) : orders.length === 0 ? (
            <div className="pl-orders-empty">
              <p>You haven&apos;t placed any orders yet.</p>
              <Link to="/products" className="btn btn-outline">
                Shop Collection
              </Link>
            </div>
          ) : (
            <div className="pl-orders-list">
              {orders.map((order) => (
                <article key={order._id} className="pl-order-item">
                  <div className="pl-order-head">
                    <div>
                      <strong>{order.orderNumber}</strong>
                      <span>
                        {new Date(order.createdAt).toLocaleDateString("en-US", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>
                    <span className={`pl-status-chip pl-status-${String(order.status || "PLACED").toLowerCase()}`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="pl-order-lines">
                    {(order.items || []).map((item, idx) => (
                      <div key={`${item.productId}-${idx}`} className="pl-order-line">
                        <span>
                          {item.title} · Size {item.size} × {item.quantity}
                        </span>
                        <strong>{formatPrice(item.price * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="pl-order-foot">
                    <span>{order.paymentMethod}</span>
                    <strong>Total: {formatPrice(order.total)}</strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Profile;
