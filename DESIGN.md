# Design System & Motion Contract (`DESIGN.md`)

> **Goal:** Enable instant brand re-theming (Clothing, Spices/Masalas, Electronics, Home Goods) by swapping `src/styles/tokens.css` and `src/shared/config/site.config.ts` without touching component files.

---

## 1. Semantic CSS Tokens (`src/styles/tokens.css` + `globals.css`)

Define all visual tokens as CSS custom properties in `src/styles/tokens.css` and expose them to Tailwind v4 via `@theme inline` in `src/app/globals.css`:

- **Surfaces:** `--color-bg`, `--color-surface`, `--color-surface-elevated`
- **Typography:** `--color-fg`, `--color-fg-muted`, `--color-fg-inverse`
- **Brand & Accents:** `--color-accent`, `--color-accent-fg`, `--color-border`, `--color-border-strong`
- **Status:** `--color-success`, `--color-warning`, `--color-danger`
- **Typography Families:** `--font-sans`, `--font-serif` (or `--font-display`), `--font-mono` (configured in `src/shared/config/fonts.ts`)
- **Radii & Spacing:** `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-pill`

**Rule:** Components never hardcode brand hex colors (`#...`). Always use semantic Tailwind classes mapped to tokens (e.g. `bg-bg`, `text-fg`, `border-border`, `bg-accent`).

---

## 2. Layout & Responsive Targets

Verify every component and page from **`320px`** up to large desktop with **zero horizontal overflow** and smooth 60fps animations across all viewports:
- **Mobile Extra-Small (Min):** `320px`
- **Mobile Small:** `360px`
- **Mobile Standard:** `390px`
- **Tablet:** `768px`
- **Desktop:** `1280px`
- **Wide / Large Desktop:** `1600px+` (homepage sections are **full-bleed edge-to-edge** interactive stages rather than boxed `max-w-7xl` containers, using fluid padding `px-5 sm:px-8 lg:px-12 xl:px-16` and `overflow-x-clip` so ultra-wide screens stay expansive with zero horizontal overflow)

### Aspect Ratios & CLS = 0
- Every image and video must live inside `MediaFrame` with an explicit aspect ratio (e.g., `aspect-[4/5]`, `aspect-square`, `aspect-video`) so Cumulative Layout Shift (CLS) stays `0`.

---

## 3. Global Motion Language (`src/shared/animations/animation.config.ts`)

Motion must be **purposeful, editorial, and calm** — never random bouncing or continuous idle loops.

- **Single Source of Truth:** Centralize durations, editorial easing curves (e.g. `[0.22, 1, 0.36, 1]`), stagger intervals, and spring presets in `animation.config.ts`.
- **Allowed Animated Properties:** Only `transform`, `opacity`, and Motion `layoutId`. Never animate `width`, `height`, `top`, `left`, or `margin`.
- **Section Strategy (Full-Bleed & Per-Section Interactive):**
  - **Studio Hero (`HeroSection`):** Full-bleed `min-h-[calc(100svh-4rem)]` edge-to-edge split stage with pointer-tracked depth on the visual half, interactive category jump links, and an immediate Orbital Showcase portal card.
  - **Orbital & Lookbook Showcase (`RunwayShowcase`):** Full-viewport, wheel-driven orbital ring scaled dynamically to the stage (`min(92vh, 86vw, 860px)`). Ring items are **background-free transparent cutouts (`cutout.webp`)** positioned **strictly inside** the ring perimeter (never cards, never overlapping the circle hairline). Hovering updates the live center readout; clicking transitions into `Arc` → `Open` Quick-Inspect with variant selection and wave-to-bag.
  - **Category Filter & Cards (`CategoryShowcase`):** Full-bleed 3-column collection stage (6 products) with `layoutId` category pills, `AnimatePresence` transitions, and direct Quick-Add + View actions.
  - **Material Study (`EditorialSection`):** Full-bleed 50/50 split with interactive Material Study tabs (`Flax Linen`, `Pampore Chili`, `Stoneware`) switching live between ambient `AppVideo` and craft photography.
  - **Curated Index (`FeaturedProducts` & `FeaturedIndexShowcase`):** Full-bleed category cards + interactive sticky Signature Stage where hovering any of the 6 index rows morphs the stage preview and swatch selector.
  - **Product Details:** Swipeable directional gallery, circular texture magnifying loupe (`ImageMagnifier`), `"Front / Detail"` flip toggle, variant-synced image/price transitions, tactile Add-to-Bag micro-drop, and `font-mono` expandable specification accordions.
  - **Checkout:** Calm, minimal validation & summary transitions only — no parallax or distracting motion.
- **Desktop vs. Mobile Parity:**
  - Desktop: pointer/hover reveals, optional layered parallax, optional `MagneticInteraction`.
  - Mobile: touch/swipe rails, lightweight vertical reveals, and vertical fallbacks for pinned/horizontal desktop sequences.
  - **Never gate any essential action behind hover.**
- **Accessibility:**
  - Root `layout.tsx` wraps app in `<MotionConfig reducedMotion="user">`.
  - Lenis smooth scroll (Phase 5 optional) must auto-disable when `prefers-reduced-motion: reduce` is active.

