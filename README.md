# CRUD Demo - Frontend (React + Vite)

A small product manager with two roles. It needs the backend running (see `../backend`).

| Role | Sees |
|---|---|
| `ADMIN` | product list with **Add**, **Edit**, **Delete** |
| `USER`  | product list only (a "read-only access" note; the add/edit pages say "Access denied") |

Demo accounts: `admin@example.com` / `Admin@123`, `user@example.com` / `User@123`.

## Run

```powershell
cd frontend
npm install
npm run dev
```

App: http://localhost:5180  (the API is expected at http://localhost:9000; override with `VITE_API_URL`, see `.env.example`).

## Pages

| Route | Who | What |
|---|---|---|
| `/login` | anyone | email + password sign-in |
| `/products` | signed in | list, search by name, delete (admin) |
| `/products/new` | ADMIN | add a product |
| `/products/:id/edit` | ADMIN | edit a product |

## Test ids

Every interactive element has a stable `data-testid`, for example: `login-email`, `login-password`, `login-submit`, `login-error`,
`add-product-button`, `search-input`, `products-table`, `product-row-<id>`, `edit-product-<id>`, `delete-product-<id>`,
`confirm-delete`, `product-name`, `product-price`, `product-quantity`, `product-save`, `error-name`, `form-error`, `toast`,
`role-badge`, `logout-button`. Validation and server errors use `role="alert"`.
