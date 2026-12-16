---
name: storefront-cart-and-checkout
description: >-
  Hydration-safe Zustand cart store, CartDrawer, variant-level cart lines, and React Hook Form + Zod demo checkout. Use when working on cart state, CartDrawer, or /checkout.
---

# Skill: Storefront Cart & Demo Checkout

## Cart Store (`src/features/cart/model/cart.store.ts`)
- **State Shape:**
  - `items`: array of `{ productId: string; variantId: string; quantity: number }`
  - `isDrawerOpen`: boolean (`openDrawer`, `closeDrawer`, `toggleDrawer`)
  - Actions: `addItem(productId, variantId, quantity?)`, `updateQuantity(productId, variantId, quantity)`, `removeItem(productId, variantId)`, `clearCart()`.
- **Variant-Level Uniqueness:** Cart line identity is `(productId, variantId)`. Adding two different variants of the same product (e.g., `250 g` and `1 kg`, or `M / Black` and `XL / Black`) creates two separate cart lines.
- **Hydration-Safe Persistence:**
  - Use Zustand `persist` (`localStorage`).
  - Gate client-only count badges and persisted line rendering behind `useHasHydrated()` so SSR HTML and initial client render match with **zero hydration warnings**.
- **Derived Totals (`cart.selectors.ts`):**
  - Join `{ productId, variantId, quantity }` with repository/catalog data to compute line unit price (`variant.price ?? product.basePrice`), line subtotal, and cart total in integer minor units (`Money`).

## CartDrawer (`src/features/cart/ui/CartDrawer.tsx`)
- Global slide-over drawer (no `/cart` route).
- Shows line items with thumbnail (`AppImage`), product title, selected variant label(s), quantity stepper, remove button, subtotal, and CTA to `/checkout`.
- Includes `EmptyState` when cart is empty.

## Demo Checkout (`/checkout`)
- **Forms:** React Hook Form + Zod (`checkout.schema.ts`) covering `ContactForm`, `AddressForm`, `DeliveryOptions`, and live `OrderSummary`.
- **Calm Motion:** Minimal validation and summary transitions only — no parallax or distracting motion.
- **Demo Submission (`DemoResultBanner`):** Clearly communicates that this is a frontend demo checkout (zero fake payment/order-confirmation claims).

