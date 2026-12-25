import { createContext, useCallback, useContext, useEffect, useState } from "react";
import {
  getCurrentUser,
  loginUser,
  registerUser,
  updateProfile as updateProfileAPI,
} from "../services/api";
import { normalizeRole } from "../utils/roles";

const AuthContext = createContext();

const sanitizeUser = (u) => {
  if (!u) return null;
  return {
    ...u,
    id: u.id || u._id,
    _id: u._id || u.id,
    role: normalizeRole(u.role),
  };
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => {
    const stored = localStorage.getItem("token");
    return stored && stored !== "undefined" && stored !== "null" ? stored : null;
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const restoreUser = async () => {
      const storedToken = localStorage.getItem("token");
      if (!storedToken || storedToken === "undefined" || storedToken === "null") {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
        setLoading(false);
        return;
      }

      try {
        const data = await getCurrentUser();
        setUser(sanitizeUser(data.user));
        setToken(storedToken);
      } catch {
        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreUser();
  }, []);

  /**
   * Supports both:
   * - login({ email, password }) -> calls backend API
   * - login(userData, authToken) -> sets authenticated state directly (backwards compatible)
   */
  const login = useCallback(async (userOrCredentials, authToken) => {
    if (authToken) {
      localStorage.setItem("token", authToken);
      setToken(authToken);
      const nextUser = sanitizeUser(userOrCredentials);
      setUser(nextUser);
      return nextUser;
    }

    const data = await loginUser(userOrCredentials);
    localStorage.setItem("token", data.token);
    setToken(data.token);
    const nextUser = sanitizeUser(data.user);
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await registerUser(payload);
    if (data.token && data.user) {
      localStorage.setItem("token", data.token);
      setToken(data.token);
      const nextUser = sanitizeUser(data.user);
      setUser(nextUser);
      return nextUser;
    }
    return data;
  }, []);

  const updateProfile = useCallback(async (profileData) => {
    const data = await updateProfileAPI(profileData);
    const nextUser = sanitizeUser(data.user);
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        login,
        register,
        updateProfile,
        logout,
        loading,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
