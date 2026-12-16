# Design-First & Dimensional Animation Implementation Plan

**Project:** Atelier Flexible — Category-Agnostic Editorial Storefront  
**Scope:** Landing Page (`/`) and Product Details Page (`/products/[slug]`)  
**Out of Scope:** `/checkout`, `CartDrawer` redesign, `Header`/`Footer` standalone redesign, future routes  
**Updated:** December 16, 2026

---

## A. Reference Analysis & Core Design Mandate

Full findings from live browser + full-length video inspection (`store.elevenlabs.io` + all 6 Instagram reels) and References A–F are documented in [ANIMATION_RESEARCH.md](./ANIMATION_RESEARCH.md).

**Core Mandate:** Do **not** leave the site looking like a generic template with fade-ins attached. Establish a **studio-grade editorial design first** (warm stone studio canvas, frameless product photography, sculptural spatial layouts, floating dark preview cards, mixed serif + italic typography, and `font-mono` technical details), then drive **dimensional 3D & variant-triggered animations** across both desktop and mobile using **100% real studio images and crisp motion videos** (replacing all existing `2–5 KB` gradient placeholders).

---

## B. Current Project & Media Audit

### 1. Codebase & Architecture Audit
- **Stack:** `next@16.5.2` (App Router), `react@19.3.1`, `tailwindcss@4.3.3`, `motion@15.0.3`, `zustand@5.1.0`, `react-hook-form@7.93.0`, `zod@4.6.7`, `lucide-react@1.93.0`, `vitest@3.2.7`, `@playwright/test@1.66.0`.
- **Baseline Checks:** `npx tsc --noEmit` and `npx vitest run` (`11` files, `24` tests) pass.
- **Architectural Strengths:** Clean FSD-lite layers (`app/` -> `features/` -> `entities/` -> `shared/`), `<MotionConfig reducedMotion="user">`, `MediaFrame` (`CLS = 0`), `AppVideo` (`IntersectionObserver` + reduced-motion poster fallback), `ProductCard` decoupled via `actionSlot`, and strict category-agnostic selectors.

### 2. Local Media Audit (Critical Finding — All Existing Assets Are Placeholders)
Inspection of `public/media/` revealed that **every existing `.webp` (`1.5 KB–4.9 KB`) and `.mp4` (`17 KB`) file is a solid/gradient placeholder rectangle**:
- `public/media/banners/`: `hero-desktop.webp` (`4.9K`), `hero-mobile.webp` (`3.6K`)
- `public/media/categories/`: `apparel.webp` (`2.3K`), `objects.webp` (`1.9K`), `pantry.webp` (`3.1K`)
- `public/media/products/linen-overshirt/`: `main.webp`, `black.webp`, `sand.webp`, `detail.webp`, `poster.webp` (`1.5K–2.9K`) + `showcase.mp4` (`17K`)
- `public/media/products/kashmiri-chili-masala/`: `main.webp`, `pack-250g.webp`, `pack-1kg.webp`, `poster.webp` (`1.5K–3.2K`) + `pouring.mp4` (`17K`)
- `public/media/products/ceramic-pourover-kettle/`: `main.webp` (`3.3K`), `angle.webp` (`2.0K`)
- `public/media/products/merino-knit-beanie/`: `main.webp` (`2.8K`), `charcoal.webp` (`1.6K`), `olive.webp` (`2.5K`)

**Resolution (No Demo Placeholders):**
1. **Real Studio Photography (`.webp`):** Generate high-resolution studio product & editorial photography via `image-generator` (Nano Banana) matched to our warm stone studio background (`#f2f0ea` / `#f6f5f1`) so products float seamlessly with zero boxy edges (as seen in *ElevenLabs Store*, *TUFT*, *Fable*, and *Meadowlay Farm*).
2. **Real Motion Videos (`.mp4`, 1–3 MB H.264):** Replace the `17 KB` gradient loops (`showcase.mp4`, `pouring.mp4`) either with downloaded royalty-free stock studio clips (if network download is approved) or crisp 60fps `ffmpeg` multi-angle studio motion reels synthesized directly from our high-resolution generated studio photography (plus matching high-res `.webp` posters).

### 3. Representative 4-Category Showcase Coverage
Currently `src/data/` has 3 categories (`apparel`, `pantry`, `objects`). To demonstrate to the Project Manager that **Clothing, Masalas/Food, Home Objects, AND Electronics** all trigger rich category-appropriate dimensional animations under one category-agnostic engine:
- Add a 4th category **`electronics`** (`Audio & Desk Tech`) + product **`Monolith Desk Speaker`** (with `Finish` swatches: `Matte Obsidian`, `Warm Silver`; `Edition` pills: `Standard`, `Studio Pro` with variant pricing, image jumps, and `motionPreset: "precision"`).
- Update `tests/unit/product.repository.test.ts` (`categories.length === 4`) alongside `looksData` (`5` looks or `4` featured looks). *(Note: If you prefer keeping strictly 3 categories, `Monolith Desk Speaker` can live inside `objects` instead—flagged for review.)*

---

## C. Phase 1 — Design-First Visual & Studio Overhaul (Before Animation Polish)

### 1. Tokens & Typography (`src/styles/tokens.css`, `src/app/globals.css`)
- **Seamless Studio Palette:** Align `--color-bg` (`#f6f5f1`), `--color-surface` (`#edebe5`), `--color-surface-elevated` (`#ffffff`), `--color-accent` (`#1c1b18`), `--color-border` (`#e2dfd7`) so studio photography blends into cards and sections without jarring boxes.
- **Editorial Typography System:**
  - Mixed serif + italic headline emphasis (`font-serif` regular + *`italic`* secondary phrase, inspired by *Fable* Reel 6).
  - Giant low-contrast watermark typography (`ATELIER`) behind spatial showcases (inspired by *TUFT* Reel 5).
  - Crisp `font-mono tabular-nums` for prices, SKU readouts, variant counters, and measurement/specification accordions (inspired by *ElevenLabs Store* & *Scout Motors*).

### 2. Landing Page (`/`) Layout Redesign (Preserving `RenderHomeSections`)
1. **Studio Hero (`HeroSection.tsx`):**
   - Replace the plain overlaid banner with an **asymmetric full-viewport editorial stage**: bold mixed-serif headline + architectural hairline + magnetic CTA on the left/foreground, paired with a **3D-depth studio product composition** on desktop (and clean vertical `3/4` studio hero on mobile), zero nav/CTA blocking.
2. **Signature Orbital Lookbook & `"Open"` Stage (`RunwayShowcase.tsx`):**
   - Elevate from a passive horizontal rail into the centerpiece spatial browser (inspired by *ElevenLabs Store* + *Reels 1, 3, 5, 6*):
     - **`Orbital` ↔ `Grid` pill toggle** (`layoutId`).
     - **Stage 0 (Orbital Ring):** Hairline circular track over `ATELIER` watermark, products arranged cleanly around the ring with hover front/back turn.
     - **Stage 1 (Click → Rotate & Radial Arc Zoom + Floating Dark Preview Card):** Clicking any piece rotates the ring to center it, zooms into a sweeping vertical arc (active item large on left, neighbors peeking above/below), and reveals a floating `#1c1b18` rounded preview card with title, price, thumbnail, and **`"Open"`** pill.
     - **Stage 2 (`"Open"` → Cream Wash + `layoutId` Morph to Full Quick-Inspect Panel):** Softens background arc items behind a cream wash and morphs the dark card into an expanded Quick-Inspect panel (`"Close"` pill, thumbnails, description, live `VariantSelector`, `"Add to Bag"`, `"View Full Page"`).
3. **Interactive Collection & Category Filter (`CategoryShowcase.tsx` & `ProductCard.tsx`):**
   - Frameless `#edebe5` rounded studio tiles (`rounded-lg`), `layoutId` category pills with live `font-mono` count, `AnimatePresence` filtered grid, inline swatch dots/option counts on every card, and `actionSlot` always visible on touch devices.
4. **Material Film (`EditorialSection.tsx`), Featured Grid (`FeaturedProducts.tsx`), & Ethos (`BrandStory.tsx`):**
   - Frameless background-matched video study (`AppVideo`), `HairlineRule` dividers, and numbered architectural craft pillars (`01–03`).

### 3. Product Details Page (`/products/[slug]`) Layout Redesign
- **Left (`lg:col-span-7`) — Studio Stage (`ProductGallery.tsx` + `ImageMagnifier.tsx`):**
  - Seamless `#edebe5` framed stage, vertical/horizontal thumbnail rail with `layoutId` active frame, `"Front / Detail"` flip pill, slide index (`01 / 05`), and **Circular Macro Texture Loupe** + lightbox `Dialog`.
- **Right (`lg:col-span-5`, sticky) — Tactile Purchase Panel (`ProductPurchasePanel.tsx`):**
  - Mixed editorial header, animated price & discount badges, `layoutId` variant pills & spring swatches, quantity stepper, SKU/stock readout, and morphing `Add to Bag` button with pack-to-bag drop micro-animation.
- **Below Fold — Expandable `font-mono` Spec & Care Accordion (`ProductInformation.tsx`) + `RelatedProducts.tsx`.**

---

## D. Phase 2 — Data-Driven Dimensional & Variant-Triggered Animations

To give **Clothing, Masalas/Food, Electronics, and Home Objects** distinct, meaningful 3D/dimensional animations **without** `if (category === ...)` code branches, `Product` declares an optional `motionPreset?: "turn" | "pack-drop" | "precision" | "tilt"` in `src/data/products/products.data.ts`:

| Preset | Example Product(s) | Hover & Card Motion | Variant Change Motion | Add-to-Bag / Action Motion |
| :--- | :--- | :--- | :--- | :--- |
| **`"turn"`** | *Relaxed Linen Overshirt*, *Ribbed Merino Beanie* | **3D Degree Garment Turn:** Desktop hover applies `perspective(900px) rotateY(8deg) rotateZ(-1.2deg)` + smooth crossfade from front (`media[0]`) to back/detail (`media[1]`). | Swatch click (`Black` ↔ `Warm Sand`) triggers a directional 3D turn-crossfade (`rotateY` + `opacity`) to the color's studio photo + spring swatch ring. | Smooth thumbnail pulse + morphing `Add to Bag` → `Added to Bag` checkmark + `CartDrawer` slide. |
| **`"pack-drop"`** | *Single-Origin Kashmiri Chili* (Masalas / Food) | **Tactile Pack Lift:** Subtle 3D elevation tilt (`rotateX` + `scale(1.03)`) revealing secondary tin/pack view (`pack-250g.webp`), plus pack-size range chip (`100 g – 1 kg`). | Selecting pack weights (`100 g` → `250 g` → `1 kg`) triggers a **pack-scale pulse**, slides into the matching pouch/tin image, and **rolls the price vertically** (`₹249` → `₹549` → `₹1,799`). | **Basket/Bag Drop Micro-Animation:** Clicking `Add to Bag` launches a crisp miniature product-pack thumbnail along a smooth GPU arc toward the top-right Shopping Bag badge before opening `CartDrawer`. |
| **`"precision"`** | *Monolith Desk Speaker* (Electronics) | **Precision 3D Tilt:** Pointer-tracked `useMotionValue`/`useSpring` 3D tilt (`rotateX`/`rotateY`) + crisp angle swap (`main` ↔ `detail`) + inline finish swatch dots. | Switching **Finish** (`Obsidian` ↔ `Warm Silver`) or **Edition** (`Standard` ↔ `Studio Pro`) triggers a **radial swatch halo pulse**, 3D dimensional media flip, **vertical price roll**, and spec badge transition. | Precision click feedback + miniature thumbnail arc to bag + `Added to Bag` confirmation. |
| **`"tilt"`** | *Stoneware Pour-Over Kettle* (Home Objects / default) | **Sculptural 3D Tilt:** Smooth pointer-tracked `rotateX`/`rotateY` perspective depth + crossfade to angled profile (`angle.webp`). | Zero-option products still run full gallery angle turns, circular loupe inspection, and quantity roll cleanly. | Smooth thumbnail arc to bag + `Added to Bag` confirmation. |

---

## E. Detailed Component Maps (`/` and `/products/[slug]`)

### Landing Page (`/`)
| Section / Component | Proposed Animation | Trigger | Timing & Easing | Desktop (`>= 1024px`) | Mobile (`320px–767px`) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`HeroSection`** | `TextReveal` masked lines (`immediate`), `ImageReveal` studio settle (`1.06 -> 1`), desktop 3D pointer/scroll depth, `HairlineRule`, `MagneticInteraction` CTA, scroll cue. | Mount + `useScroll` | Headline `0.75s`, settle `0.95s`, `editorial: [0.22, 1, 0.36, 1]` | Asymmetric studio stage + scroll depth + magnetic CTA | Vertical `3/4` studio framing, parallax off, CTA immediately tappable |
| **`RunwayShowcase`** | `Orbital` ↔ `Grid` `layoutId` toggle; Ring click rotation → 4× Arc zoom + Floating Dark Card → `layoutId` `"Open"` Quick-Inspect Morph; cream wash; arc scroll stepping. | Click item, `"Open"`/`"Close"`, arrow/scroll, `Orbital`/`Grid` | Ring `spring.orbital` (`240/28`), morph `spring.drawer` (`320/34`) | Full Orbital Ring ↔ Zoomed Arc ↔ Dark Morph Panel + Grid mode | Touch-swipeable arc rail + bottom-docked dark preview sheet (`Open` / `Close`); static grid under reduced motion |
| **`CategoryShowcase` + `ProductCard`** | `layoutId` category pills, `AnimatePresence` filtered grid, preset-aware 3D hover turn/tilt + dual-image crossfade, inline swatch dots. | Pill click, hover/focus-within | Pill `380/32`; grid `0.32s`; image swap `0.4s` | 3D perspective tilt/turn + secondary photo swap | Touch tap navigation, zero hover-gated actions, clean wrapping pills |
| **`EditorialSection`** | `ImageReveal` curtain wipe around `AppVideo`, desktop `Parallax`, `HairlineRule`, `TextReveal`, `MagneticInteraction`. | Viewport (`once: true`) + `useScroll` | Curtain `0.72s`, stagger `0.07s` | 6/6 split with smooth vertical parallax | Stacked vertical layout, `poster.webp` fallback under reduced motion |
| **`FeaturedProducts` + `CategoryCard`** | `HairlineRule`, `TextReveal`, staggered `CategoryCard` grid (3D hover lift + arrow slide) + staggered `ProductCard` grid. | Viewport (`once: true`) | Stagger `0.07s`, item `0.45s` | 4-column desktop grid with dimensional card hovers | 1–2 col responsive grid, lightweight vertical entrance |
| **`BrandStory`** | `TextReveal` + `HairlineRule` (`scaleX: 0 -> 1`) top rules + numbered pillars (`01`–`03`). | Viewport (`once: true`) | Rule `0.55s`, stagger `0.08s` | 3-column architectural layout | Stacked 1-column cards |

### Product Details Page (`/products/[slug]`)
| Component | Proposed Animation | Trigger | Timing & Easing | Desktop | Mobile |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`ProductDetailsPage`** | `PageTransition` subtle wrapper + breadcrumb fade. | Route mount | `0.35s` `editorial` | Sticky purchase column (`lg:sticky lg:top-24`) | Natural vertical flow |
| **`ProductGallery` + `MediaGalleryThumbnail` + `ImageMagnifier`** | Directional 3D slide + crossfade, `layoutId` active thumbnail ring, `"Front / Detail"` flip toggle, touch swipe (`drag="x"`), slide counter, **circular macro texture loupe** (`useMotionValue`/`useSpring`) + lightbox `Dialog`. | Thumbnail click, swipe, angle toggle, variant change, hover | Slide `0.28s` `editorial`; thumb ring `380/32` | Pointer-follow `2x` circular loupe + click lightbox | Touch swipe `drag="x"` + prev/next + tap lightbox |
| **`VariantSelector`** | Per-group `layoutId` pills, spring circular swatch rings + radial selection halo, clear disabled unavailable states. | Option click/tap | `spring.pill` (`380/32`) | Smooth indicator glide + hover contrast | `>= 36px–44px` tap targets, zero hover-gated info |
| **`ProductPrice` + `ProductPurchasePanel`** | Keyed `AnimatePresence` vertical price roll, quantity stepper roll, **Add-to-Bag miniature pack/thumbnail drop arc** + morphing `Add to Bag` → `Added to Bag` checkmark inside `MagneticInteraction`. | Variant change, quantity click, Add to Bag | `0.22s–0.45s` `editorial` | Magnetic CTA + flying thumbnail drop to bag + `CartDrawer` | Tactile tap scale + clean bag drop indicator + `CartDrawer` |
| **`ProductInformation`** | `HairlineRule` + staggered `<dl>` specs + expandable `font-mono` Specification & Care accordions (`aria-expanded`). | Viewport + click/tap | `0.28s` `editorial` | 6/6 split + interactive accordions | Stacked accordions with full touch area |
| **`RelatedProducts`** | `HairlineRule` + `TextReveal` + staggered `ProductCard` grid with preset hover turns/tilts. | Viewport (`once: true`) | Stagger `0.07s` | 4-col grid | 1–2 col grid |

---

## F. Shared Animation Architecture & Dependency Decisions

- **Primary & Sole Engine:** `motion@15.0.3` (already installed). Zero GSAP or Lenis added—pure Motion handles sticky/orbital arcs, `layoutId` FLIP morphs, `useMotionValue`/`useSpring` 3D tilt & circular loupe, `drag="x"` touch swipe, and `<MotionConfig reducedMotion="user">` with zero bundle bloat or dual-library conflicts.
- **Shared Primitives (`src/shared/animations/`):**
  - Refine: `animation.config.ts` (`curtain`, `orbital`, `dimensional`), `TextReveal` (`immediate`), `MagneticInteraction` (`useMotionValue`/`useSpring`).
  - Add: `ImageReveal.tsx`, `HairlineRule.tsx`, `ScrollSection.tsx`, `TiltCard.tsx` (optional pointer-tracked 3D perspective wrapper disabled on coarse pointers/reduced motion).
- **Strict GPU Rule:** Animate **only `transform` (including 3D `perspective`, `rotateX/Y/Z`, `scale`, `translate3d`), `opacity`, and Motion `layoutId`**.

---

## G. Incremental Implementation Sequence

1. **Step 1 — Real Studio Media Generation & Video Downloads:**
   - Generate warm-stone studio `.webp` photography for Hero banners, all 3 Categories, and all 4 Products (multiple angles + macro detail shots) using `image-generator`.
   - Download real royalty-free HD stock `.mp4` videos (`showcase.mp4`, `pouring.mp4`), compress cleanly with `ffmpeg` (`1–4 MB`, H.264), and pair with matching `.webp` posters.
2. **Step 2 — Schema & Data Upgrade (`product.types.ts`, `product.schema.ts`, `products.data.ts`, `looks.data.ts`):**
   - Keep strictly 3 categories (`apparel`, `pantry`, `objects`) and add optional `motionPreset` (`"turn" | "pack-drop" | "precision" | "tilt"`) so every product type gets tailored dimensional motion with zero category `if/else` branching.
3. **Step 3 — Shared Animation Primitives & Tests (`src/shared/animations/`, `src/styles/tokens.css`, `src/app/globals.css`):**
   - Refine `animation.config.ts`, `TextReveal`, `MagneticInteraction`; build `ImageReveal`, `HairlineRule`, `ScrollSection`, `TiltCard`; expand `MotionPrimitives.test.tsx`.
4. **Step 4 — Entity Components (`ProductCard`, `CategoryCard`, `ProductGallery`, `MediaGalleryThumbnail`, `ImageMagnifier`, `VariantSelector`, `ProductPrice`):**
   - Implement preset-driven 3D hover turn/tilt & dual-image swap, circular macro loupe, swipeable directional gallery + `"Front / Detail"` flip toggle, `layoutId` variant pills & swatch halo, and rolling price.
5. **Step 5 — Landing Page (`/`) Sections:**
   - Upgrade `HeroSection`, `RunwayShowcase` (Orbital ↔ Grid + Arc Zoom + `"Open"` Dark Card Morph + mobile bottom sheet), `CategoryShowcase`, `EditorialSection`, `FeaturedProducts`, and `BrandStory`.
6. **Step 6 — Product Details Page (`/products/[slug]`):**
   - Upgrade `ProductPurchasePanel` (Add-to-Bag micro-drop arc + morphing button), `ProductInformation` (`font-mono` expandable spec & care accordions), `RelatedProducts`, and `PageTransition`.
7. **Step 7 — Full Responsive, Accessibility & Quality Validation:**
   - Run `npx tsc --noEmit`, `npm run lint`, `npx vitest run`, `npm run build`, and `npx playwright test` across **`320px`, `360px`, `390px`, `768px`, `1280px`, and `1600px+`**, verifying `prefers-reduced-motion: reduce`, zero horizontal overflow, zero hydration/console errors, and smooth interactions across Apparel, Masalas, Home Objects, and Electronics.

---

## H. Risk Analysis & Mitigations

| Risk | Mitigation |
| :--- | :--- |
| **FSD-lite import violations (`entities/` importing `features/`)** | Keep `ProductCard`, `VariantSelector`, `ProductGallery`, and `ImageMagnifier` importing strictly from `shared/` (plus `entities/` internal models); keep Add-to-Bag store & basket drop orchestration inside `features/` (`RunwayShowcase`, `ProductPurchasePanel`). |
| **Mobile horizontal overflow from 3D/orbital/swipe transforms** | Wrap stages in `overflow-x-clip` / `overflow-hidden`, keep `< 1024px` Orbital Showcase in vertical-arc / touch rail + bottom sheet mode, and verify all 6 Playwright viewports (`320px`–`1600px`). |
| **3D perspective / `layoutId` flicker or hydration warnings** | Gate pointer-only 3D tilt & circular loupe behind `useMediaQuery("(pointer: fine)") && !prefersReducedMotion`; use `initial={false}` on `AnimatePresence` around SSR content; scope every `layoutId` uniquely. |
| **Disabled/unavailable variant bypass** | Preserve `disabled={!available}` on `VariantSelector` and `disabled={!isAvailable}` on `ProductPurchasePanel` (and `RunwayShowcase` quick-inspect) with zero changes to `product.selectors.ts` validation rules. |
