import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import ProductCard from "../../components/ProductCard";
import Loader from "../../components/Loader";
import { getProducts } from "../../services/api";
import { ArrowRightIcon } from "../../components/Header/icons";

import "./index.css";

const DEPARTMENTS = [
  {
    index: "01",
    title: "Top Wear",
    meta: "T-Shirts · Shirts · Jackets · Hoodies",
    to: "/products?group=topwear",
  },
  {
    index: "02",
    title: "Bottom Wear",
    meta: "Jeans · Trousers",
    to: "/products?group=bottomwear",
  },
  {
    index: "03",
    title: "Footwear",
    meta: "Minimal Sneakers & Boots",
    to: "/products?group=footwear",
  },
];

const CURATED_TABS = [
  { id: "trending", label: "Trending" },
  { id: "bestsellers", label: "Best Sellers" },
  { id: "all", label: "All Pieces" },
];

const Home = () => {
  const [products, setProducts] = useState([]);
  const [activeTab, setActiveTab] = useState("trending");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    const loadCatalog = async () => {
      try {
        const data = await getProducts();
        if (active) setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        if (active) setError(err.message || "Unable to load collection");
      } finally {
        if (active) setLoading(false);
      }
    };
    loadCatalog();
    return () => {
      active = false;
    };
  }, []);

  const newArrivals = useMemo(() => {
    const flagged = products.filter((p) => p.isNewArrival);
    return (flagged.length >= 4 ? flagged : products).slice(0, 4);
  }, [products]);

  const curatedProducts = useMemo(() => {
    if (activeTab === "trending") {
      const flagged = products.filter((p) => p.isTrending);
      return (flagged.length > 0 ? flagged : products).slice(0, 4);
    }
    if (activeTab === "bestsellers") {
      const flagged = products.filter((p) => p.isBestSeller);
      if (flagged.length > 0) return flagged.slice(0, 4);
      return [...products]
        .sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0))
        .slice(0, 4);
    }
    return products.slice(0, 8);
  }, [products, activeTab]);

  return (
    <div className="st-home">
      {/* 1. Full-Width Campaign Hero */}
      <section className="st-hero" aria-label="STYLIN New Season Campaign">
        <img
          src="/images/hero-editorial.jpg"
          alt="STYLIN men's fashion campaign"
          className="st-hero-img"
        />
        <div className="st-hero-fade" aria-hidden="true" />
        <div className="container st-hero-inner">
          <div className="st-hero-copy fade-up">
            <span className="st-hero-eyebrow">New Season · Men&apos;s Edit</span>
            <h1>Style That Defines You.</h1>
            <p>
              Clean silhouettes, refined fabrics, and everyday essentials built
              for modern men.
            </p>
            <div className="st-hero-actions">
              <Link to="/products" className="btn btn-primary">
                Shop Collection <ArrowRightIcon />
              </Link>
              <Link
                to="/products?collection=new-arrivals"
                className="btn btn-ghost"
              >
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Department Strip (Matches Header: Top Wear · Bottom Wear · Footwear) */}
      <section className="st-dept-bar" aria-label="Shop by department">
        <div className="container st-dept-grid">
          {DEPARTMENTS.map((dept) => (
            <Link key={dept.index} to={dept.to} className="st-dept-tile">
              <div className="st-dept-top">
                <span className="st-dept-num">{dept.index}</span>
                <ArrowRightIcon />
              </div>
              <strong>{dept.title}</strong>
              <span className="st-dept-meta">{dept.meta}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. New Arrivals */}
      <section className="st-section st-bg-porcelain">
        <div className="container">
          <div className="section-header">
            <div className="section-header-copy">
              <span className="eyebrow">Just Dropped</span>
              <h2>New Arrivals</h2>
            </div>
            <Link to="/products?collection=new-arrivals" className="section-link">
              View All
            </Link>
          </div>

          {loading ? (
            <div className="page-loader">
              <Loader />
            </div>
          ) : error ? (
            <div className="pl-alert">{error}</div>
          ) : newArrivals.length === 0 ? (
            <div className="st-empty">
              <p>Fresh season pieces are arriving soon.</p>
              <Link to="/products" className="btn btn-outline">
                Open Shop
              </Link>
            </div>
          ) : (
            <ul className="st-product-grid">
              {newArrivals.map((product) => (
                <ProductCard key={product._id} value={product} />
              ))}
            </ul>
          )}
        </div>
      </section>

      {/* 4. Signature Editorial Spotlight */}
      <section className="st-spotlight" aria-label="The Signature Edit">
        <div className="container st-spotlight-grid">
          <div className="st-spotlight-media">
            <img
              src="/images/auth-editorial.jpg"
              alt="STYLIN emerald wool overcoat lookbook"
              loading="lazy"
            />
          </div>

          <div className="st-spotlight-copy">
            <span className="st-hero-eyebrow">The Signature Edit</span>
            <h2>Sharp Layers. Effortless Presence.</h2>
            <p>
              Discover structured outerwear, heavyweight tees, and tailored
              trousers designed to move seamlessly from weekday meetings to
              weekend evenings.
            </p>
            <div className="st-spotlight-actions">
              <Link to="/products?group=topwear" className="btn btn-forest">
                Explore Top Wear <ArrowRightIcon />
              </Link>
              <Link to="/products?group=bottomwear" className="btn btn-outline">
                Shop Bottom Wear
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Curated Collection (Trending / Best Sellers / All Pieces) */}
      <section className="st-section st-bg-white">
        <div className="container">
          <div className="st-curated-head">
            <div>
              <span className="eyebrow">Curated for You</span>
              <h2>The Edit</h2>
            </div>

            <div className="st-tabs" role="tablist" aria-label="Curated collections">
              {CURATED_TABS.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === t.id}
                  className={`st-tab ${activeTab === t.id ? "is-active" : ""}`}
                  onClick={() => setActiveTab(t.id)}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="page-loader">
              <Loader />
            </div>
          ) : curatedProducts.length === 0 ? (
            <div className="st-empty">
              <p>No pieces available in this edit yet.</p>
            </div>
          ) : (
            <ul className="st-product-grid">
              {curatedProducts.map((product) => (
                <ProductCard key={product._id} value={product} />
              ))}
            </ul>
          )}

          <div className="st-curated-foot">
            <Link to="/products" className="btn btn-outline">
              View Complete Catalog <ArrowRightIcon />
            </Link>
          </div>
        </div>
      </section>

      {/* 6. Minimal Service Promises */}
      <section className="st-promises" aria-label="Store services">
        <div className="container st-promises-grid">
          <div className="st-promise-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="1" y="3" width="15" height="13" />
              <polygon points="16 8 20 8 23 11 23 16 16 16 16 8" />
              <circle cx="5.5" cy="18.5" r="2.5" />
              <circle cx="18.5" cy="18.5" r="2.5" />
            </svg>
            <div>
              <strong>Free Express Shipping</strong>
              <span>Complimentary delivery on every order</span>
            </div>
          </div>

          <div className="st-promise-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
            <div>
              <strong>Easy 14-Day Returns</strong>
              <span>Simple exchanges on unworn pieces</span>
            </div>
          </div>

          <div className="st-promise-item">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
            </svg>
            <div>
              <strong>Secure Checkout</strong>
              <span>Protected UPI, Card &amp; COD payments</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
