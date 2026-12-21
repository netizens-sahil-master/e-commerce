# Reusable Animated E-Commerce Storefront — Agent Contract

**Flexible Storefront** — Category-agnostic, editorial, highly animated e-commerce storefront built on **Next.js App Router** with **Feature-Sliced Design (FSD-lite) + Shared Framework Adapters**. Swapping configuration (`site.config.ts`, `tokens.css`) and local data (`src/data/`) transforms the exact same codebase into Clothing, Spices/Masalas, Electronics, or Home Goods with zero category-specific UI branching.

**Current Scope:** Frontend-only interactive storefront using local typed data (`src/data/`) and local media (`public/media/`). No backend, database, auth, payment gateway, CMS, or WebGL/3D engine.

Priority on every decision: **Correctness > Accessibility & Performance > Existing FSD Conventions > Simplicity > Visual Polish.**

---

## 1. Stack & Commands

Next.js (App Router) · React · TypeScript (`strict`) · Tailwind CSS v4 (`@theme inline` + `src/styles/tokens.css`) · Motion (`motion/react`) · Zustand (`persist`) · React Hook Form + Zod · Lucide React · `clsx` + `tailwind-merge` · GSAP + `@gsap/react` & Lenis (Phase 5 optional) · Vitest + React Testing Library + Playwright + ESLint.

| Task | Command |
| :--- | :--- |
| Dev server | `npm run dev` |
| Type-check | `npx tsc --noEmit` |
| Lint | `npm run lint` |
| Unit / Component tests | `npx vitest run` |
| E2E tests | `npx playwright test` |
| Production build | `npm run build` |

- Always run `npx tsc --noEmit` and `npm run lint` after non-trivial changes.
- Verify responsive layout from **`320px`** to large desktop (**`320px`**, **`360px`**, **`390px`**, **`768px`**, **`1280px`**, and **`1600px+`**) with **zero horizontal page overflow** and smooth animations across all viewports.
- Use `import type` for type-only imports.

---

## 2. Architecture (FSD-Lite + Framework Adapters)

```text
src/app/  ──▶  src/features/  ──▶  src/entities/  ──▶  src/shared/
                   │                                       ▲
                   └──────────▶  src/data/  ───────────────┘
```

### Layer Responsibilities
- `src/app/` — Thin Next.js routing, metadata, `layout.tsx` (fonts + `<MotionConfig reducedMotion="user">`), `globals.css`, `not-found.tsx`, `error.tsx`, and `(storefront)/` route group (`/` , `/products/[slug]`, `/checkout`).
- `src/features/` — Interactive user flows & page compositions (`home/`, `product-details/`, `cart/`, `checkout/`, `navigation/`).
- `src/entities/` — Core domain models & reusable domain UI (`product/`, `category/`, `media/`). Zero page-level side effects.
- `src/shared/` — Zero business/domain knowledge; 100% reusable (`ui/primitives/`, `ui/media/`, `ui/navigation/`, `ui/layout/`, `ui/feedback/`, `animations/`, `hooks/`, `lib/`, `config/`, `types/`).
- `src/data/` — Isolated local data boundary (`products/`, `categories/`, `homepage/`, `looks/`) replaceable by a real API later.
- `src/styles/` — Semantic CSS custom properties (`tokens.css`).

*Do NOT create a generic `src/components/` dumping ground.*

---

## 3. Hard Storefront Invariants (Never Negotiable)

1. **Unidirectional Imports:**
   - `app/` → `features/`, `entities/`, `shared/`, `data/`
   - `features/` → `entities/`, `shared/`, `data/`
   - `entities/` → **ONLY `shared/`** (never `features/` or `app/`. E.g., `ProductCard` accepts `actionSlot` or `onQuickAdd` prop instead of importing `cart.store.ts`).
   - `shared/` → **ONLY `shared/`** and external packages.
2. **Framework Adapters Only:**
   - Never import `next/image` or `next/link` directly in `app/`, `features/`, or `entities/`. Always use `AppImage`, `AppVideo`, and `AppLink` from `src/shared/ui/`.
3. **Server Components by Default:**
   - Keep `app/` pages and static sections as Server Components. Add `"use client"` only at the smallest interactive leaf boundary.
4. **Category-Agnostic Catalog & Variants:**
   - Never write `if (category === "clothing")` or category-specific UI branches.
   - `ProductCard`, `VariantSelector`, and `ProductPurchasePanel` render `optionGroups` (`displayType`: `"pills" | "swatch" | "select"`) and `attributes` generically.
   - Zero-option products still have **1 default variant** (`optionValueIds: {}`) so cart and checkout never branch.
5. **Money & Hydration Safety:**
   - Money is always integer minor units (`amountMinor: 149900` = ₹1,499.00) formatted via `formatMoney()`.
   - Zustand `persist` reads `localStorage` only after client mount (`useHasHydrated`) — zero SSR hydration warnings.
6. **Motion & Media Discipline:**
   - Animate **only `transform`, `opacity`, and Motion `layoutId`**.
   - Never animate the same property with both Motion and GSAP.
   - Wrap root in `<MotionConfig reducedMotion="user">`. Below-the-fold videos use `preload="none"`, `IntersectionObserver`, and render `.webp` `poster` when `prefers-reduced-motion: reduce`.

---

## 4. Rules, Context & Skills Index

| Concern | Source | When |
| :--- | :--- | :--- |
| Clean code & TypeScript rules | `.agents/rules/01-clean-code.md` | Always before writing code |
| FSD boundaries & invariants | `.agents/rules/02-fsd-and-invariants.md` | Every architectural or component decision |
| Context specification index | `.agents/rules/03-context-index.md` | To locate the right spec in `storefront-context/` |
| UI, media & motion rules | `.agents/rules/04-ui-system.md` | Any UI, media, or animation work |
| Memory, WebGL & lifecycle rules | `.agents/rules/05-memory-and-lifecycle.md` | Always for WebGL/3D, canvases, textures, portals, timers, loaders, or large media |
| Design tokens & breakpoints | `DESIGN.md` | Styling, theming, responsive checks |
| Domain skills | `.agents/skills/storefront-*/SKILL.md` | Activated per task domain (includes `storefront-memory-and-performance`) |

