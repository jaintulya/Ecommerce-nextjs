# NovaMarket — Full-Stack Next.js E-Commerce Store & Admin Panel

A full-stack e-commerce web application built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS**, **MongoDB & Mongoose**, **Auth.js (NextAuth v5)**, **Zustand**, **React Hook Form**, and **Zod**.

---

## Features

### Storefront (Customer Side)
- **Home Page (`/`)**: Hero showcase, live department cards with product counts, top-rated featured products, and new arrivals (ISR 60s).
- **Catalog & Filtering (`/products`, `/products/[id]`)**: Server-side pagination, search, sorting (featured, newest, price asc/desc, rating), department/subcategory/brand/price filters, and product detail pages with variants, stock availability, specifications, Suspense-wrapped related items, and verified customer reviews.
- **Category Browsing (`/categories`, `/categories/[...slug]`)**: Dynamic nested department and subcategory product pages backed by MongoDB.
- **Persistent Cart (`/cart`)**: Guest cart stored in `localStorage` via Zustand (`persist` middleware) with hydration-safe navbar badges; automatically merges with the MongoDB `Cart` collection on login and clears locally on logout.
- **Wishlist (`/wishlist`)**: Save/remove products across product cards and detail pages with database synchronization for authenticated users.
- **Cash on Delivery Checkout (`/checkout`)**: Protected route using React Hook Form + Zod; server-side cart lookup, live stock validation & deduction, server-computed totals, and order confirmation page (`/orders/[id]/success`).
- **Order Tracking & Self-Service (`/orders`, `/orders/[id]`)**: Filterable order history, audit timeline (`statusHistory`), self-service order cancellation (`PENDING` / `CONFIRMED`), and 7-day post-delivery return requests (`DELIVERED` → `RETURN_REQUESTED`).
- **Verified Buyer Reviews**: Only users with a `DELIVERED` order containing the product can publish, edit, or delete a review (one per user per product, recalculating product `rating` and `numReviews`).

### Admin Panel (`/admin`)
- **Visually Distinct Admin Workspace**: Dedicated dark-slate sidebar and header accessible only to authenticated `ADMIN` users (guests redirect to `/login`; standard `USER` accounts see a `403 Access Denied` screen; all actions and API handlers re-verify `ADMIN` role server-side).
- **Dashboard (`/admin`)**: MongoDB aggregation-powered order status counts, **RevenueEntry ledger** stats (Today, Yesterday, This Week, Last Week, This Month, Total Net Revenue), 7-day revenue trend chart, recent orders table, and low-stock alerts.
- **Order Management (`/admin/orders`, `/admin/orders/[id]`)**: Defaults to `PENDING` orders with status tabs, search by order number or customer email, pagination, full status history, and controlled transition buttons enforced by the shared state machine.
- **Product CRUD (`/admin/products`, `/admin/products/new`, `/admin/products/[id]/edit`)**: Search, category filter, pagination, React Hook Form + Zod Add Product form, `.bind(null, id)` Edit Product form, soft-delete/archive protection when products appear in past orders, active/archived toggling, and on-demand cache revalidation.
- **Users & Reviews (`/admin/users`, `/admin/reviews`)**: Customer directory with order counts/spend and review moderation with automatic rating recalculation.

---

## Technology Stack

| Area | Technology |
| --- | --- |
| Framework | Next.js 16.4 (App Router), React 19, TypeScript, Tailwind CSS v4 |
| Database | MongoDB with Mongoose |
| Authentication | Auth.js (`next-auth@5.0.0-beta`) — Credentials (bcryptjs) + Google OAuth |
| Client State | Zustand (with `persist` middleware for `localStorage`) |
| Forms & Validation | React Hook Form, `@hookform/resolvers`, Zod, Server Actions |
| Backend APIs | Server Actions & App Router Route Handlers + Shared Service Layer |

---

## Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env.local` and provide your local/deployment values (never commit `.env.local`):

| Variable | Purpose |
| --- | --- |
| `STORE_NAME` | Store display name on the server |
| `NEXT_PUBLIC_STORE_NAME` | Store display name in client UI |
| `MONGODB_URI` | MongoDB connection string (local or MongoDB Atlas) |
| `AUTH_SECRET` | Random 32-byte secret for signing Auth.js JWT sessions |
| `AUTH_TRUST_HOST` | Set `true` behind proxies / localhost |
| `AUTH_GOOGLE_ID` | Optional Google OAuth Client ID |
| `AUTH_GOOGLE_SECRET` | Optional Google OAuth Client Secret |
| `SEED_ADMIN_EMAIL` | Email for seeded admin user |
| `SEED_ADMIN_PASSWORD` | Password for seeded admin user |

### 3. Seed MongoDB
Run the idempotent seed script to import all 6,101 products from `server/data/product.json` and create the initial Admin and demo Customer accounts:
```bash
npm run seed
```
*(Pass `--reset` if you want to clear and re-insert products: `npm run seed -- --reset`.)*

### 4. Run Development or Production Build
```bash
npm run dev
# or verify production build
npm run build
npm run start
```

---

## Test Accounts (For Evaluation)

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@novamarket.dev` | `Admin@1234` |
| **Customer** | `customer@novamarket.dev` | `Customer@1234` |

*(No self-service UI exists to elevate a `USER` to `ADMIN`. Admin accounts are provisioned via `scripts/seed.ts` or directly in MongoDB.)*

---

## Order Status Transition Table

Defined once in `src/lib/order-status.ts` and enforced both in UI controls and server-side services/actions/Route Handlers:

| From | To | Allowed Role(s) | Notes & Side Effects |
| --- | --- | --- | --- |
| `PENDING` | `CONFIRMED` | `ADMIN` | Order accepted for fulfillment |
| `PENDING` | `REJECTED` | `ADMIN` | Reason required; **restores product stock** |
| `PENDING` | `CANCELLED` | `USER`, `ADMIN` | Reason required; **restores product stock** |
| `CONFIRMED` | `SHIPPED` | `ADMIN` | Order handed over to courier |
| `CONFIRMED` | `REJECTED` | `ADMIN` | Reason required; **restores product stock** |
| `CONFIRMED` | `CANCELLED` | `USER`, `ADMIN` | Reason required; **restores product stock** |
| `SHIPPED` | `DELIVERED` | `ADMIN` | Sets `deliveredAt`; **creates `SALE` `+total` `RevenueEntry`** |
| `DELIVERED` | `RETURN_REQUESTED` | `USER` | Allowed within **7 days** of `deliveredAt`; reason required |
| `RETURN_REQUESTED` | `RETURNED` | `ADMIN` | **Restores product stock**; **creates `REFUND` `-total` `RevenueEntry`** |
| `RETURN_REQUESTED` | `RETURN_REJECTED` | `ADMIN` | Reason required |

**Terminal statuses** (no further transitions allowed): `CANCELLED`, `REJECTED`, `RETURNED`, `RETURN_REJECTED`.

---

## Revenue Ledger Rules

All financial metrics on `/admin` and `/api/admin/stats` are aggregated from the `RevenueEntry` collection (`src/lib/services/stats.service.ts` + `src/lib/date-ranges.ts`):

- **Cash on Delivery Recognition**: `PENDING`, `CONFIRMED`, `SHIPPED`, `CANCELLED`, and `REJECTED` orders never generate revenue entries.
- **Sale Recognition**: Transitioning an order to `DELIVERED` inserts `{ type: "SALE", amount: +order.total }` (idempotent unique index on `{ order, type }`).
- **Refund Recognition**: Approving a return (`RETURNED`) inserts `{ type: "REFUND", amount: -order.total }`.
- **Dashboard Ranges** (consistent server-local calendar boundaries):
  - **Today**: `00:00` today through now.
  - **Yesterday**: `00:00` yesterday to `00:00` today.
  - **This Week**: Monday `00:00` of the current week through now.
  - **Last Week**: Full previous Monday `00:00` to this Monday `00:00`.

---

## State Management Architecture

1. **Why Zustand for Cart & Wishlist**:
   - Cart and wishlist items must persist across page refreshes for **guest shoppers** without requiring authentication. Zustand's `persist` middleware (`createJSONStorage(() => localStorage)`) provides lightweight synchronous persistence and selector-based re-renders across navbar badges, product pages, cart, and wishlist views.
2. **Why Local UI State Stays Local**:
   - Ephemeral UI state (mobile drawer open/close, selected product variant/quantity before adding to cart, form input state, confirmation modals, loading spinners) stays inside component `useState` / React Hook Form because sharing transient widget state globally adds coupling without value.
3. **Why No Zustand Provider Is Needed**:
   - Zustand stores live outside the React component tree via hooks (`useCartStore`, `useWishlistStore`), eliminating Context Provider boilerplate and avoiding unnecessary subtree re-renders. *(Only Auth.js's `SessionProvider` and our `CartSyncManager` observer wrap the root app.)*
4. **Why Backend Product Data Is Not Stored as Source of Truth in Zustand**:
   - Catalog inventory, prices, stock levels, and order totals are authoritative in **MongoDB** (`Product`, `Cart`, `Order`). Storing catalog items in Zustand would risk stale prices or overselling out-of-stock products. Even while logged in, `localStorage` acts strictly as a guest cart / local cache, and **checkout always reads items, stock, and prices directly from MongoDB on the server**.
5. **How Cart Synchronization Works Across Login & Logout**:
   - **Guest browsing**: Items live in `localStorage` with `ownerId: null`.
   - **On Login (anytime — before shopping, mid-browse, or from Checkout)**: `syncSessionCart()` checks if local items belong to a guest (`ownerId === null`) and sends `PUT /api/cart` (`mode: "merge"`). The server merges quantities by `(product, variant)` capped at live stock, drops inactive/deleted items, persists the merged `Cart` document in MongoDB, sets `ownerId`, and updates Zustand (`setItems`).
   - **While Logged In**: Every cart mutation (`addItem`, `removeItem`, `increaseQuantity`, `decreaseQuantity`, `clearCart`) updates Zustand optimistically and persists the authoritative cart to MongoDB via `PUT /api/cart` (`mode: "replace"`). Page refreshes read `GET /api/cart` without double-merging.
   - **On Logout**: `clearCart()` empties the local `localStorage` cart and resets `ownerId = null`, leaving the user's saved cart intact in MongoDB for their next login.
