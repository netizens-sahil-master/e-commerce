---
name: storefront-fsd-architecture
description: >-
  FSD-lite architecture and framework adapter rules for the Flexible Storefront. Use when creating folders, routes, components, entities, features, or data repositories.
---

# Skill: Storefront FSD-Lite Architecture

## Layer Map & Import Rules
```text
src/app/        ──▶ features/, entities/, shared/, data/
src/features/   ──▶ entities/, shared/, data/
src/entities/   ──▶ shared/ ONLY
src/shared/     ──▶ shared/ + external packages ONLY (zero domain knowledge)
src/data/       ──▶ entities/ (types), shared/ (types) ONLY
```

## Where Every File Belongs
- `src/app/` — Thin routing, `layout.tsx`, `globals.css`, `not-found.tsx`, `error.tsx`, `(storefront)/page.tsx`, `(storefront)/products/[slug]/page.tsx`, `(storefront)/checkout/page.tsx`.
- `src/shared/ui/` — `primitives/` (`Button`, `IconButton`, `Badge`, `Input`, `Select`, `Checkbox`, `Dialog`, `Drawer`, `Skeleton`), `media/` (`AppImage`, `AppVideo`, `MediaFrame`, `ImageMagnifier`), `navigation/` (`AppLink`, `ExternalLink`), `layout/` (`Container`, `Section`, `Stack`, `Grid`), `feedback/` (`EmptyState`, `ErrorState`, `LoadingState`).
- `src/shared/` — `animations/`, `hooks/`, `lib/` (`cn`, `formatMoney`), `config/` (`fonts.ts`, `site.config.ts`), `types/`.
- `src/entities/` — `product/` (`model/`, `ui/`), `category/` (`model/`, `ui/`), `media/` (`model/`, `ui/`). Never imports from `features/`.
- `src/features/` — `home/`, `product-details/`, `cart/`, `checkout/`, `navigation/`.
- `src/data/` — `products/`, `categories/`, `homepage/`, `looks/`.

## Key Patterns
1. **Entity Decoupling via Slots/Callbacks:** `ProductCard` in `entities/product/ui/` must NOT import `cart.store.ts`. Pass `actionSlot?: React.ReactNode` or `onQuickAdd?: (product, variant) => void` from `features/`.
2. **Framework Adapters:** Wrap `next/image` in `AppImage`, `<video>` in `AppVideo`, and `next/link` in `AppLink`. Centralize `sizes`, `object-cover`, `prefetch`, and reduced-motion fallbacks in one place.
3. **Server Components by Default:** Keep `app/` routes and static sections as Server Components. Mark `"use client"` only on interactive leaf components (e.g., `VariantSelector`, `CartDrawer`, `CategoryFilterPills`).
4. **Configurable Homepage (`RenderHomeSections`):** `src/data/homepage/homepage.data.ts` declares which sections appear and in what order; `RenderHomeSections` maps section `type` to components in `features/home/ui/sections/`.

