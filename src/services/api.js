const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  if (!token || token === "undefined" || token === "null") return {};
  return { Authorization: `Bearer ${token}` };
};

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    cache: "no-store",
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...getAuthHeaders(),
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const detail = data.error ? `${data.message}: ${data.error}` : data.message;
    throw new Error(detail || "Something went wrong");
  }

  return data;
};

/* Auth */
export const registerUser = (userData) =>
  request("/auth/register", {
    method: "POST",
    body: JSON.stringify(userData),
  });

export const loginUser = (credentials) =>
  request("/auth/login", {
    method: "POST",
    body: JSON.stringify(credentials),
  });

export const getCurrentUser = () => request("/auth/me");

export const updateProfile = (profileData) =>
  request("/auth/me", {
    method: "PUT",
    body: JSON.stringify(profileData),
  });

/* Products */
export const getProducts = (params = {}) => {
  const query = new URLSearchParams();
  Object.entries(params).forEach(([key, val]) => {
    if (val !== undefined && val !== null && String(val).trim() !== "") {
      query.set(key, val);
    }
  });
  const qs = query.toString();
  return request(`/products${qs ? `?${qs}` : ""}`);
};

export const getProductById = (id) => request(`/products/${id}`);

export const getCategories = () => request("/products/categories");

export const createProduct = (product) =>
  request("/products", {
    method: "POST",
    body: JSON.stringify(product),
  });

export const updateProduct = (id, product) =>
  request(`/products/${id}`, {
    method: "PUT",
    body: JSON.stringify(product),
  });

export const deleteProduct = (id) =>
  request(`/products/${id}`, {
    method: "DELETE",
  });

/* Cart */
export const fetchUserCart = () => request("/cart");

export const syncUserCart = (items) =>
  request("/cart", {
    method: "PUT",
    body: JSON.stringify({ items }),
  });

export const clearUserCartAPI = () =>
  request("/cart", {
    method: "DELETE",
  });

/* Wishlist */
export const fetchWishlist = () => request("/wishlist");

export const addToWishlistAPI = (productId) =>
  request(`/wishlist/${productId}`, {
    method: "POST",
  });

export const removeFromWishlistAPI = (productId) =>
  request(`/wishlist/${productId}`, {
    method: "DELETE",
  });

/* Orders */
export const createOrderAPI = (payload) =>
  request("/orders", {
    method: "POST",
    body: JSON.stringify(payload),
  });

export const fetchMyOrders = () => request("/orders/mine");

export const fetchAllOrders = () => request("/orders");

export const updateOrderStatusAPI = (orderId, status) =>
  request(`/orders/${orderId}/status`, {
    method: "PUT",
    body: JSON.stringify({ status }),
  });

/* Admin & Operations */
export const fetchAdminStats = () => request("/admin/stats");

export const fetchAllUsers = () => request("/admin/users");

export const updateUserRoleAPI = (userId, role) =>
  request(`/admin/users/${userId}/role`, {
    method: "PUT",
    body: JSON.stringify({ role }),
  });

export const formatPrice = (amount) => {
  const num = Number(amount);
  if (!Number.isFinite(num)) return "$0.00";
  return `$${num.toFixed(2)}`;
};
