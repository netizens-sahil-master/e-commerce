# FSD-Lite Boundaries & Storefront Invariants

## 1. Unidirectional Import Graph (Zero-Tolerance)
- `src/app/` → may import from `features/`, `entities/`, `shared/`, `data/`
- `src/features/` → may import from `entities/`, `shared/`, `data/`
- `src/entities/` → may import **ONLY** from `shared/` (NEVER from `features/`, `app/`, or `data/`).
  - Example: `ProductCard` receives `actionSlot` or `onQuickAdd` as a prop — it NEVER imports `cart.store.ts`.
- `src/shared/` → may import **ONLY** from `shared/` and external packages. Zero domain knowledge (no `Product`, `Cart`, or `Category` types in `shared/`).
- `src/data/` → may import types from `entities/` and `shared/`. Never imports UI components.
- **No `src/components/` folder.** Every component belongs in `shared/ui/`, `entities/*/ui/`, or `features/*/ui/`.

## 2. Framework Adapters Only
- NEVER import `next/image` or `next/link` directly in `app/`, `features/`, or `entities/`.
- Always use `AppImage`, `AppVideo`, and `AppLink` from `src/shared/ui/`.

## 3. Server Components by Default
- Keep `src/app/` pages and static layout sections as React Server Components.
- Add `"use client"` only at the smallest interactive leaf component.

## 4. Category-Agnostic Catalog & Variants
- NEVER write `if (category === "clothing")` or any category-specific UI branching.
- All products (Clothes, Spices/Masalas, Electronics, Home Goods) use the exact same `optionGroups`, `variants`, and `attributes` contracts.
- Products with no selectable options MUST still define **1 default variant** (`optionValueIds: {}`).
- `ProductVariant` controls per-variant `price`, `compareAtPrice`, `mediaId`, `sku`, and `available`.

## 5. Money & Hydration Safety
- Store money in integer minor units (`amountMinor: 149900`), never floats. Format via `formatMoney()`.
- Zustand `persist` (`cart.store.ts`) MUST gate `localStorage`-dependent UI behind `useHasHydrated()` to prevent SSR hydration mismatches.

