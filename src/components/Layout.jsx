import React from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../auth";

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="app">
      <header className="topbar">
        <Link to="/products" className="brand" data-testid="brand">Product Manager</Link>
        {user && (
          <div className="user-box">
            <span data-testid="nav-user">{user.full_name}</span>
            <span data-testid="role-badge" className={`badge badge-${user.role.toLowerCase()}`}>{user.role}</span>
            <button type="button" data-testid="logout-button" className="btn btn-secondary" onClick={() => { logout(); navigate("/login"); }}>
              Log out
            </button>
          </div>
        )}
      </header>
      <main className="content"><Outlet /></main>
    </div>
  );
}
