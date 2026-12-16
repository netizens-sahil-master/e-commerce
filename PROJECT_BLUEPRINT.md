# Reusable Animated E-Commerce Frontend — Company Master Blueprint

> **Purpose:** Production-grade, company-standard source of truth for architecture, dependency boundaries, data contracts, media adapters, animation rules, and phased execution.
> **Architecture Style:** **Feature-Sliced Design (FSD-lite) + Shared Framework Adapters** on Next.js App Router.
> **Current Scope:** Frontend-only interactive storefront. Local typed data + local media (`public/media/`). No backend, database, auth, payment gateway, CMS, or WebGL/3D engine.

---

## 1. Product Vision & Design Direction

Build a **category-agnostic, editorial, highly animated e-commerce storefront** where swapping configuration and local data turns the exact same codebase into **Clothing**, **Spices/Masalas**, **Electronics**, or **Home Goods**—with zero category-specific UI branching.

### Core Experience Philosophy
- **Purposeful Motion, Not Decoration:** Motion communicates brand identity, guides attention, clarifies product exploration, and confirms interactions. Avoid random bouncing, continuous idle motion, or effects that obstruct shopping.
- **References Are Inspiration Only:** Visual references (e.g., Runway Lookbooks or 2.5D Orbital Rings) are **optional, configurable homepage sections**—never forced onto unrelated categories like spices or electronics.
- **3-Route Storefront + Global Cart Drawer:**
  - `/` — Editorial Homepage, Category Filter (`layoutId` pills), Configurable Interactive Showcases, Product Discovery
  - `/products/[slug]` — Dynamic Product Details (gallery, video, magnifier, generic option selectors, specs, related items)
  - `/checkout` — Calm, conversion-focused Demo Checkout Form + Live Order Summary + Demo Submission State
  - **Cart Drawer** — Global slide-over drawer (no separate `/cart` route).

---

## 2. Production Tech Stack

| Layer | Choice | Why |
| :--- | :--- | :--- |
| **Framework** | **Next.js (App Router)** | Dynamic `/products/[slug]` routing, per-product SEO metadata, Server Components, `next/image` optimization. |
| **Language** | **TypeScript (strict)** | Strict contracts for generic products, variants, media, cart, and homepage sections. |
| **Styling** | **Tailwind CSS v4 + CSS Tokens** | `@theme inline` in `globals.css` + `src/styles/tokens.css` so brand theme swaps without editing component styles. |
| **Primary Animation** | **Motion (`motion/react`)** | Hero reveals, `layoutId` category pills & swatches, card micro-interactions, drawers, gallery transitions. |
| **Advanced Scroll (Optional)** | **GSAP + `@gsap/react`** | Only for pinned/scrubbed scroll timelines (e.g. orbital ring or runway scroll sequence). Never animate the same property with both Motion and GSAP. |
| **Smooth Scroll (Optional)** | **Lenis** | Only in Phase 5 if desired for editorial scroll glide; must disable under `prefers-reduced-motion` and sync with GSAP `ScrollTrigger`. |
| **Cart State** | **Zustand (`persist`)** | Hydration-safe `localStorage` persistence for `{ productId, variantId, quantity }` + drawer state. |
| **Forms & Validation** | **React Hook Form + Zod** | Performant checkout form state and schema validation. |
| **Icons & Utils** | **Lucide React**, **`clsx`**, **`tailwind-merge`** | Consistent outline icons and `cn()` class utility. |
| **Testing & Quality** | **Vitest + RTL + Playwright + ESLint** | Unit tests for domain/cart logic, component tests, E2E flow tests across mobile/desktop. |

### Install Commands
```bash
# 1. Initialize Next.js App Router project
npx create-next-app@latest . --yes

# 2. Core runtime dependencies
npm install motion zustand react-hook-form zod @hookform/resolvers lucide-react clsx tailwind-merge

# 3. Add only in Phase 5 when advanced scroll sections require them
npm install gsap @gsap/react lenis
```

---

## 3. Company-Grade Folder Structure (FSD + Framework Adapters)

> **Why this structure:** Every layer has a single responsibility and a strict one-way dependency rule. We do **not** create an ambiguous `src/components/` dumping ground—every component belongs cleanly to `shared/`, `entities/`, or `features/`.

```text
flexible-storefront/
│
├── public/
│   └── media/
│       ├── brand/                  # logo.svg, wordmark.svg
│       ├── banners/                # hero-desktop.webp, hero-mobile.webp
│       ├── categories/             # category cover images
│       ├── campaigns/              # runway lookbook imagery
│       ├── videos/                 # ambient campaign loops (.mp4 + poster .webp)
│       └── products/               # Organized by product slug (category-independent)
│           ├── linen-overshirt/    # main.webp, front.webp, back.webp, showcase.mp4, poster.webp
│           └── kashmiri-masala/    # main.webp, pack-250g.webp, pouring.mp4, poster.webp
│
├── src/
│   ├── app/                        # Thin Next.js routing & metadata layer ONLY
│   │   ├── layout.tsx              # Root layout, fonts, global MotionConfig (reducedMotion="user")
│   │   ├── globals.css             # Tailwind v4 @import + @theme inline
│   │   ├── not-found.tsx           # 404 for unknown routes & product slugs
│   │   ├── error.tsx               # Global error boundary
│   │   └── (storefront)/           # Route group (no URL segment) sharing Header/Footer/CartDrawer
│   │       ├── layout.tsx
│   │       ├── page.tsx            # Renders HomePage feature
│   │       ├── products/[slug]/page.tsx
│   │       └── checkout/page.tsx
│   │
│   ├── shared/                     # Zero business/domain knowledge; 100% reusable across apps
│   │   ├── ui/
│   │   │   ├── primitives/         # Button, IconButton, Badge, Input, Select, Checkbox, Dialog, Drawer, Skeleton
│   │   │   ├── media/              # AppImage (wraps next/image), AppVideo (wraps <video>), MediaFrame, ImageMagnifier
│   │   │   ├── navigation/         # AppLink (wraps next/link), ExternalLink
│   │   │   ├── layout/             # Container, Section, Stack, Grid
│   │   │   └── feedback/           # EmptyState, ErrorState, LoadingState
│   │   ├── animations/             # Reveal, Parallax, PageTransition, Stagger, animation.config.ts
│   │   ├── hooks/                  # useMediaQuery.ts, useReducedMotion.ts, useHasHydrated.ts, useDebounce.ts
│   │   ├── lib/                    # utils.ts (cn), formatters.ts (formatMoney)
│   │   ├── config/                 # fonts.ts, site.config.ts (store name, currency, locale, nav links)
│   │   └── types/                  # Common utility types (Money, MediaAsset, etc.)
│   │
│   ├── entities/                   # Core domain models & reusable domain UI (no page-level side effects)
│   │   ├── product/
│   │   │   ├── model/              # product.types.ts, product.schema.ts, product.selectors.ts, product.utils.ts
│   │   │   └── ui/                 # ProductCard, ProductPrice, ProductBadge, ProductGallery, VariantSelector
│   │   ├── category/
│   │   │   ├── model/              # category.types.ts
│   │   │   └── ui/                 # CategoryPill, CategoryCard
│   │   └── media/
│   │       ├── model/              # media.types.ts
│   │       └── ui/                 # MediaGalleryThumbnail
│   │
│   ├── features/                   # Interactive user flows & page compositions
│   │   ├── home/
│   │   │   ├── model/              # homepage.types.ts
│   │   │   └── ui/
│   │   │       ├── HomePage.tsx
│   │   │       ├── RenderHomeSections.tsx
│   │   │       └── sections/       # HeroSection, OrbitalRingShowcase, RunwayShowcase,
│   │   │                           # CategoryShowcase, FeaturedProducts, EditorialSection, BrandStory
│   │   ├── product-details/
│   │   │   ├── model/              # product-details.types.ts
│   │   │   └── ui/                 # ProductDetailsPage.tsx, ProductInformation.tsx,
│   │   │                           # ProductPurchasePanel.tsx, RelatedProducts.tsx
│   │   ├── cart/
│   │   │   ├── model/              # cart.store.ts, cart.types.ts, cart.selectors.ts, cart.utils.ts
│   │   │   └── ui/                 # CartDrawer, CartItem, CartSummary, CartTrigger
│   │   ├── checkout/
│   │   │   ├── model/              # checkout.schema.ts, checkout.types.ts
│   │   │   └── ui/                 # CheckoutPage.tsx, ContactForm.tsx, AddressForm.tsx,
│   │   │                           # DeliveryOptions.tsx, OrderSummary.tsx, DemoResultBanner.tsx
│   │   └── navigation/
│   │       └── ui/                 # Header, Footer, MobileMenu
│   │
│   ├── data/                       # Isolated local data boundary (replaceable by API later)
│   │   ├── products/               # products.data.ts, product.repository.ts
│   │   ├── categories/             # categories.data.ts
│   │   ├── homepage/               # homepage.data.ts (typed section config)
│   │   └── looks/                  # looks.data.ts (runway lookbook pairings)
│   │
│   └── styles/
│       └── tokens.css              # Semantic CSS custom properties (--color-bg, --color-fg, --color-accent)
│
├── tests/
│   ├── unit/                       # Pure logic: formatMoney, variant resolution, cart selectors
│   ├── components/                 # RTL component tests
│   ├── e2e/                        # Playwright full user journey tests
│   └── fixtures/                   # Mock test fixtures
│
├── .env.example
├── eslint.config.mjs
├── next.config.ts
├── tsconfig.json
└── package.json
```

### Strict Architectural Rules (Enforced Across All PRs)
1. **Unidirectional Imports:**
   - `app/` → can import from `features/`, `entities/`, `shared/`, `data/`
   - `features/` → can import from `entities/`, `shared/`, `data/` (for repository calls)
   - `entities/` → can import **only** from `shared/` (never from `features/` or `app/`). Example: `ProductCard` receives an `actionSlot` or `onQuickAdd` prop rather than importing `cart.store.ts` directly.
   - `shared/` → can import **only** from `shared/` and external packages. Zero domain knowledge.
2. **Framework Adapters Only:**
   - Never import `next/image` or `next/link` directly in `features/`, `entities/`, or `app/`. Always use `AppImage`, `AppVideo`, and `AppLink` from `src/shared/ui/`.
   - Benefit: Centralized defaults (`sizes`, `object-cover`, `prefetch`, reduced-motion video fallback, future CDN loader) in one place.
3. **Server Components by Default:**
   - Keep `app/` pages and static layout sections as Server Components. Add `"use client"` only at the smallest interactive leaf boundary.

---

## 4. Core Data Contracts (Category-Agnostic)

- **Money:** Always integer minor units (`amountMinor: 149900` = ₹1,499.00 or `$1,499.00`), formatted via one `formatMoney()` helper using `Intl.NumberFormat`.
- **Zero-Option Products:** Products without selectable options still have **1 default variant** (`optionValueIds: {}`) so cart and checkout logic never branch.
- **No Category Conditionals:** `ProductCard` and `ProductPurchasePanel` render `optionGroups` and `attributes` generically—never `if (category === "clothing")`.
- **Dynamic Variant Resolution:** `optionValueIds` maps each `optionGroup.id` to a selected `optionValue.id` (e.g., `{ size: "xl", colour: "black" }` for clothes, or `{ "pack-size": "1kg" }` for masalas). Each variant independently controls its own `price`, `compareAtPrice`, `mediaId`, `sku`, and `available` flag.

```ts
// src/entities/product/model/product.types.ts
export type Money = {
  amountMinor: number;
  currency: string;
};

export type ProductMedia = {
  id: string;
  type: "image" | "video";
  src: string;          // e.g. "/media/products/linen-overshirt/main.webp"
  alt: string;
  width?: number;
  height?: number;
  poster?: string;      // Required for videos
  objectPosition?: string;
};

export type ProductOptionValue = {
  id: string;
  label: string;        // e.g. "250 g", "Midnight Black", "M"
  swatch?: string;      // Optional CSS colour for visual swatches
};

export type ProductOptionGroup = {
  id: string;
  name: string;         // e.g. "Size", "Pack Size", "Colour", "Storage"
  displayType?: "pills" | "swatch" | "select"; // UI hint; defaults to "pills" (or "swatch" when swatches exist)
  values: ProductOptionValue[];
};

export type ProductVariant = {
  id: string;
  sku: string;
  optionValueIds: Record<string, string>;
  price?: Money;        // Optional override; falls back to product.basePrice
  compareAtPrice?: Money;
  mediaId?: string;
  available: boolean;
};

export type ProductAttribute = {
  group?: string;
  label: string;        // e.g. "Origin", "Fabric", "Heat Level", "Warranty"
  value: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  shortDescription?: string;
  description: string;
  categoryId: string;
  tags: string[];
  basePrice: Money;
  compareAtPrice?: Money;
  media: ProductMedia[];
  optionGroups: ProductOptionGroup[];
  variants: ProductVariant[];
  attributes: ProductAttribute[];
  featured?: boolean;
  isNew?: boolean;
};
```

---

## 5. Media, Global Motion Language & Responsiveness

### Media (`AppImage` & `AppVideo`)
- **Images:** Local `.webp` / `.avif`. Always inside a fixed-aspect `MediaFrame` (CLS = 0) with accurate `sizes`. Eager/preload **only** on the above-the-fold hero image.
- **Videos:** Compressed `.mp4` (H.264, `1–4 MB` max) + `.webp` `poster`. Below-the-fold videos use `preload="none"` and `IntersectionObserver` to play only near the viewport. Render the `poster` image when `prefers-reduced-motion: reduce` is active.

### Global Motion Language (`src/shared/animations/animation.config.ts`)
Centralize durations, editorial easing curves, stagger intervals, and spring presets so the entire site shares one coherent motion identity:
- **Shared Primitives (`src/shared/animations/`):** Keep wrappers minimal and composable—`Reveal`, `Stagger`, `TextReveal`, `Parallax`, `PageTransition`, `ScrollSection`, and optional desktop-only `MagneticInteraction`.
- **Section-Specific Strategy (Right Tool for Each Section):**
  - **Hero:** Choreographed staggered headline/media entrance without blocking CTA or nav.
  - **Product Showcases:** Smooth image crossfades, hover/tap image swaps, drag/swipe rails, and immediate variant feedback.
  - **Editorial & Storytelling:** Scroll-triggered reveals, text masking, clip-path image reveals, and optional GSAP `ScrollTrigger` pinned/horizontal sequences (only when content benefits).
  - **Optional Showcases (`RunwayShowcase`, `OrbitalRingShowcase`):** Enabled via `homepage.data.ts` only for stores/categories where they fit.
  - **Product Details & Cart:** Smooth gallery crossfade, `ImageMagnifier` zoom, `layoutId` variant pills, accordion transitions, and instant slide-over Cart Drawer feedback.
  - **Checkout:** Calm, minimal validation and summary transitions only—no parallax or distracting motion.
- **Desktop vs. Mobile Parity:** Desktop supports pointer/hover/layered parallax; mobile prioritizes touch/swipe, lightweight vertical reveals, and vertical fallbacks for pinned/horizontal desktop sequences. Never gate an essential action behind hover.
- **Performance & A11y:** Animate **only `transform`, `opacity`, and Motion `layoutId`**. Wrap root in `<MotionConfig reducedMotion="user">`. Clean up all GSAP contexts, ScrollTriggers, and observers on unmount.
- **Hydration-safe Cart:** Zustand `persist` reads `localStorage` only after client mount (`useHasHydrated`) so SSR and initial client HTML match with zero hydration warnings.

### Responsive Targets
Verify every phase from **`320px`** to large desktop (**`320px`**, **`360px`**, **`390px`**, **`768px`**, **`1280px`**, and **`1600px+`**) with zero horizontal page overflow and smooth 60fps animations across all screen sizes.

---

## 6. Phased Execution Plan

| Phase | Goal | Key Deliverables | Exit Criteria / Gate |
| :--- | :--- | :--- | :--- |
| **Phase 0: Foundation & Architecture** | Setup, tokens, adapters & test harness | Next.js + TS (`strict`), Tailwind v4 `@theme` + `tokens.css`, fonts, FSD-lite folder tree, ESLint & import restrictions, `site.config.ts`, `AppImage`, `AppVideo`, `AppLink`, `ExternalLink`, `MediaFrame`, shared UI primitives, `animation.config.ts` & `<MotionConfig reducedMotion="user">`, `useHasHydrated`, Vitest + RTL + Playwright setup | **Foundation gate:** Clean project, working adapters, architecture docs, `tsc --noEmit`, `npm run lint`, and initial checks pass |
| **Phase 1: Data, Entities & Local Media** | Generic catalog, selectors & local media | `product.types.ts`, `category.types.ts`, `media.types.ts`, Zod schemas, `product.repository.ts`, `product.selectors.ts`, integer minor-unit `formatMoney()`, 3+ representative products (0, 1, 2+ option groups), actual local `.webp` images & `.mp4` + `.webp` posters, selector & formatter unit tests | All product variants and availability rules work without category-specific conditionals; unit tests pass |
| **Phase 2: Storefront Shell & Homepage** | Data-driven shell & `/` | `Header`, `MobileMenu`, `Footer`, `ProductCard` (decoupled via `actionSlot`/`onQuickAdd`) & entity components, configurable `RenderHomeSections` (`homepage.data.ts`), `HeroSection`, `CategoryShowcase`, `FeaturedProducts`, `EditorialSection`, `BrandStory`, responsive nav & `320px`–`1600px+` layout | Homepage is 100% data-driven and reconfigures via `data/` + `site.config.ts` without changing shared components |
| **Phase 3: Product Details** | `/products/[slug]` | Dynamic product route, `ProductGallery` + `MediaGalleryThumbnail`, `ImageMagnifier` + mobile lightbox, `VariantSelector` (`pills`/`swatch`/`select`), `ProductPurchasePanel`, `ProductInformation`, `RelatedProducts`, `generateMetadata` & `not-found.tsx` | All product types render; unavailable variant combinations cannot be added to cart |
| **Phase 4: Static / Lightweight Cart & Checkout** | Clean static `/checkout` & simple drawer | Lightweight `CartDrawer` (simple state/preview, no heavy persistence), clean static `/checkout` page + `OrderSummary` + `DemoResultBanner` | Storefront journey looks complete and editorial without heavy cart/form complexity |
| **Phase 5: Global Motion & Visual Refinement** | Purposeful, adaptive motion | Shared animation primitives (`Reveal`, `Stagger`, `TextReveal`, `Parallax`, `PageTransition`, `ScrollSection`), consistent timings/easings, scroll-triggered editorial experiences, advanced product interactions, optional `RunwayShowcase` & `OrbitalRingShowcase`, GSAP/`ScrollTrigger` only when justified, optional Lenis only after testing actual value | Premium, responsive, accessible 60fps motion without scroll-jacking or performance regressions |
| **Phase 6: QA, Optimization & Production** | Full verification & release | Unit tests (Vitest), RTL component tests, Playwright E2E (`320px`/`390px` mobile & `1280px`/`1600px` desktop), keyboard & a11y audits, reduced-motion checks, responsive device testing, image/video optimization, hydration & console checks, `npm run build` | **Release gate:** All required tests pass, no critical a11y or responsive issues, and production build succeeds |
