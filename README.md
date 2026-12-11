# FLAME & BUN — Premium Restaurant Website & Admin System

A complete commercial portfolio web application for the fictional urban craft burger restaurant **FLAME & BUN**, featuring a customer-facing storefront, 30-item interactive menu backed by bespoke local food photography, shopping cart & simulated checkout, and a dedicated SaaS restaurant administration dashboard.

## Stack

- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS 3**
- **React Router 6**
- **Lucide React**
- **Centralized Store (`StoreContext`)** + resilient `localStorage` persistence (`src/services/dataService.ts`)

## Routes

### Public Storefront
- `/` — Editorial homepage (Hero, Featured Signatures, Story, Best Sellers, Ember Feast Bundle, Fictional Demo Testimonials, Flagship Preview, Newsletter)
- `/menu` — Full 30-item interactive catalog across 6 categories with search, category filter, price range + slider, availability toggle, sorting, and quick-view product modal
- `/about` — Brand story, kitchen philosophy, and preparation showcase
- `/locations` — 3 clearly labeled fictional demonstration branches + directions modal
- `/contact` — Validated simulated contact form and direct channels
- `/cart` — Dedicated shopping bag page with live calculations
- `/checkout` — Validated demonstration checkout (Delivery vs Pickup fee calculation)
- `/order-confirmation/:orderId` — Reload-safe demonstration receipt & next steps

### Administrator Console (Demo Mode)
- `/admin/login` — Demo administrator login (`admin@flameandbun.demo` / `FlameAdmin2026!`) with one-click fill and clear security disclosure
- `/admin/dashboard` — Live statistics derived strictly from stored demo orders, products, and customers (KPIs, daily recorded revenue chart, status distribution, best-selling units, recent orders)
- `/admin/products` — Full CRUD (create, edit, delete with confirmation, availability & featured toggles, upload or select from all 30 local studio photos)
- `/admin/orders` — Search, status filter, sort, detail modal, and live 7-stage status updates
- `/admin/customers` — Customer directory, search, spend totals, and order history modal
- `/admin/settings` — Brand name, logo wordmark, contact details, hours, delivery fee, free delivery threshold, social links, and confirmed Demo Data Reset

## Demo Mode & Production Readiness

This workspace runs in **Demo Mode** without external backend credentials:
- Products, cart, orders, customers, and settings persist in `localStorage` with runtime schema sanitization (`src/services/dataService.ts`) so corrupted storage cannot crash the app.
- Checkout, contact submissions, newsletter signups, and admin login are transparently labeled as frontend demonstrations.
- **Production Backend Path**: No Supabase credentials are configured in `.env`. To connect a live production backend (e.g., Supabase), copy `.env.example` to `.env`, supply `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`, replace `dataService.ts` methods with Supabase queries, enable Row-Level Security (RLS) policies, and use server-verified Supabase Auth roles for `/admin/*`. Never expose service-role keys in frontend code.

## Running Locally

```bash
npm install
npm run typecheck
npm run build
npm run dev
```
