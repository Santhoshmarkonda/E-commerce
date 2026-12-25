import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCart } from "../../context/CartContext";
import { useWishlist } from "../../context/WishlistContext";
import { formatPrice } from "../../services/api";
import { HeartIcon } from "../Header/icons";
import "./index.css";

const ProductCard = ({ value }) => {
  const {
    _id,
    title,
    price,
    originalPrice,
    brand,
    thumbnail,
    rating = 0,
    stock = 0,
    sizes = [],
    isNewArrival,
    isTrending,
    isBestSeller,
  } = value;

  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const [addedFlash, setAddedFlash] = useState(false);
  const [wishBusy, setWishBusy] = useState(false);

  const saved = isInWishlist(_id);
  const outOfStock = Number(stock) === 0;
  const availableSizes = Array.isArray(sizes) && sizes.length > 0 ? sizes : ["S", "M", "L", "XL"];
  const defaultSize = availableSizes[0];

  const currentPrice = Number(price || 0);
  const comparePrice = Number(originalPrice || 0);
  const discountPercent =
    comparePrice > currentPrice && comparePrice > 0
      ? Math.round(((comparePrice - currentPrice) / comparePrice) * 100)
      : 0;

  const badgeText = outOfStock
    ? "Sold Out"
    : isBestSeller
      ? "Best Seller"
      : isTrending
        ? "Trending"
        : isNewArrival
          ? "New"
          : null;

  const handleAddSize = (e, size) => {
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    addToCart(value, size, 1);
    setAddedFlash(true);
    setTimeout(() => setAddedFlash(false), 1200);
  };

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (wishBusy) return;
    setWishBusy(true);
    try {
      const result = await toggleWishlist(value);
      if (result?.requiresAuth) {
        navigate("/login", { state: { from: `/products/${_id}` } });
      }
    } catch (error) {
      console.error("Wishlist error:", error);
    } finally {
      setWishBusy(false);
    }
  };

  return (
    <li className="fc-card">
      <div className="fc-media">
        <Link to={`/products/${_id}`} className="fc-media-link">
          <img src={thumbnail} alt={title} loading="lazy" />
        </Link>

        {badgeText && (
          <span
            className={`fc-badge ${
              outOfStock
                ? "fc-badge-sold"
                : isBestSeller
                  ? "fc-badge-dark"
                  : "fc-badge-emerald"
            }`}
          >
            {badgeText}
          </span>
        )}

        <button
          type="button"
          className={`fc-wish ${saved ? "is-saved" : ""}`}
          onClick={handleWishlist}
          aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}
          disabled={wishBusy}
        >
          <HeartIcon filled={saved} />
        </button>

        {Number(rating) > 0 && (
          <span className="fc-rating" aria-label={`Rated ${Number(rating).toFixed(1)} out of 5`}>
            <span>{Number(rating).toFixed(1)}</span>
            <span className="fc-rating-star" aria-hidden="true">★</span>
          </span>
        )}

        {/* Fashion-app style hover quick-size bar (desktop) */}
        {!outOfStock && (
          <div className="fc-size-bar">
            <span className="fc-size-bar-label">
              {addedFlash ? "Added to Bag" : "Quick Add"}
            </span>
            <div className="fc-size-list">
              {availableSizes.slice(0, 5).map((size) => (
                <button
                  key={size}
                  type="button"
                  onClick={(e) => handleAddSize(e, size)}
                  aria-label={`Add size ${size} to bag`}
                >
                  {size}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fc-body">
        <Link to={`/products/${_id}`} className="fc-text-link">
          <span className="fc-brand">{brand || "STYLIN"}</span>
          <h3 className="fc-title">{title}</h3>
        </Link>

        <div className="fc-price-row">
          <span className="fc-price">{formatPrice(currentPrice)}</span>
          {discountPercent > 0 && (
            <>
              <span className="fc-compare">{formatPrice(comparePrice)}</span>
              <span className="fc-discount">({discountPercent}% OFF)</span>
            </>
          )}
        </div>

        <div className="fc-foot">
          <span className="fc-sizes-hint">
            {outOfStock
              ? "Out of stock"
              : `Sizes: ${availableSizes.slice(0, 4).join(" · ")}`}
          </span>
          <button
            type="button"
            className="fc-mobile-add"
            disabled={outOfStock}
            onClick={(e) => handleAddSize(e, defaultSize)}
          >
            {outOfStock ? "Sold Out" : addedFlash ? "Added" : "+ Bag"}
          </button>
        </div>
      </div>
    </li>
  );
};

export default ProductCard;
