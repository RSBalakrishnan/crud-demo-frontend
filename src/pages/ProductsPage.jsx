import React, { useCallback, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { api } from "../api";
import { useAuth } from "../auth";

export default function ProductsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const location = useLocation();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [pendingDelete, setPendingDelete] = useState(null);
  const [toast, setToast] = useState(location.state?.toast || "");

  const load = useCallback(async (term) => {
    setLoading(true);
    setError("");
    try {
      setProducts(await api.listProducts(term));
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => load(search), search ? 250 : 0);
    return () => clearTimeout(timer);
  }, [search, load]);

  // the toast arrives through the navigation state; clear it so a refresh does not show it again
  useEffect(() => {
    if (location.state?.toast) navigate(location.pathname, { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(""), 5000);
    return () => clearTimeout(timer);
  }, [toast]);

  async function confirmDelete() {
    const product = pendingDelete;
    try {
      await api.deleteProduct(product.id);
      setPendingDelete(null);
      setToast(`Product "${product.name}" deleted`);
      await load(search);
    } catch (e) {
      setPendingDelete(null);
      setError(e.message);
    }
  }

  return (
    <div className="card">
      <div className="page-head">
        <h1>Products</h1>
        {isAdmin && <Link to="/products/new" className="btn btn-primary" data-testid="add-product-button">Add product</Link>}
      </div>

      {!isAdmin && <p className="hint" data-testid="readonly-note">You have read-only access.</p>}
      {toast && <p className="toast" role="status" data-testid="toast">{toast}</p>}
      {error && <p className="form-error" role="alert" data-testid="products-error">{error}</p>}

      <input type="search" className="search" data-testid="search-input" placeholder="Search by name" value={search}
        onChange={(e) => setSearch(e.target.value)} aria-label="Search products" />

      {loading ? (
        <p data-testid="products-loading">Loading products...</p>
      ) : products.length === 0 ? (
        <p data-testid="products-empty">No products found.</p>
      ) : (
        <table data-testid="products-table">
          <thead>
            <tr><th>Name</th><th>Description</th><th className="num">Price</th><th className="num">Quantity</th>{isAdmin && <th>Actions</th>}</tr>
          </thead>
          <tbody>
            {products.map((p) => (
              <tr key={p.id} data-testid={`product-row-${p.id}`}>
                <td data-testid={`product-name-${p.id}`}>{p.name}</td>
                <td>{p.description}</td>
                <td className="num" data-testid={`product-price-${p.id}`}>${p.price.toFixed(2)}</td>
                <td className="num" data-testid={`product-quantity-${p.id}`}>{p.quantity}</td>
                {isAdmin && (
                  <td className="actions">
                    <Link to={`/products/${p.id}/edit`} className="btn btn-secondary" data-testid={`edit-product-${p.id}`}>Edit</Link>
                    <button type="button" className="btn btn-danger" data-testid={`delete-product-${p.id}`} onClick={() => setPendingDelete(p)}>Delete</button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pendingDelete && (
        <div className="overlay">
          <div className="dialog" role="dialog" aria-modal="true" data-testid="confirm-dialog">
            <p data-testid="confirm-text">Delete "{pendingDelete.name}"? This cannot be undone.</p>
            <div className="actions">
              <button type="button" className="btn btn-secondary" data-testid="cancel-delete" onClick={() => setPendingDelete(null)}>Cancel</button>
              <button type="button" className="btn btn-danger" data-testid="confirm-delete" onClick={confirmDelete}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
