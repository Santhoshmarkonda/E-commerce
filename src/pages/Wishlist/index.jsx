import { Link } from "react-router-dom";
import Loader from "../../components/Loader";
import { useWishlist } from "../../context/WishlistContext";
import { useCart } from "../../context/CartContext";
import { formatPrice } from "../../services/api";
import { TrashIcon } from "../../components/Header/icons";
import "./index.css";

const Wishlist = () => {
  const { wishlistItems, wishlistLoading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  const handleMoveToCart = (product) => {
    const size =
      Array.isArray(product.sizes) && product.sizes.length > 0
        ? product.sizes[0]
        : "M";
    addToCart(product, size, 1);
  };

  return (
    <div className="container pl-wish-page">
      <div className="page-intro">
        <span className="eyebrow">Saved Edit</span>
        <h1>Wishlist</h1>
        <p>Pieces you have curated for your next wardrobe update.</p>
      </div>

      {wishlistLoading ? (
        <div className="page-loader">
          <Loader />
        </div>
      ) : wishlistItems.length === 0 ? (
        <div className="pl-wish-empty">
          <span className="eyebrow">Nothing Saved</span>
          <h2>Your wishlist is empty.</h2>
          <p>Save your favorite silhouettes while browsing to revisit them anytime.</p>
          <Link to="/products" className="btn btn-primary">
            Explore Collection
          </Link>
        </div>
      ) : (
        <div className="pl-wish-grid">
          {wishlistItems.map((product) => {
            const outOfStock = Number(product.stock) === 0;
            return (
              <article key={product._id} className="pl-wish-card">
                <Link to={`/products/${product._id}`} className="pl-wish-media">
                  <img src={product.thumbnail} alt={product.title} />
                </Link>

                <div className="pl-wish-body">
                  <span className="pl-wish-brand">
                    {product.brand || "STYLIN"} · {product.category}
                  </span>
                  <Link to={`/products/${product._id}`} className="pl-wish-title">
                    {product.title}
                  </Link>
                  <strong className="pl-wish-price">{formatPrice(product.price)}</strong>

                  <div className="pl-wish-actions">
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={outOfStock}
                      onClick={() => handleMoveToCart(product)}
                    >
                      {outOfStock ? "Sold Out" : "Add to Cart"}
                    </button>
                    <button
                      type="button"
                      className="pl-wish-remove"
                      onClick={() => removeFromWishlist(product._id)}
                      aria-label={`Remove ${product.title} from wishlist`}
                    >
                      <TrashIcon />
                      <span>Remove</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Wishlist;
