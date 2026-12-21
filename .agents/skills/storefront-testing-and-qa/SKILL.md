---
name: storefront-testing-and-qa
description: >-
  Testing strategy and release verification using Vitest, React Testing Library, Playwright E2E, TypeScript, and ESLint. Use when writing tests or verifying phase exit criteria.
---

# Skill: Storefront Testing & QA

## Test Pyramid & Locations (`tests/`)
1. **Unit Tests (`tests/unit/`) — Vitest:**
   - `formatMoney()` across currencies and zero/large values.
   - Variant matching (`findMatchingVariant`, `resolveVariantPrice`, `isOptionValueAvailable`) for 0-option, 1-option (e.g., masala pack sizes), and 2+-option (e.g., clothing size + colour) products.
   - Cart selectors and store actions (`addItem`, `updateQuantity`, `removeItem`, variant-line uniqueness, subtotal calculation).
2. **Component Tests (`tests/components/`) — React Testing Library:**
   - `VariantSelector` disables/blocks invalid or unavailable combos.
   - `ProductPurchasePanel` prevents adding unavailable variants to cart.
   - `CartDrawer` renders items, updates quantities, and shows `EmptyState`.
   - `CheckoutPage` validates required fields via Zod and renders `DemoResultBanner` on valid submit.
3. **E2E Tests (`tests/e2e/`) — Playwright:**
   - Browse homepage → filter category → open product detail → select variant → add to cart → open `CartDrawer` → navigate to `/checkout` → submit demo form.
   - Verify on both **mobile (`390px`)** and **desktop (`1280px`)** with zero console/hydration errors and zero horizontal overflow.

## Release / Phase Exit Gate
Before marking a phase complete:
1. `npx tsc --noEmit` → 0 errors
2. `npm run lint` → 0 errors
3. `npx vitest run` → all unit & component tests pass
4. `npx playwright test` (Phase 6) → all E2E journeys pass
5. `npm run build` → clean production build
6. **3D Asset Topology Gate (`.glb`):** `0` welded boundary edges (holes), `0` non-manifold edges, `0` winding conflicts, outward signed volume (`> 0`), baked unit `NORMAL` attributes, no unused embedded textures, target `< 500 KB`.
7. **Image Asset Budget Gate (`.webp`/`.avif`):** product cutouts `< 200 KB` on disk and right-sized for rendered dimensions.
8. **Production Memory Check:** verify tab memory and FPS on `npm run build && npm start` (not `npm run dev`) after browsing batches, toggling 3D, and opening/closing reviews.

