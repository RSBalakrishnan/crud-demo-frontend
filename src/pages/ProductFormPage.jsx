import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";

const EMPTY = { name: "", description: "", price: "", quantity: "" };

function validate(v) {
  const e = {};
  if (!v.name.trim()) e.name = "Name is required";
  else if (v.name.trim().length > 100) e.name = "Name must be at most 100 characters";

  if (v.price === "" || Number.isNaN(Number(v.price))) e.price = "Price is required";
  else if (Number(v.price) < 0) e.price = "Price must be 0 or more";

  if (v.quantity === "") e.quantity = "Quantity is required";
  else if (!Number.isInteger(Number(v.quantity)) || Number(v.quantity) < 0) e.quantity = "Quantity must be a whole number, 0 or more";

  if (v.description.length > 500) e.description = "Description must be at most 500 characters";
  return e;
}

export default function ProductFormPage() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();

  const [values, setValues] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(editing);
  const [notFound, setNotFound] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!editing) return;
    let cancelled = false;
    api.getProduct(id)
      .then((p) => !cancelled && setValues({ name: p.name, description: p.description || "", price: String(p.price), quantity: String(p.quantity) }))
      .catch((e) => { if (!cancelled) { if (e.status === 404) setNotFound(true); else setServerError(e.message); } })
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [editing, id]);

  const set = (field) => (event) => setValues((v) => ({ ...v, [field]: event.target.value }));

  async function onSubmit(event) {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setServerError("");
    if (Object.keys(found).length) return;

    const body = { name: values.name.trim(), description: values.description, price: Number(values.price), quantity: Number(values.quantity) };
    setSaving(true);
    try {
      if (editing) await api.updateProduct(id, body);
      else await api.createProduct(body);
      navigate("/products", { state: { toast: editing ? `Product "${body.name}" updated` : `Product "${body.name}" created` } });
    } catch (e) {
      setServerError(e.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <p data-testid="loading">Loading...</p>;
  if (notFound) {
    return (
      <div className="card" data-testid="not-found-message" role="alert">
        <h1>Product not found</h1>
        <p><Link to="/products">Back to products</Link></p>
      </div>
    );
  }

  return (
    <form className="card form-card" onSubmit={onSubmit} noValidate data-testid="product-form">
      <h1>{editing ? "Edit product" : "Add product"}</h1>

      <label htmlFor="name">Name</label>
      <input id="name" data-testid="product-name" value={values.name} onChange={set("name")} maxLength={200} />
      {errors.name && <p className="field-error" role="alert" data-testid="error-name">{errors.name}</p>}

      <label htmlFor="description">Description</label>
      <textarea id="description" data-testid="product-description" rows={3} value={values.description} onChange={set("description")} />
      {errors.description && <p className="field-error" role="alert" data-testid="error-description">{errors.description}</p>}

      <label htmlFor="price">Price</label>
      <input id="price" type="number" step="0.01" data-testid="product-price" value={values.price} onChange={set("price")} />
      {errors.price && <p className="field-error" role="alert" data-testid="error-price">{errors.price}</p>}

      <label htmlFor="quantity">Quantity</label>
      <input id="quantity" type="number" step="1" data-testid="product-quantity" value={values.quantity} onChange={set("quantity")} />
      {errors.quantity && <p className="field-error" role="alert" data-testid="error-quantity">{errors.quantity}</p>}

      {serverError && <p className="form-error" role="alert" data-testid="form-error">{serverError}</p>}

      <div className="actions">
        <Link to="/products" className="btn btn-secondary" data-testid="product-cancel">Cancel</Link>
        <button type="submit" className="btn btn-primary" data-testid="product-save" disabled={saving}>
          {saving ? "Saving..." : "Save"}
        </button>
      </div>
    </form>
  );
}
