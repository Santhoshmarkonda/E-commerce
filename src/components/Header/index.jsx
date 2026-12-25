import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { isStaffOrAdmin, normalizeRole } from "../../utils/roles";
import {
  SearchIcon,
  HeartIcon,
  CartIcon,
  UserIcon,
  MenuIcon,
  CloseIcon,
} from "./icons";
import "./index.css";

const Header = () => {
  const { user, logout } = useAuth();
  const { cartCount = 0 } = useCart() || {};
  const { wishlistCount = 0 } = useWishlist() || {};

  const [searchOpenFor, setSearchOpenFor] = useState(null);
  const [query, setQuery] = useState("");
  const [menuOpenFor, setMenuOpenFor] = useState(null);
  const [mobileOpenFor, setMobileOpenFor] = useState(null);
  const [scrolled, setScrolled] = useState(false);

  const menuRef = useRef(null);
  const searchInputRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const routeKey = `${location.pathname}${location.search}`;
  const searchOpen = searchOpenFor === routeKey;
  const menuOpen = menuOpenFor === routeKey;
  const mobileOpen = mobileOpenFor === routeKey;

  const setSearchOpen = (val) => {
    setSearchOpenFor((prev) => {
      const curr = prev === routeKey;
      const next = typeof val === "function" ? val(curr) : val;
      return next ? routeKey : null;
    });
  };
  const setMenuOpen = (val) => {
    setMenuOpenFor((prev) => {
      const curr = prev === routeKey;
      const next = typeof val === "function" ? val(curr) : val;
      return next ? routeKey : null;
    });
  };
  const setMobileOpen = (val) => {
    setMobileOpenFor((prev) => {
      const curr = prev === routeKey;
      const next = typeof val === "function" ? val(curr) : val;
      return next ? routeKey : null;
    });
  };

  const searchParams = new URLSearchParams(location.search);
  const activeGroup = (searchParams.get("group") || "").toLowerCase();
  const isProductsPage = location.pathname === "/products";
  const isShopActive = isProductsPage && !activeGroup;

  const canManage = isStaffOrAdmin(user?.role);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [searchOpen]);

  useEffect(() => {
    const onClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpenFor(null);
      }
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setMenuOpenFor(null);
        setSearchOpenFor(null);
        setMobileOpenFor(null);
      }
    };
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed) {
      navigate("/products");
    } else {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    }
    setSearchOpen(false);
    setMobileOpen(false);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    setMobileOpen(false);
    logout();
    navigate("/");
  };

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className={`pl-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="pl-announcement">
        <span>Complimentary shipping on all orders</span>
        <span className="pl-announcement-dot" aria-hidden="true">·</span>
        <span>Style That Defines You.</span>
      </div>

      <div className="container pl-header-inner">
        <button
          type="button"
          className="pl-mobile-toggle"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
        >
          {mobileOpen ? <CloseIcon /> : <MenuIcon />}
        </button>

        <Link to="/" className="pl-brand" onClick={closeMobile}>
          <span className="pl-brand-wordmark">STYLIN</span>
          <span className="pl-brand-sub">MEN&apos;S ATELIER</span>
        </Link>

        <nav className="pl-nav" aria-label="Primary navigation">
          <NavLink to="/" end className="pl-nav-link">
            Home
          </NavLink>
          <Link
            to="/products"
            className={`pl-nav-link ${isShopActive ? "active" : ""}`}
          >
            Shop
          </Link>
          <Link
            to="/products?group=topwear"
            className={`pl-nav-link ${isProductsPage && activeGroup === "topwear" ? "active" : ""}`}
          >
            Top Wear
          </Link>
          <Link
            to="/products?group=bottomwear"
            className={`pl-nav-link ${isProductsPage && activeGroup === "bottomwear" ? "active" : ""}`}
          >
            Bottom Wear
          </Link>
          <Link
            to="/products?group=footwear"
            className={`pl-nav-link ${isProductsPage && activeGroup === "footwear" ? "active" : ""}`}
          >
            Footwear
          </Link>

          {canManage && (
            <NavLink to="/admin" className="pl-nav-link pl-nav-admin">
              Dashboard
            </NavLink>
          )}
        </nav>

        <div className="pl-actions">
          <button
            type="button"
            className="pl-icon-btn"
            aria-label="Search products"
            aria-expanded={searchOpen}
            onClick={() => setSearchOpen((prev) => !prev)}
          >
            {searchOpen ? <CloseIcon /> : <SearchIcon />}
          </button>

          <Link to="/wishlist" className="pl-icon-btn" aria-label="Wishlist">
            <HeartIcon />
            {wishlistCount > 0 && <span className="pl-badge">{wishlistCount}</span>}
          </Link>

          <Link to="/cart" className="pl-icon-btn" aria-label="Shopping cart">
            <CartIcon />
            {cartCount > 0 && <span className="pl-badge">{cartCount}</span>}
          </Link>

          {user ? (
            <div className="pl-profile-menu" ref={menuRef}>
              <button
                type="button"
                className="pl-icon-btn"
                aria-label="Account menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((prev) => !prev)}
              >
                <UserIcon />
              </button>

              {menuOpen && (
                <div className="pl-dropdown" role="menu">
                  <div className="pl-dropdown-head">
                    <span className="pl-avatar">
                      {user.name?.[0]?.toUpperCase() || "S"}
                    </span>
                    <div className="pl-dropdown-meta">
                      <strong>{user.name}</strong>
                      <span>{user.email}</span>
                      <span className="pl-dropdown-role">
                        {normalizeRole(user.role)}
                      </span>
                    </div>
                  </div>

                  <Link
                    to="/profile"
                    className="pl-dropdown-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    My Profile &amp; Orders
                  </Link>
                  <Link
                    to="/wishlist"
                    className="pl-dropdown-link"
                    onClick={() => setMenuOpen(false)}
                  >
                    Wishlist ({wishlistCount})
                  </Link>
                  {canManage && (
                    <Link
                      to="/admin"
                      className="pl-dropdown-link pl-dropdown-accent"
                      onClick={() => setMenuOpen(false)}
                    >
                      {normalizeRole(user.role) === "ADMIN"
                        ? "Admin Dashboard"
                        : "Staff Dashboard"}
                    </Link>
                  )}

                  <button
                    type="button"
                    className="pl-dropdown-logout"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" className="pl-login-link">
              Sign In
            </Link>
          )}
        </div>
      </div>

      {/* Expandable Search Bar */}
      {searchOpen && (
        <div className="pl-search-drawer">
          <div className="container">
            <form className="pl-search-form" onSubmit={handleSearchSubmit}>
              <SearchIcon />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search shirts, jackets, trousers, sneakers..."
                aria-label="Search STYLIN catalog"
              />
              <button type="submit" className="btn btn-primary">
                Search
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="pl-mobile-drawer">
          <div className="container pl-mobile-inner">
            <form className="pl-mobile-search" onSubmit={handleSearchSubmit}>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search men's fashion..."
                aria-label="Search products"
              />
              <button type="submit" aria-label="Search">
                <SearchIcon />
              </button>
            </form>

            <nav className="pl-mobile-nav" aria-label="Mobile navigation">
              <NavLink to="/" end onClick={closeMobile}>
                Home
              </NavLink>
              <Link to="/products" onClick={closeMobile}>
                Shop All
              </Link>
              <Link to="/products?group=topwear" onClick={closeMobile}>
                Top Wear
              </Link>
              <Link to="/products?group=bottomwear" onClick={closeMobile}>
                Bottom Wear
              </Link>
              <Link to="/products?group=footwear" onClick={closeMobile}>
                Footwear
              </Link>
              <NavLink to="/wishlist" onClick={closeMobile}>
                Wishlist ({wishlistCount})
              </NavLink>
              <NavLink to="/cart" onClick={closeMobile}>
                Cart ({cartCount})
              </NavLink>
              {user ? (
                <>
                  <NavLink to="/profile" onClick={closeMobile}>
                    My Profile &amp; Orders
                  </NavLink>
                  {canManage && (
                    <NavLink to="/admin" onClick={closeMobile}>
                      Management Dashboard
                    </NavLink>
                  )}
                  <button
                    type="button"
                    className="pl-mobile-logout"
                    onClick={handleLogout}
                  >
                    Sign Out
                  </button>
                </>
              ) : (
                <div className="pl-mobile-auth">
                  <Link to="/login" className="btn btn-primary" onClick={closeMobile}>
                    Sign In
                  </Link>
                  <Link to="/register" className="btn btn-outline" onClick={closeMobile}>
                    Create Account
                  </Link>
                </div>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default Header;
