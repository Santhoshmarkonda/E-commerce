import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  fetchWishlist,
  addToWishlistAPI,
  removeFromWishlistAPI,
} from "../services/api";
import { useAuth } from "./AuthContext";

const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const { token, loading: authLoading } = useAuth();
  const [wishlistItems, setWishlistItems] = useState([]);
  const [wishlistLoading, setWishlistLoading] = useState(false);

  const loadWishlist = useCallback(async () => {
    if (!token) {
      setWishlistItems([]);
      return;
    }
    setWishlistLoading(true);
    try {
      const data = await fetchWishlist();
      setWishlistItems(data.items || []);
    } catch (error) {
      console.error("Failed to load wishlist:", error);
    } finally {
      setWishlistLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const syncWishlist = async () => {
      if (!token) {
        if (active) setWishlistItems([]);
        return;
      }
      if (active) setWishlistLoading(true);
      try {
        const data = await fetchWishlist();
        if (active) setWishlistItems(data.items || []);
      } catch (error) {
        console.error("Failed to load wishlist:", error);
      } finally {
        if (active) setWishlistLoading(false);
      }
    };

    syncWishlist();
    return () => {
      active = false;
    };
  }, [token, authLoading]);

  const isInWishlist = useCallback(
    (productId) => wishlistItems.some((item) => item._id === productId),
    [wishlistItems]
  );

  const toggleWishlist = useCallback(
    async (product) => {
      if (!token) {
        return { requiresAuth: true };
      }
      const exists = wishlistItems.some((item) => item._id === product._id);
      if (exists) {
        const data = await removeFromWishlistAPI(product._id);
        setWishlistItems(data.items || []);
        return { added: false };
      }
      const data = await addToWishlistAPI(product._id);
      setWishlistItems(data.items || []);
      return { added: true };
    },
    [token, wishlistItems]
  );

  const removeFromWishlist = useCallback(
    async (productId) => {
      if (!token) return;
      const data = await removeFromWishlistAPI(productId);
      setWishlistItems(data.items || []);
    },
    [token]
  );

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        wishlistCount: wishlistItems.length,
        wishlistLoading,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        loadWishlist,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useWishlist = () => useContext(WishlistContext);
