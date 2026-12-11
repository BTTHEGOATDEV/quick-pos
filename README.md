# QuickPOS

**QuickPOS** is a modern, tactile retail Point-of-Sale (POS) and store operations web application designed for neighborhood retail stores, supermarkets, and specialty boutiques. It uses warm cream surfaces, burnt orange accents, dark espresso typography, and studio product visuals to deliver a genuine checkout terminal experience.

## Key Features

- **POS Terminal (Default View)**: Fast product search by name or SKU, horizontal category filtering, 32 preloaded Nigerian retail products across 7 categories, live stock availability, and a docked checkout register with quantity steppers, percentage/fixed discounts, VAT calculation, and customer attachment.
- **Simulated Checkout & Printable Receipts**: Supports **Cash** (with Nigerian Naira quick-tender denominations and automatic change due), **Card POS** (Verve, Mastercard, Visa), and **Bank Transfer** channels. Generates transaction references, updates session stock and sales metrics immediately, and provides an 80mm thermal-style printable receipt.
- **Sales History**: Searchable and filterable transaction ledger with status filters, receipt detail inspection, thermal reprinting, and stock-restoring refunds.
- **Products & Categories**: Full catalog management (add, edit, delete) with SKUs, selling prices, cost margins, low-stock thresholds, and category valuation breakdowns.
- **Customers & Loyalty**: Shopper directory with contact details, loyalty points, purchase history viewer, and one-click attachment to active POS orders.
- **Inventory Control**: Stock health views (healthy, low-stock, out-of-stock), manual stock adjustments with reason tracking, and live stock movement history.
- **Expenses & Business Reports**: Operational expense tracking alongside live Nigerian Naira (`₦`) KPIs, Daily & Monthly interactive trend charts, category revenue splits, payment channel breakdowns, and best-selling products.
- **Staff & Settings**: Cashier profile performance, shift status management, active cashier switching, store info, VAT settings, receipt customization, and currency preferences.

## Technology Stack

- **React 19** + **Vite**
- **Tailwind CSS v4**
- **Lucide React** icons
- **TypeScript**

## Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Start the development server
npm run dev

# 3. Build for production
npm run build
```

All data operates cleanly in-memory for the active browser session with no external database or backend required.
