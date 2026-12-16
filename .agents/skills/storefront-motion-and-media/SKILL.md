---
name: storefront-motion-and-media
description: >-
  Global motion language, Motion (motion/react), optional GSAP/Lenis, AppImage, AppVideo, MediaFrame, and responsive parity. Use when implementing animations, galleries, or media components.
---

# Skill: Storefront Motion & Media

## Media Rules (`AppImage`, `AppVideo`, `MediaFrame`)
- **Zero Layout Shift (CLS = 0):** Always wrap `AppImage` and `AppVideo` inside a fixed-aspect `MediaFrame`.
- **Images:** Use local `.webp` / `.avif` under `public/media/`. Pass accurate `sizes`. Set `priority` / eager loading **ONLY** on the above-the-fold hero image.
- **Videos:** Compressed `.mp4` (H.264, `1–4 MB` max) + `.webp` `poster`.
  - Below-the-fold videos MUST use `preload="none"` and `IntersectionObserver` to play only near the viewport.
  - When `prefers-reduced-motion: reduce` is active, render the `poster` image instead of auto-playing video.

## Global Motion Language (`src/shared/animations/animation.config.ts`)
Centralize durations, editorial easing curves, stagger intervals, and spring presets in `animation.config.ts`. Keep shared primitives minimal and composable: `Reveal`, `Stagger`, `TextReveal`, `Parallax`, `PageTransition`, `ScrollSection`, `MagneticInteraction` (desktop-only).

## Performance & Library Rules
1. **Allowed Properties:** Animate **only `transform`, `opacity`, and Motion `layoutId`**.
2. **Motion vs. GSAP:** Use Motion (`motion/react`) as primary. Use GSAP + `@gsap/react` (Phase 5 optional) ONLY for pinned/scrubbed scroll timelines (`RunwayShowcase`, `OrbitalRingShowcase`). **NEVER animate the same property on the same element with both Motion and GSAP.**
3. **Lenis (Phase 5 optional):** Must disable under `prefers-reduced-motion: reduce` and sync cleanly with GSAP `ScrollTrigger`. Zero scroll-jacking.
4. **Cleanup:** Always clean up GSAP `gsap.context()`, `ScrollTrigger` instances, and `IntersectionObserver`s on unmount.
5. **Accessibility:** Root `src/app/layout.tsx` wraps the app in `<MotionConfig reducedMotion="user">`.

## Section-Specific Motion & Mobile Parity
- **Hero:** Staggered headline/media entrance without blocking CTA or nav.
- **Category Filter & Swatches:** `layoutId` pill/indicator transitions.
- **Product Details:** Crossfade gallery, `ImageMagnifier` zoom, instant slide-over `CartDrawer`.
- **Checkout:** Calm, minimal validation/summary transitions only — no parallax.
- **Mobile Parity:** Desktop supports hover/parallax; mobile uses touch/swipe rails, lightweight vertical reveals, and vertical fallbacks for pinned/horizontal desktop sequences. Never gate an essential action behind hover.

