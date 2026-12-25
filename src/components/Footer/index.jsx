import { useState } from "react";
import { Link } from "react-router-dom";
import "./index.css";

const Footer = () => {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="pl-footer">
      <div className="container">
        <div className="pl-footer-grid">
          <div className="pl-footer-brand">
            <Link to="/" className="pl-footer-wordmark">
              STYLIN
            </Link>
            <p className="pl-footer-tagline">Style That Defines You.</p>
            <p className="pl-footer-copy">
              Modern menswear rooted in precision tailoring, heavyweight fabrics,
              and timeless silhouettes built for everyday presence.
            </p>

            <form className="pl-newsletter" onSubmit={handleSubscribe}>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setSubscribed(false);
                }}
                placeholder="Enter email for private drops"
                aria-label="Email address for newsletter"
              />
              <button type="submit">Join</button>
            </form>
            {subscribed && (
              <p className="pl-newsletter-confirm">
                Thank you. You&apos;re on the STYLIN dispatch list.
              </p>
            )}
          </div>

          <div className="pl-footer-col">
            <h4>Shop</h4>
            <ul>
              <li>
                <Link to="/products">All Products</Link>
              </li>
              <li>
                <Link to="/products?group=topwear">Top Wear</Link>
              </li>
              <li>
                <Link to="/products?group=bottomwear">Bottom Wear</Link>
              </li>
              <li>
                <Link to="/products?group=footwear">Footwear</Link>
              </li>
            </ul>
          </div>

          <div className="pl-footer-col">
            <h4>Collections</h4>
            <ul>
              <li>
                <Link to="/products?collection=new-arrivals">New Arrivals</Link>
              </li>
              <li>
                <Link to="/products?collection=trending">Trending</Link>
              </li>
              <li>
                <Link to="/products?collection=bestsellers">Best Sellers</Link>
              </li>
              <li>
                <Link to="/products?category=Accessories">Accessories</Link>
              </li>
            </ul>
          </div>

          <div className="pl-footer-col">
            <h4>Client Care</h4>
            <ul>
              <li>
                <Link to="/wishlist">Saved Wishlist</Link>
              </li>
              <li>
                <Link to="/cart">Shopping Bag</Link>
              </li>
              <li>
                <Link to="/profile">Account &amp; Orders</Link>
              </li>
              <li>
                <Link to="/login">Sign In</Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pl-footer-bottom">
          <span>© {new Date().getFullYear()} STYLIN. All rights reserved.</span>
          <span>Casual · Streetwear · Formal · Modern Essentials</span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
