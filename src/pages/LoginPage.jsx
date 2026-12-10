import React, { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/products" replace />;

  async function onSubmit(event) {
    event.preventDefault();
    const found = {};
    if (!email.trim()) found.email = "Email is required";
    if (!password) found.password = "Password is required";
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(location.state?.from || "/products", { replace: true });
    } catch (err) {
      setServerError(err.status === 401 ? "Invalid email or password" : err.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="login-wrap">
      <form className="card login-card" onSubmit={onSubmit} noValidate data-testid="login-form">
        <h1>Sign in</h1>

        <label htmlFor="email">Email</label>
        <input id="email" type="email" data-testid="login-email" value={email} autoComplete="username"
          onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
        {errors.email && <p className="field-error" role="alert" data-testid="error-email">{errors.email}</p>}

        <label htmlFor="password">Password</label>
        <input id="password" type="password" data-testid="login-password" value={password} autoComplete="current-password"
          onChange={(e) => setPassword(e.target.value)} placeholder="Your password" />
        {errors.password && <p className="field-error" role="alert" data-testid="error-password">{errors.password}</p>}

        {serverError && <p className="form-error" role="alert" data-testid="login-error">{serverError}</p>}

        <button type="submit" className="btn btn-primary" data-testid="login-submit" disabled={submitting}>
          {submitting ? "Signing in..." : "Sign in"}
        </button>

        <p className="hint" data-testid="demo-hint">
          Demo accounts: admin@example.com / Admin@123 (admin), user@example.com / User@123 (read-only).
        </p>
      </form>
    </div>
  );
}
