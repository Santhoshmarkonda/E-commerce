import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "../Login/index.css";

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }
    if (form.password !== form.confirm) {
      setError("Passwords do not match");
      return;
    }

    setBusy(true);
    try {
      await register({
        name: form.name,
        email: form.email,
        password: form.password,
      });
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="pl-auth-page">
      <div className="pl-auth-visual">
        <img
          src="/images/auth-editorial.jpg"
          alt="STYLIN menswear lookbook"
        />
        <div className="pl-auth-shade" />
        <div className="pl-auth-visual-copy">
          <Link to="/" className="pl-auth-brand">
            STYLIN
          </Link>
          <span className="pl-auth-tagline">Style That Defines You.</span>
          <h2>Join The House.</h2>
          <p>
            Create your account for faster checkout, persistent wishlists, and
            full order tracking.
          </p>
        </div>
      </div>

      <div className="pl-auth-panel">
        <div className="pl-auth-card fade-up">
          <Link to="/" className="pl-auth-mobile-brand">
            STYLIN
          </Link>
          <span className="eyebrow">Create Account</span>
          <h1>Register</h1>
          <p className="pl-auth-sub">Begin building your STYLIN wardrobe.</p>

          {error && <div className="pl-alert">{error}</div>}

          <form className="pl-auth-form" onSubmit={onSubmit}>
            <label>
              <span>Full Name</span>
              <input
                name="name"
                required
                placeholder="Your full name"
                value={form.name}
                onChange={onChange}
                autoComplete="name"
              />
            </label>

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
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={onChange}
                autoComplete="new-password"
              />
            </label>

            <label>
              <span>Confirm Password</span>
              <input
                name="confirm"
                type="password"
                required
                placeholder="Repeat password"
                value={form.confirm}
                onChange={onChange}
                autoComplete="new-password"
              />
            </label>

            <button type="submit" className="btn btn-primary pl-auth-submit" disabled={busy}>
              {busy ? "Creating Account..." : "Create Account"}
            </button>
          </form>

          <p className="pl-auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
