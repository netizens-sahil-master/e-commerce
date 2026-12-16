# Architecture & Layers Specification (FSD-Lite + Adapters)

## 1. Layer Dependency Matrix

| Layer | Can Import From | Cannot Import From |
| :--- | :--- | :--- |
| `src/app/` | `features/`, `entities/`, `shared/`, `data/` | — |
| `src/features/` | `entities/`, `shared/`, `data/` | `app/` |
| `src/entities/` | `shared/` | `features/`, `app/`, `data/` |
| `src/shared/` | `shared/`, external packages | `entities/`, `features/`, `app/`, `data/` |
| `src/data/` | `entities/` (types), `shared/` (types) | `features/`, `app/`, UI components |

### Practical Examples of Boundary Enforcement
- **Wrong:** `ProductCard` (`entities/product/ui/ProductCard.tsx`) imports `useCartStore` from `features/cart/model/cart.store.ts`.
- **Right:** `ProductCard` accepts `actionSlot?: React.ReactNode` or `onQuickAdd?: (product: Product, variant: ProductVariant) => void`. The parent feature (`FeaturedProducts` or `CategoryShowcase`) wires `useCartStore`.
- **Wrong:** `HeroSection` imports `Image` from `next/image` and `Link` from `next/link`.
- **Right:** `HeroSection` imports `AppImage` and `AppLink` from `@/shared/ui`.

---

## 2. Shared Framework Adapters (`src/shared/ui/`)

| Adapter | Wraps | Centralized Responsibilities |
| :--- | :--- | :--- |
| `AppImage` | `next/image` | Default `sizes`, `object-cover`, future CDN loader hook, clean prop forwarding |
| `AppVideo` | `<video>` | `preload="none"` below fold, `IntersectionObserver` auto-play/pause, `.webp` `poster` fallback when `prefers-reduced-motion: reduce` |
| `MediaFrame` | Container `div` | Enforces explicit aspect ratio (`aspect-[4/5]`, `aspect-square`, etc.) so CLS = 0 |
| `ImageMagnifier` | Zoom container | Desktop hover/pointer zoom + accessible mobile tap/lightbox fallback |
| `AppLink` | `next/link` | Consistent `prefetch` defaults and focus-visible styling |

---

## 3. Data Repository Boundary (`src/data/`)

All catalog, category, homepage, and lookbook data live in `src/data/`:
- `src/data/products/products.data.ts` — Typed `Product[]` dataset
- `src/data/products/product.repository.ts` — Query functions (`getAllProducts`, `getProductBySlug`, `getFeaturedProducts`, `getProductsByCategory`, `getRelatedProducts`)
- `src/data/categories/categories.data.ts` — Typed `Category[]`
- `src/data/homepage/homepage.data.ts` — Ordered `HomeSectionConfig[]` controlling which sections (`hero`, `category-showcase`, `featured-products`, `editorial`, `runway-showcase`, `orbital-ring-showcase`, `brand-story`) render on `/`
- `src/data/looks/looks.data.ts` — Optional lookbook pairings for `RunwayShowcase`

**Why:** Swapping local `.ts` files for a headless CMS or REST/GraphQL API later only requires updating `product.repository.ts` (making its queries `async` with `fetch` + Zod validation and `await`ing them in Server Components like `HomePage` and `/products/[slug]/page.tsx`) — zero changes to `entities/` or UI components.

