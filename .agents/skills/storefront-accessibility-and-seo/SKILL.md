---
name: storefront-accessibility-and-seo
description: >-
  Accessibility, keyboard navigation, reduced-motion, Next.js SEO metadata, error/not-found boundaries, and responsive audit rules. Use when building pages, drawers, modals, or running QA audits.
---

# Skill: Storefront Accessibility, SEO & Responsiveness

## Accessibility (A11y)
- **Keyboard & Focus:**
  - Every interactive control (buttons, variant pills/swatches, drawer close, mobile menu, quantity steppers) must be keyboard-reachable (`Tab`, `Enter`, `Space`, `Escape`).
  - `Drawer` (`CartDrawer`, `MobileMenu`) and `Dialog` must trap focus while open, close on `Escape`, and restore focus to the trigger element on close.
  - Provide visible `focus-visible` outlines using semantic tokens.
- **Semantic HTML & ARIA:**
  - Use `<main>`, `<header>`, `<nav>`, `<footer>`, proper heading hierarchy (`h1` once per page).
  - Meaningful `alt` text on all `ProductMedia` images; `aria-label` on icon-only buttons (`IconButton`).
  - Announce form errors (`aria-invalid`, `aria-describedby`) in checkout.
- **Reduced Motion:**
  - `<MotionConfig reducedMotion="user">` in `src/app/layout.tsx`.
  - `AppVideo` renders `.webp` poster when `prefers-reduced-motion: reduce` is active.
  - Lenis smooth scroll disables when `prefers-reduced-motion: reduce` is active.

## SEO & Routing Boundaries
- **Dynamic Metadata:** `/products/[slug]/page.tsx` exports `generateMetadata()` using the product's `name`, `shortDescription`, and primary image.
- **Static/Global Metadata:** `src/app/layout.tsx` configures title template, description, and `site.config.ts` defaults.
- **Error & 404 Boundaries:**
  - `src/app/not-found.tsx` handles unknown routes and unknown product slugs (`notFound()`).
  - `src/app/error.tsx` provides a recoverable client error boundary.

## Responsive Audit Targets
Verify every route (`/`, `/products/[slug]`, `/checkout`) and `CartDrawer` from **`320px`** to large desktop:
- **`320px`**, **`360px`**, **`390px`**, **`768px`**, **`1280px`**, **`1600px+`**
- Requirement: **Zero horizontal page overflow** (`document.documentElement.scrollWidth <= window.innerWidth`) and smooth, non-clipped animations on every viewport.

