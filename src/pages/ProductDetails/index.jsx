import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import Loader from "../../components/Loader";
import ProductCard from "../../components/ProductCard";
import { HeartIcon, CheckIcon } from "../../components/Header/icons";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatPrice, getProductById, getProducts } from "../../services/api";
import { getGroupForCategory } from "../../constants/categories";

import "./index.css";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [selectedImage, setSelectedImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [added, setAdded] = useState(false);
  const [wishMsg, setWishMsg] = useState("");

  useEffect(() => {
    let active = true;
    const loadProduct = async () => {
      setLoading(true);
      setAdded(false);
      setWishMsg("");
      setQuantity(1);
      try {
        const data = await getProductById(id);
        if (!active) return;
        setProduct(data);
        setSelectedImage(data.thumbnail || "");
        const defaultSizes =
          Array.isArray(data.sizes) && data.sizes.length > 0
            ? data.sizes
            : ["S", "M", "L", "XL"];
        setSelectedSize(defaultSizes[0]);

        const all = await getProducts().catch(() => []);
        if (!active) return;
        const rel = (Array.isArray(all) ? all : [])
          .filter((p) => p._id !== data._id && p.category === data.category)
          .slice(0, 4);
        if (rel.length < 4) {
          const fallback = (Array.isArray(all) ? all : [])
            .filter((p) => p._id !== data._id && !rel.some((r) => r._id === p._id))
            .slice(0, 4 - rel.length);
          setRelated([...rel, ...fallback]);
        } else {
          setRelated(rel);
        }
      } catch {
        if (active) setProduct(null);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadProduct();
    window.scrollTo({ top: 0, behavior: "smooth" });
    return () => {
      active = false;
    };
  }, [id]);

  const gallery = useMemo(() => {
    if (!product) return [];
    const list = [product.thumbnail, ...(Array.isArray(product.images) ? product.images : [])];
    return [...new Set(list.filter(Boolean))];
  }, [product]);

  const sizes = useMemo(() => {
    if (product && Array.isArray(product.sizes) && product.sizes.length > 0) {
      return product.sizes;
    }
    return ["S", "M", "L", "XL"];
  }, [product]);

  const handleAddToCart = () => {
    if (!product || Number(product.stock) === 0) return;
    addToCart(product, selectedSize, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    try {
      const result = await toggleWishlist(product);
      if (result?.requiresAuth) {
        navigate("/login", { state: { from: `/products/${product._id}` } });
        return;
      }
      setWishMsg(result.added ? "Saved to your wishlist." : "Removed from wishlist.");
      setTimeout(() => setWishMsg(""), 2000);
    } catch (error) {
      setWishMsg(error.message || "Could not update wishlist.");
    }
  };

  if (loading) {
    return (
      <div className="container page-loader">
        <Loader />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container pl-detail-missing">
        <span className="eyebrow">Not Found</span>
        <h1>This piece is no longer available.</h1>
        <p>Explore the latest STYLIN arrivals across our collection.</p>
        <Link to="/products" className="btn btn-primary">
          Back to Shop
        </Link>
      </div>
    );
  }

  const outOfStock = Number(product.stock) === 0;
  const lowStock = Number(product.stock) > 0 && Number(product.stock) <= 5;
  const saved = isInWishlist(product._id);
  const dept = getGroupForCategory(product.category);

  return (
    <div className="container pl-detail-page">
      <nav className="pl-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        {dept && (
          <>
            <Link to={`/products?group=${dept.key}`}>{dept.label}</Link>
            <span>/</span>
          </>
        )}
        <Link to={`/products?category=${encodeURIComponent(product.category)}`}>
          {product.category}
        </Link>
        <span>/</span>
        <span>{product.title}</span>
      </nav>

      <div className="pl-detail-grid">
        {/* Gallery */}
        <div className="pl-gallery">
          <div className="pl-gallery-main">
            <img src={selectedImage || product.thumbnail} alt={product.title} />
          </div>
          {gallery.length > 1 && (
            <div className="pl-gallery-thumbs">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  className={`pl-thumb ${selectedImage === imgUrl ? "is-active" : ""}`}
                  onClick={() => setSelectedImage(imgUrl)}
                  aria-label={`View image ${idx + 1}`}
                >
                  <img src={imgUrl} alt={`${product.title} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info & Purchase Panel */}
        <div className="pl-detail-panel">
          <div className="pl-detail-head">
            <span className="eyebrow">{product.brand || "STYLIN"} · {product.category}</span>
            <h1>{product.title}</h1>
            <div className="pl-detail-price-row">
              <span className="pl-detail-price">{formatPrice(product.price)}</span>
              {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                <span className="pl-detail-compare">{formatPrice(product.originalPrice)}</span>
              )}
            </div>
          </div>

          <div className="pl-stock-row">
            <span
              className={`pl-stock-indicator ${
                outOfStock ? "is-out" : lowStock ? "is-low" : "is-in"
              }`}
            >
              {outOfStock
                ? "Out of Stock"
                : lowStock
                  ? `Only ${product.stock} left in stock`
                  : "In Stock · Ready to dispatch"}
            </span>
            {Number(product.rating) > 0 && (
              <span className="pl-rating-text">★ {Number(product.rating).toFixed(1)}</span>
            )}
          </div>

          <p className="pl-detail-desc">{product.description}</p>

          {/* Size Selector */}
          <div className="pl-option-block">
            <div className="pl-option-label">
              <span>Select Size</span>
              <strong>{selectedSize}</strong>
            </div>
            <div className="pl-size-grid">
              {sizes.map((size) => (
                <button
                  key={size}
                  type="button"
                  className={`pl-size-btn ${selectedSize === size ? "is-selected" : ""}`}
                  onClick={() => setSelectedSize(size)}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          <div className="pl-option-block">
            <span className="pl-option-label">Quantity</span>
            <div className="qty-stepper">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                disabled={outOfStock || quantity <= 1}
                aria-label="Decrease quantity"
              >
                −
              </button>
              <span>{quantity}</span>
              <button
                type="button"
                onClick={() =>
                  setQuantity((q) => Math.min(Math.max(1, product.stock || 99), q + 1))
                }
                disabled={outOfStock || (product.stock > 0 && quantity >= product.stock)}
                aria-label="Increase quantity"
              >
                +
              </button>
            </div>
          </div>

          {/* Actions */}
          <div className="pl-detail-actions">
            <button
              type="button"
              className={`btn ${added ? "btn-forest" : "btn-primary"} pl-add-btn`}
              disabled={outOfStock}
              onClick={handleAddToCart}
            >
              {outOfStock ? (
                "Sold Out"
              ) : added ? (
                <>
                  <CheckIcon /> Added to Bag
                </>
              ) : (
                `Add to Cart — ${formatPrice(Number(product.price) * quantity)}`
              )}
            </button>

            <button
              type="button"
              className={`btn ${saved ? "btn-forest" : "btn-outline"} pl-wish-btn`}
              onClick={handleToggleWishlist}
              aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
            >
              <HeartIcon filled={saved} />
              <span>{saved ? "Saved" : "Wishlist"}</span>
            </button>
          </div>

          {wishMsg && <div className="pl-alert pl-alert-success">{wishMsg}</div>}

          <div className="pl-detail-specs">
            <div>
              <span>Shipping</span>
              <strong>Complimentary Express Delivery</strong>
            </div>
            <div>
              <span>Returns</span>
              <strong>14-day unworn exchange or refund</strong>
            </div>
            <div>
              <span>Palette Care</span>
              <strong>Crafted in enduring natural fibers</strong>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="pl-related-section">
          <div className="section-header">
            <div className="section-header-copy">
              <span className="eyebrow">Complete The Look</span>
              <h2>Related Pieces</h2>
            </div>
            <Link to="/products" className="section-link">
              View All
            </Link>
          </div>

          <ul className="pl-related-grid">
            {related.map((item) => (
              <ProductCard key={item._id} value={item} />
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};

export default ProductDetails;
