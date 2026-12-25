# STYLIN — Men's Fashion Frontend

Modern, minimalist men's fashion storefront built with **React 19**, **Vite 8**, **React Router 7**, and **Context API**, connected to the STYLIN Node.js/Express/MongoDB backend.

> **Style That Defines You.**

---

## Features

- **Home Page:** Clean split hero, single-row category links, and tabbed product showcase (`Featured`, `New Arrivals`, `Trending`, `Best Sellers`).
- **Catalog & Categories:** Filter across 8 menswear categories (`T-Shirts`, `Shirts`, `Jeans`, `Trousers`, `Jackets`, `Hoodies`, `Shoes`, `Accessories`), search, sort, and quick-add to bag.
- **Product Details:** Multi-image gallery, size selector, stock availability indicator, quantity stepper, wishlist toggle, and related pieces.
- **Shopping Cart & Checkout:** Guest cart merges into the user's saved DB cart on login; size-aware quantities, shipping/payment form (`COD`, `UPI`, `CARD`), and order confirmation screen.
- **Wishlist & Profile:** Persistent saved items, editable profile/address details, and order history.
- **Auth & RBAC:** JWT-backed login/register with protected routes for `CUSTOMER`, `STAFF`, and `ADMIN`.
- **Operations Dashboard (`/admin`):** Overview KPIs, category sales breakdown, product CRUD, inventory stock updates, order fulfillment, and user role management (`ADMIN`).

---

## Tech Stack

- **React 19** + **Vite 8**
- **React Router 7**
- **Context API** (`AuthContext`, `CartContext`, `WishlistContext`)
- **CSS Custom Properties** (`Porcelain #FAFAF8`, `Linen #F2EFE9`, `Obsidian #111315`, `Deep Emerald #1B3B36`, `Stone #E2DDD4`, `White #FFFFFF`)

---

## Routes

| Route | Access | Description |
| --- | --- | --- |
| `/` | Public | Editorial Home Page |
| `/products` | Public | Catalog with search, category, collection & sort |
| `/products/:id` | Public | Product Details & related pieces |
| `/cart` | Public / Checkout requires login | Shopping bag & checkout |
| `/login` | Guest only | Sign in |
| `/register` | Guest only | Create account |
| `/wishlist` | Authenticated | Saved wishlist |
| `/profile` | Authenticated | Profile details & order history |
| `/admin` | `STAFF` / `ADMIN` | Operations & Admin Dashboard |

---

## Environment Variables

Create `.env` in `FrontEnd/` when deploying:

```env
VITE_API_BASE_URL=https://your-backend-url.com/api
```

Defaults to `http://localhost:5000/api` for local development.

---

## Scripts

```bash
cd FrontEnd
npm install
npm run dev      # Development server
npm run lint     # ESLint check
npm run build    # Production build
npm run preview  # Preview production build
```
