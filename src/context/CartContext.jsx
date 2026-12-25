import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import { fetchUserCart, syncUserCart, clearUserCartAPI } from "../services/api";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

const getItemKey = (item) => `${item._id}__${item.size || "M"}`;

const formatServerItems = (items = []) =>
  items
    .filter((item) => item && item.productId && typeof item.productId === "object")
    .map((item) => ({
      ...item.productId,
      _id: item.productId._id,
      size: item.size || (item.productId.sizes && item.productId.sizes[0]) || "M",
      quantity: item.quantity || 1,
    }));

const mergeCartLists = (serverItems, guestItems) => {
  const map = new Map();
  for (const item of serverItems) {
    map.set(getItemKey(item), { ...item });
  }
  for (const item of guestItems) {
    const key = getItemKey(item);
    const maxStock = Number.isFinite(Number(item.stock)) ? Number(item.stock) : 99;
    if (maxStock <= 0) continue;
    if (map.has(key)) {
      const existing = map.get(key);
      map.set(key, {
        ...existing,
        quantity: Math.min(maxStock, existing.quantity + item.quantity),
      });
    } else {
      map.set(key, { ...item, quantity: Math.min(maxStock, item.quantity) });
    }
  }
  return Array.from(map.values());
};

const getMaxStock = (product) => {
  if (product.stock === undefined || product.stock === null || product.stock === "") {
    return 99;
  }
  const num = Number(product.stock);
  return Number.isFinite(num) ? Math.max(0, Math.floor(num)) : 99;
};

export const CartProvider = ({ children }) => {
  const { token, loading: authLoading } = useAuth();
  const [cartItems, setCartItems] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);
  const cartItemsRef = useRef(cartItems);
  const prevTokenRef = useRef(null);

  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);

  const persistCart = useCallback(async (items) => {
    const activeToken = localStorage.getItem("token");
    if (!activeToken || activeToken === "undefined" || activeToken === "null") return;
    try {
      const payloadItems = items.map((item) => ({
        productId: item._id,
        size: item.size || "M",
        quantity: item.quantity,
      }));
      await syncUserCart(payloadItems);
    } catch (error) {
      console.error("Failed to sync cart with database:", error);
    }
  }, []);

  const loadUserCart = useCallback(async () => {
    const activeToken = localStorage.getItem("token");
    if (!activeToken || activeToken === "undefined" || activeToken === "null") {
      setCartItems([]);
      return;
    }

    setCartLoading(true);
    try {
      const data = await fetchUserCart();
      setCartItems(formatServerItems(data.items));
    } catch (error) {
      console.error("Failed to load cart from database:", error);
    } finally {
      setCartLoading(false);
    }
  }, []);

  useEffect(() => {
    if (authLoading) return;
    let active = true;
    const wasLoggedOut = !prevTokenRef.current;

    const syncOnAuthChange = async () => {
      if (!token) {
        if (prevTokenRef.current && active) {
          setCartItems([]);
        }
        prevTokenRef.current = null;
        return;
      }

      if (active) setCartLoading(true);
      try {
        const data = await fetchUserCart();
        if (!active) return;
        const serverItems = formatServerItems(data.items);
        const guestItems = wasLoggedOut ? cartItemsRef.current : [];
        const merged =
          guestItems.length > 0 ? mergeCartLists(serverItems, guestItems) : serverItems;

        setCartItems(merged);
        if (guestItems.length > 0) {
          await persistCart(merged);
        }
      } catch (error) {
        console.error("Failed to load cart from database:", error);
      } finally {
        prevTokenRef.current = token;
        if (active) setCartLoading(false);
      }
    };

    syncOnAuthChange();
    return () => {
      active = false;
    };
  }, [token, authLoading, persistCart]);

  const addToCart = useCallback(
    (product, selectedSize, qtyToAdd = 1) => {
      const maxStock = getMaxStock(product);
      if (maxStock === 0) return;

      const size =
        selectedSize ||
        (Array.isArray(product.sizes) && product.sizes[0]) ||
        "M";
      const amount = Math.max(1, Number(qtyToAdd) || 1);
      const targetKey = `${product._id}__${size}`;

      setCartItems((prevItems) => {
        const existingItem = prevItems.find((item) => getItemKey(item) === targetKey);
        const updatedItems = existingItem
          ? prevItems.map((item) =>
              getItemKey(item) === targetKey
                ? { ...item, quantity: Math.min(maxStock, item.quantity + amount) }
                : item
            )
          : [
              ...prevItems,
              { ...product, size, quantity: Math.min(maxStock, amount) },
            ];

        queueMicrotask(() => persistCart(updatedItems));
        return updatedItems;
      });
    },
    [persistCart]
  );

  const increaseQuantity = useCallback(
    (_id, size) => {
      setCartItems((prevItems) => {
        const updatedItems = prevItems.map((item) => {
          const matches = size
            ? item._id === _id && (item.size || "M") === size
            : item._id === _id;
          if (!matches) return item;
          const maxStock = getMaxStock(item);
          if (maxStock === 0) return item;
          return { ...item, quantity: Math.min(maxStock, item.quantity + 1) };
        });
        queueMicrotask(() => persistCart(updatedItems));
        return updatedItems;
      });
    },
    [persistCart]
  );

  const decreaseQuantity = useCallback(
    (_id, size) => {
      setCartItems((prevItems) => {
        const updatedItems = prevItems
          .map((item) => {
            const matches = size
              ? item._id === _id && (item.size || "M") === size
              : item._id === _id;
            return matches ? { ...item, quantity: item.quantity - 1 } : item;
          })
          .filter((item) => item.quantity > 0);
        queueMicrotask(() => persistCart(updatedItems));
        return updatedItems;
      });
    },
    [persistCart]
  );

  const removeFromCart = useCallback(
    (_id, size) => {
      setCartItems((prevItems) => {
        const updatedItems = prevItems.filter((item) =>
          size ? !(item._id === _id && (item.size || "M") === size) : item._id !== _id
        );
        queueMicrotask(() => persistCart(updatedItems));
        return updatedItems;
      });
    },
    [persistCart]
  );

  const clearCart = useCallback(async (syncBackend = true) => {
    setCartItems([]);
    const activeToken = localStorage.getItem("token");
    if (syncBackend && activeToken && activeToken !== "undefined") {
      try {
        await clearUserCartAPI();
      } catch (error) {
        console.error("Failed to clear cart on backend:", error);
      }
    }
  }, []);

  const cartCount = cartItems.reduce((total, item) => total + (item.quantity || 0), 0);
  const subtotal = cartItems.reduce(
    (total, item) => total + Number(item.price || 0) * (item.quantity || 0),
    0
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        setCartItems,
        cartLoading,
        loadUserCart,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        cartCount,
        subtotal,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useCart = () => useContext(CartContext);
