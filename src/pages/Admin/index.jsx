import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Loader from "../../components/Loader";
import { useAuth } from "../../context/AuthContext";
import { isAdmin as checkIsAdmin, normalizeRole } from "../../utils/roles";
import { ORDER_STATUSES, STYLIN_CATEGORIES } from "../../constants/categories";
import {
  fetchAdminStats,
  fetchAllOrders,
  fetchAllUsers,
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  updateOrderStatusAPI,
  updateUserRoleAPI,
  formatPrice,
} from "../../services/api";
import "./index.css";

const EMPTY_PRODUCT = {
  title: "",
  brand: "STYLIN",
  category: "T-Shirts",
  price: "",
  originalPrice: "",
  stock: "15",
  rating: "4.6",
  sizes: "S, M, L, XL",
  thumbnail: "",
  description: "",
  isNewArrival: true,
  isTrending: false,
  isBestSeller: false,
};

const AdminDashboard = () => {
  const { user } = useAuth();
  const isAdmin = checkIsAdmin(user?.role);
  const roleLabel = normalizeRole(user?.role);

  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const [stats, setStats] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);

  const [invFilter, setInvFilter] = useState("all");
  const [catalogSearch, setCatalogSearch] = useState("");
  const [stockDrafts, setStockDrafts] = useState({});

  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);

  const flashNotice = (msg) => {
    setNotice(msg);
    setTimeout(() => setNotice(""), 2600);
  };

  const loadAllData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const promises = [fetchAdminStats(), getProducts(), fetchAllOrders()];
      if (isAdmin) {
        promises.push(fetchAllUsers());
      }
      const [statsRes, productsRes, ordersRes, usersRes] = await Promise.all(promises);
      setStats(statsRes);
      const list = Array.isArray(productsRes) ? productsRes : [];
      setProducts(list);
      const drafts = {};
      list.forEach((p) => {
        drafts[p._id] = String(p.stock ?? 0);
      });
      setStockDrafts(drafts);
      setOrders(ordersRes?.orders || []);
      if (isAdmin && usersRes) {
        setUsers(usersRes.users || []);
      }
    } catch (err) {
      setError(err.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    let active = true;
    const init = async () => {
      try {
        const promises = [fetchAdminStats(), getProducts(), fetchAllOrders()];
        if (isAdmin) {
          promises.push(fetchAllUsers());
        }
        const [statsRes, productsRes, ordersRes, usersRes] = await Promise.all(promises);
        if (!active) return;
        setStats(statsRes);
        const list = Array.isArray(productsRes) ? productsRes : [];
        setProducts(list);
        const drafts = {};
        list.forEach((p) => {
          drafts[p._id] = String(p.stock ?? 0);
        });
        setStockDrafts(drafts);
        setOrders(ordersRes?.orders || []);
        if (isAdmin && usersRes) {
          setUsers(usersRes.users || []);
        }
      } catch (err) {
        if (active) setError(err.message || "Failed to load dashboard data");
      } finally {
        if (active) setLoading(false);
      }
    };
    init();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const refreshStats = useCallback(async () => {
    try {
      const nextStats = await fetchAdminStats();
      setStats(nextStats);
    } catch {
      // Keep existing stats visible if silent refresh fails
    }
  }, []);

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    setError("");

    const payload = {
      title: productForm.title.trim(),
      brand: productForm.brand.trim() || "STYLIN",
      category: productForm.category.trim(),
      price: Number(productForm.price),
      originalPrice:
        productForm.originalPrice === "" ? null : Number(productForm.originalPrice),
      stock: Number(productForm.stock) || 0,
      rating: Number(productForm.rating) || 0,
      sizes: productForm.sizes
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      thumbnail: productForm.thumbnail.trim(),
      description: productForm.description.trim(),
      isNewArrival: productForm.isNewArrival,
      isTrending: productForm.isTrending,
      isBestSeller: productForm.isBestSeller,
    };

    try {
      if (editingId) {
        const updated = await updateProduct(editingId, payload);
        setProducts((prev) => prev.map((p) => (p._id === editingId ? updated : p)));
        setStockDrafts((prev) => ({ ...prev, [updated._id]: String(updated.stock ?? 0) }));
        flashNotice("Product updated.");
      } else {
        const created = await createProduct(payload);
        setProducts((prev) => [created, ...prev]);
        setStockDrafts((prev) => ({ ...prev, [created._id]: String(created.stock ?? 0) }));
        flashNotice("Product added to catalog.");
      }
      setEditingId(null);
      setProductForm(EMPTY_PRODUCT);
      refreshStats();
    } catch (err) {
      setError(err.message || "Could not save product");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleEditClick = (product) => {
    setEditingId(product._id);
    setProductForm({
      title: product.title || "",
      brand: product.brand || "STYLIN",
      category: product.category || "T-Shirts",
      price: String(product.price ?? ""),
      originalPrice: product.originalPrice ? String(product.originalPrice) : "",
      stock: String(product.stock ?? 0),
      rating: String(product.rating ?? 4.5),
      sizes: Array.isArray(product.sizes) ? product.sizes.join(", ") : "S, M, L, XL",
      thumbnail: product.thumbnail || "",
      description: product.description || "",
      isNewArrival: Boolean(product.isNewArrival),
      isTrending: Boolean(product.isTrending),
      isBestSeller: Boolean(product.isBestSeller),
    });
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDeleteProduct = async (id) => {
    if (!isAdmin) return;
    if (!window.confirm("Delete this product permanently?")) return;
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p._id !== id));
      flashNotice("Product removed.");
      refreshStats();
    } catch (err) {
      setError(err.message || "Could not delete product");
    }
  };

  const handleSaveStock = async (productId) => {
    const nextStock = Math.max(0, Math.floor(Number(stockDrafts[productId] ?? 0)));
    try {
      const updated = await updateProduct(productId, { stock: nextStock });
      setProducts((prev) => prev.map((p) => (p._id === productId ? updated : p)));
      setStockDrafts((prev) => ({ ...prev, [productId]: String(updated.stock ?? nextStock) }));
      flashNotice(`Inventory updated to ${nextStock} units.`);
      refreshStats();
    } catch (err) {
      setError(err.message || "Failed to update inventory");
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      const res = await updateOrderStatusAPI(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o._id === orderId ? res.order : o)));
      flashNotice(`Order status set to ${nextStatus}.`);
    } catch (err) {
      setError(err.message || "Failed to update order status");
    }
  };

  const handleRoleChange = async (targetUserId, nextRole) => {
    try {
      const res = await updateUserRoleAPI(targetUserId, nextRole);
      setUsers((prev) =>
        prev.map((u) => (u._id === targetUserId ? res.user : u))
      );
      flashNotice(`Updated role to ${nextRole}.`);
    } catch (err) {
      setError(err.message || "Failed to update role");
    }
  };

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.title?.toLowerCase().includes(q) ||
        p.brand?.toLowerCase().includes(q) ||
        p.category?.toLowerCase().includes(q)
    );
  }, [products, catalogSearch]);

  const filteredInventory = useMemo(() => {
    if (invFilter === "low") {
      return products.filter((p) => Number(p.stock) > 0 && Number(p.stock) <= 5);
    }
    if (invFilter === "out") {
      return products.filter((p) => Number(p.stock) === 0);
    }
    return products;
  }, [products, invFilter]);

  const availableCategories = useMemo(() => {
    const base = STYLIN_CATEGORIES.map((c) => c.name);
    const seen = new Set(base.map((c) => c.toLowerCase()));
    for (const p of products) {
      if (p.category && !seen.has(String(p.category).toLowerCase())) {
        seen.add(String(p.category).toLowerCase());
        base.push(p.category);
      }
    }
    if (productForm.category && !seen.has(productForm.category.toLowerCase())) {
      base.push(productForm.category);
    }
    return base;
  }, [products, productForm.category]);

  const maxCategoryRevenue = useMemo(() => {
    const sales = stats?.categorySales || [];
    return Math.max(1, ...sales.map((s) => s.revenue));
  }, [stats]);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "products", label: "Products" },
    { id: "inventory", label: "Inventory" },
    { id: "orders", label: "Orders" },
    ...(isAdmin ? [{ id: "users", label: "Users" }] : []),
  ];

  return (
    <div className="container pl-admin-page">
      <div className="page-intro pl-admin-intro">
        <div>
          <span className="eyebrow">Operations Suite</span>
          <h1>{isAdmin ? "Admin Dashboard" : "Staff Workspace"}</h1>
          <p>
            Manage the STYLIN menswear catalog, stock levels, order
            fulfillment, and store performance.
          </p>
        </div>

        <div className="pl-admin-intro-right">
          <span className={`role-badge ${isAdmin ? "" : "role-badge-staff"}`}>
            {roleLabel}
          </span>
          <button type="button" className="btn btn-outline" onClick={loadAllData}>
            Refresh
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="pl-admin-tabs" role="tablist" aria-label="Dashboard sections">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={`pl-admin-tab ${tab === t.id ? "is-active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {notice && <div className="pl-alert pl-alert-success pl-admin-alert">{notice}</div>}
      {error && <div className="pl-alert pl-admin-alert">{error}</div>}

      {loading ? (
        <div className="page-loader">
          <Loader label="Loading dashboard" />
        </div>
      ) : (
        <>
          {/* OVERVIEW */}
          {tab === "overview" && stats && (
            <div className="pl-admin-section fade-up">
              <div className="pl-kpi-grid">
                <div className="pl-kpi-card">
                  <span>Total Revenue</span>
                  <strong>{formatPrice(stats.summary.totalRevenue)}</strong>
                  <small>Excluding cancelled orders</small>
                </div>
                <div className="pl-kpi-card">
                  <span>Total Orders</span>
                  <strong>{stats.summary.totalOrders}</strong>
                  <small>{stats.summary.pendingOrders} awaiting fulfillment</small>
                </div>
                <div className="pl-kpi-card">
                  <span>Catalog Pieces</span>
                  <strong>{stats.summary.totalProducts}</strong>
                  <small>
                    {stats.summary.lowStockCount} low · {stats.summary.outOfStockCount} out
                  </small>
                </div>
                <div className="pl-kpi-card">
                  <span>Registered Accounts</span>
                  <strong>{stats.summary.totalUsers}</strong>
                  <small>Customers, staff &amp; admins</small>
                </div>
              </div>

              <div className="pl-overview-grid">
                <div className="pl-panel">
                  <div className="pl-panel-head">
                    <h2>Sales by Category</h2>
                  </div>
                  {(stats.categorySales || []).length === 0 ? (
                    <p className="pl-muted-copy">No completed order sales yet.</p>
                  ) : (
                    <div className="pl-bar-list">
                      {stats.categorySales.map((entry) => (
                        <div key={entry.category} className="pl-bar-row">
                          <div className="pl-bar-meta">
                            <span>{entry.category}</span>
                            <strong>{formatPrice(entry.revenue)}</strong>
                          </div>
                          <div className="pl-bar-track">
                            <div
                              className="pl-bar-fill"
                              style={{
                                width: `${Math.max(4, (entry.revenue / maxCategoryRevenue) * 100)}%`,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pl-panel">
                  <div className="pl-panel-head">
                    <h2>Order Status Breakdown</h2>
                  </div>
                  <div className="pl-status-grid">
                    {ORDER_STATUSES.map((st) => (
                      <div key={st} className="pl-status-stat">
                        <span>{st}</span>
                        <strong>{stats.statusCounts?.[st] || 0}</strong>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pl-overview-grid">
                <div className="pl-panel">
                  <div className="pl-panel-head">
                    <h2>Recent Orders</h2>
                    <button
                      type="button"
                      className="pl-text-btn"
                      onClick={() => setTab("orders")}
                    >
                      Manage All
                    </button>
                  </div>
                  {(stats.recentOrders || []).length === 0 ? (
                    <p className="pl-muted-copy">No orders placed yet.</p>
                  ) : (
                    <div className="pl-table-wrap">
                      <table className="pl-table">
                        <thead>
                          <tr>
                            <th>Order</th>
                            <th>Customer</th>
                            <th>Total</th>
                            <th>Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {stats.recentOrders.map((ord) => (
                            <tr key={ord._id}>
                              <td><strong>{ord.orderNumber}</strong></td>
                              <td>{ord.userId?.name || ord.shippingAddress?.fullName}</td>
                              <td>{formatPrice(ord.total)}</td>
                              <td>
                                <span className={`pl-status-pill pl-sp-${String(ord.status || "PLACED").toLowerCase()}`}>
                                  {ord.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                <div className="pl-panel">
                  <div className="pl-panel-head">
                    <h2>Low Stock Watch</h2>
                    <button
                      type="button"
                      className="pl-text-btn"
                      onClick={() => {
                        setInvFilter("low");
                        setTab("inventory");
                      }}
                    >
                      Update Stock
                    </button>
                  </div>
                  {(stats.lowStockProducts || []).length === 0 ? (
                    <p className="pl-muted-copy">All stocked pieces are healthy.</p>
                  ) : (
                    <ul className="pl-watch-list">
                      {stats.lowStockProducts.map((item) => (
                        <li key={item._id}>
                          <span>{item.title}</span>
                          <strong>{item.stock} left</strong>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* PRODUCTS */}
          {tab === "products" && (
            <div className="pl-admin-section fade-up">
              <form className="pl-panel pl-admin-form" onSubmit={handleProductSubmit}>
                <div className="pl-panel-head">
                  <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
                  {editingId && (
                    <button
                      type="button"
                      className="btn btn-ghost"
                      onClick={() => {
                        setEditingId(null);
                        setProductForm(EMPTY_PRODUCT);
                      }}
                    >
                      Cancel Edit
                    </button>
                  )}
                </div>

                <div className="pl-admin-form-grid">
                  <label>
                    <span>Product Name *</span>
                    <input
                      required
                      value={productForm.title}
                      onChange={(e) => setProductForm({ ...productForm, title: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Brand *</span>
                    <input
                      required
                      value={productForm.brand}
                      onChange={(e) => setProductForm({ ...productForm, brand: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Category *</span>
                    <select
                      value={productForm.category}
                      onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    >
                      {availableCategories.map((catName) => (
                        <option key={catName} value={catName}>
                          {catName}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label>
                    <span>Sizes (comma-separated)</span>
                    <input
                      value={productForm.sizes}
                      onChange={(e) => setProductForm({ ...productForm, sizes: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Price ($) *</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({ ...productForm, price: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Compare Price ($)</span>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={productForm.originalPrice}
                      onChange={(e) =>
                        setProductForm({ ...productForm, originalPrice: e.target.value })
                      }
                    />
                  </label>
                  <label>
                    <span>Stock *</span>
                    <input
                      type="number"
                      min="0"
                      required
                      value={productForm.stock}
                      onChange={(e) => setProductForm({ ...productForm, stock: e.target.value })}
                    />
                  </label>
                  <label>
                    <span>Rating (0–5)</span>
                    <input
                      type="number"
                      min="0"
                      max="5"
                      step="0.1"
                      value={productForm.rating}
                      onChange={(e) => setProductForm({ ...productForm, rating: e.target.value })}
                    />
                  </label>
                  <label className="pl-span-2">
                    <span>Image URL *</span>
                    <input
                      required
                      value={productForm.thumbnail}
                      onChange={(e) =>
                        setProductForm({ ...productForm, thumbnail: e.target.value })
                      }
                      placeholder="https://example.com/product.jpg"
                    />
                  </label>
                  <label className="pl-span-2">
                    <span>Description *</span>
                    <textarea
                      rows="3"
                      required
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({ ...productForm, description: e.target.value })
                      }
                    />
                  </label>
                  <div className="pl-admin-checks pl-span-2">
                    <label>
                      <input
                        type="checkbox"
                        checked={productForm.isNewArrival}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isNewArrival: e.target.checked })
                        }
                      />
                      <span>New Arrival</span>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={productForm.isTrending}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isTrending: e.target.checked })
                        }
                      />
                      <span>Trending</span>
                    </label>
                    <label>
                      <input
                        type="checkbox"
                        checked={productForm.isBestSeller}
                        onChange={(e) =>
                          setProductForm({ ...productForm, isBestSeller: e.target.checked })
                        }
                      />
                      <span>Best Seller</span>
                    </label>
                  </div>
                </div>

                <div className="pl-admin-form-foot">
                  <button type="submit" className="btn btn-primary" disabled={savingProduct}>
                    {savingProduct
                      ? "Saving..."
                      : editingId
                        ? "Save Product Changes"
                        : "Add Product"}
                  </button>
                </div>
              </form>

              <div className="pl-panel">
                <div className="pl-panel-head">
                  <h2>Catalog ({filteredCatalog.length})</h2>
                  <input
                    type="search"
                    className="pl-catalog-search"
                    value={catalogSearch}
                    onChange={(e) => setCatalogSearch(e.target.value)}
                    placeholder="Search title, brand, category..."
                    aria-label="Search catalog products"
                  />
                </div>
                <div className="pl-table-wrap">
                  <table className="pl-table">
                    <thead>
                      <tr>
                        <th>Piece</th>
                        <th>Category</th>
                        <th>Price</th>
                        <th>Stock</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredCatalog.length === 0 ? (
                        <tr>
                          <td colSpan="5" className="pl-muted-copy">
                            No products match your search.
                          </td>
                        </tr>
                      ) : (
                        filteredCatalog.map((p) => (
                          <tr key={p._id}>
                            <td>
                              <div className="pl-prod-cell">
                                <img src={p.thumbnail} alt={p.title} />
                                <div>
                                  <strong>{p.title}</strong>
                                  <span>{p.brand}</span>
                                </div>
                              </div>
                            </td>
                            <td>{p.category}</td>
                            <td>{formatPrice(p.price)}</td>
                            <td>{p.stock}</td>
                            <td>
                              <div className="pl-row-actions">
                                <Link
                                  to={`/products/${p._id}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="pl-row-link"
                                >
                                  View
                                </Link>
                                <button type="button" onClick={() => handleEditClick(p)}>
                                  Edit
                                </button>
                                {isAdmin && (
                                  <button
                                    type="button"
                                    className="pl-row-del"
                                    onClick={() => handleDeleteProduct(p._id)}
                                  >
                                    Delete
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* INVENTORY */}
          {tab === "inventory" && (
            <div className="pl-admin-section fade-up">
              <div className="pl-panel">
                <div className="pl-panel-head">
                  <h2>Inventory Management</h2>
                  <div className="pl-filter-pills">
                    {[
                      { id: "all", label: "All" },
                      { id: "low", label: "Low Stock (≤5)" },
                      { id: "out", label: "Out of Stock" },
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`pl-mini-pill ${invFilter === f.id ? "is-active" : ""}`}
                        onClick={() => setInvFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pl-table-wrap">
                  <table className="pl-table">
                    <thead>
                      <tr>
                        <th>Piece</th>
                        <th>Category</th>
                        <th>Current</th>
                        <th>Status</th>
                        <th>Adjust Stock</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredInventory.map((p) => {
                        const s = Number(p.stock || 0);
                        return (
                          <tr key={p._id}>
                            <td><strong>{p.title}</strong></td>
                            <td>{p.category}</td>
                            <td>{s}</td>
                            <td>
                              <span
                                className={`pl-status-pill ${
                                  s === 0
                                    ? "pl-sp-cancelled"
                                    : s <= 5
                                      ? "pl-sp-processing"
                                      : "pl-sp-delivered"
                                }`}
                              >
                                {s === 0 ? "Out" : s <= 5 ? "Low" : "Healthy"}
                              </span>
                            </td>
                            <td>
                              <div className="pl-stock-adjust">
                                <input
                                  type="number"
                                  min="0"
                                  value={stockDrafts[p._id] ?? String(s)}
                                  onChange={(e) =>
                                    setStockDrafts((prev) => ({
                                      ...prev,
                                      [p._id]: e.target.value,
                                    }))
                                  }
                                />
                                <button
                                  type="button"
                                  className="btn btn-primary"
                                  onClick={() => handleSaveStock(p._id)}
                                >
                                  Save
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ORDERS */}
          {tab === "orders" && (
            <div className="pl-admin-section fade-up">
              <div className="pl-panel">
                <div className="pl-panel-head">
                  <h2>Order Management ({orders.length})</h2>
                </div>
                {orders.length === 0 ? (
                  <p className="pl-muted-copy">No customer orders yet.</p>
                ) : (
                  <div className="pl-table-wrap">
                    <table className="pl-table">
                      <thead>
                        <tr>
                          <th>Order</th>
                          <th>Customer</th>
                          <th>Items</th>
                          <th>Total</th>
                          <th>Payment</th>
                          <th>Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orders.map((ord) => (
                          <tr key={ord._id}>
                            <td>
                              <strong>{ord.orderNumber}</strong>
                              <span className="pl-cell-sub">
                                {new Date(ord.createdAt).toLocaleDateString()}
                              </span>
                            </td>
                            <td>
                              <strong>{ord.userId?.name || ord.shippingAddress?.fullName}</strong>
                              <span className="pl-cell-sub">{ord.userId?.email}</span>
                            </td>
                            <td>{(ord.items || []).reduce((n, i) => n + i.quantity, 0)}</td>
                            <td><strong>{formatPrice(ord.total)}</strong></td>
                            <td>{ord.paymentMethod}</td>
                            <td>
                              <select
                                className="pl-status-select"
                                value={ord.status}
                                onChange={(e) =>
                                  handleOrderStatusChange(ord._id, e.target.value)
                                }
                              >
                                {ORDER_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* USERS (ADMIN ONLY) */}
          {tab === "users" && isAdmin && (
            <div className="pl-admin-section fade-up">
              <div className="pl-panel">
                <div className="pl-panel-head">
                  <h2>User Management ({users.length})</h2>
                </div>
                <div className="pl-table-wrap">
                  <table className="pl-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Email</th>
                        <th>Joined</th>
                        <th>Role</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => {
                        const isSelf = String(u._id) === String(user?._id || user?.id);
                        return (
                          <tr key={u._id}>
                            <td><strong>{u.name}</strong></td>
                            <td>{u.email}</td>
                            <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                            <td>
                              <select
                                className="pl-status-select"
                                value={normalizeRole(u.role)}
                                disabled={isSelf}
                                onChange={(e) => handleRoleChange(u._id, e.target.value)}
                              >
                                <option value="CUSTOMER">CUSTOMER</option>
                                <option value="STAFF">STAFF</option>
                                <option value="ADMIN">ADMIN</option>
                              </select>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminDashboard;
