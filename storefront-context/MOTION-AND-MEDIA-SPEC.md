# Motion & Media Specification

## 1. Global Motion Language (`src/shared/animations/animation.config.ts`)
All motion tokens live in one file:
- `MOTION_DURATIONS`: `fast` (0.18s), `base` (0.32s), `editorial` (0.6s), `slow` (0.85s)
- `MOTION_EASINGS`: `editorial` (`[0.22, 1, 0.36, 1]`), `smooth` (`[0.4, 0, 0.2, 1]`)
- `MOTION_SPRINGS`: `snappy` (for `layoutId` pills/swatches), `drawer` (for `CartDrawer`)
- `MOTION_STAGGER`: `tight` (0.04s), `base` (0.08s)

## 2. Shared Animation Primitives (`src/shared/animations/`)
- `Reveal` — Viewport-triggered `opacity` + `translateY` reveal (`once: true`).
- `Stagger` — Parent container orchestrating child `Reveal` timing.
- `TextReveal` — Masked headline/editorial line reveal.
- `Parallax` — Subtle scroll-linked `transform` offset (desktop/capable devices).
- `PageTransition` — Lightweight route transition wrapper.
- `ScrollSection` — Container for optional Phase 5 GSAP `ScrollTrigger` sequences.
- `MagneticInteraction` — Subtle desktop-only pointer pull on hero/featured CTAs.

## 3. Section-by-Section Motion Rules
| Section | Motion Strategy |
| :--- | :--- |
| **Hero** | Choreographed staggered headline + media reveal; never blocks nav or primary CTA. |
| **Category Filter** | `Motion` `layoutId` active pill highlight. |
| **Product Cards** | Smooth image crossfade on hover/tap; never gate Quick Add behind hover on mobile. |
| **Editorial / Story** | `Reveal` / `TextReveal` / clip-path reveals; optional GSAP pinned/horizontal sequence in Phase 5. |
| **Runway / Orbital** | Optional sections enabled only in `homepage.data.ts`; vertical fallback on mobile. |
| **Product Details** | Gallery crossfade, `ImageMagnifier` zoom, `layoutId` variant pills, accordion transitions. |
| **Cart Drawer** | Crisp slide-over spring (`transform` + backdrop `opacity`). |
| **Checkout** | Calm, minimal validation & summary transitions only. No parallax. |

## 4. Hard Media & Performance Rules
- Animate **ONLY `transform`, `opacity`, and Motion `layoutId`**.
- Never animate the same property on an element with both Motion and GSAP.
- Wrap root in `<MotionConfig reducedMotion="user">`.
- `AppImage`: `.webp`/`.avif` inside fixed-aspect `MediaFrame` (CLS = 0). `priority` ONLY on above-the-fold hero image.
- `AppVideo`: `.mp4` (H.264, 1–4 MB) + `.webp` `poster`. Below-the-fold videos use `preload="none"` + `IntersectionObserver`. Render `poster` when `prefers-reduced-motion: reduce`.
- Lenis smooth scroll (Phase 5 optional): disabled under `prefers-reduced-motion: reduce`; synced with GSAP `ScrollTrigger`.

