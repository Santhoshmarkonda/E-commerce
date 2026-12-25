import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./index.css";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || "/";

  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login({ email: form.email, password: form.password });
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message || "Invalid email or password");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pl-auth-page">
      <div className="pl-auth-visual">
        <img
          src="/images/auth-editorial.jpg"
          alt="STYLIN editorial portrait"
        />
        <div className="pl-auth-shade" />
        <div className="pl-auth-visual-copy">
          <Link to="/" className="pl-auth-brand">
            STYLIN
          </Link>
          <span className="pl-auth-tagline">Style That Defines You.</span>
          <h2>Welcome Back.</h2>
          <p>Sign in to access your saved wardrobe, orders, and personal profile.</p>
        </div>
      </div>

      <div className="pl-auth-panel">
        <div className="pl-auth-card fade-up">
          <Link to="/" className="pl-auth-mobile-brand">
            STYLIN
          </Link>
          <span className="eyebrow">Member Access</span>
          <h1>Sign In</h1>
          <p className="pl-auth-sub">Enter your email and password to continue.</p>

          {error && <div className="pl-alert">{error}</div>}

          <form className="pl-auth-form" onSubmit={onSubmit}>
            <label>
              <span>Email Address</span>
              <input
                name="email"
                type="email"
                required
                placeholder="you@example.com"
                value={form.email}
                onChange={onChange}
                autoComplete="email"
              />
            </label>

            <label>
              <span>Password</span>
              <input
                name="password"
                type="password"
                required
                placeholder="Enter your password"
                value={form.password}
                onChange={onChange}
                autoComplete="current-password"
              />
            </label>

            <button type="submit" className="btn btn-primary pl-auth-submit" disabled={busy}>
              {busy ? "Signing In..." : "Sign In"}
            </button>
          </form>

          <p className="pl-auth-switch">
            New to STYLIN? <Link to="/register">Create an account</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
