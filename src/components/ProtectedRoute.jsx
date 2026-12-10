import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth";

/** Needs a signed-in user; with adminOnly it also needs the ADMIN role (a USER sees a clear "no permission" message). */
export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <p data-testid="loading">Loading...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (adminOnly && user.role !== "ADMIN") {
    return (
      <div className="card" data-testid="forbidden-message" role="alert">
        <h1>Access denied</h1>
        <p>You do not have permission to view this page.</p>
      </div>
    );
  }
  return children;
}
