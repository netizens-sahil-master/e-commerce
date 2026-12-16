# Motion & Media Specification

## 1. Global Motion Language (`src/shared/animations/animation.config.ts`)
All motion tokens live in one file:
- `MOTION_DURATIONS`: `fast` (0.2s), `base` (0.4s), `slow` (0.65s), `curtain` (0.72s), `hero` (0.85s)
- `MOTION_EASINGS`: `editorial` (`[0.22, 1, 0.36, 1]`), `subtle` (`[0.25, 0.1, 0.25, 1]`)
- `MOTION_SPRINGS`: `pill` (`380/32`), `drawer` (`320/34`), `orbital` (`240/28`), `dimensional` (`280/26`)
- `MOTION_STAGGER`: `tight` (0.04s), `base` (0.07s), `relaxed` (0.12s)

## 2. Shared Animation Primitives (`src/shared/animations/`)
- `Reveal` — Viewport-triggered `opacity` + `translateY` reveal (`once: true`).
- `Stagger` / `StaggerItem` — Parent container orchestrating child entrance timing.
- `TextReveal` — Masked headline/editorial line reveal (supports `immediate` for Hero).
- `ImageReveal` — `overflow-hidden` curtain/scale reveal (`transform` + `opacity` only).
- `HairlineRule` — GPU `scaleX` architectural rule reveal.
- `ScrollSection` — Sticky scroll container for desktop horizontal/arc choreography with mobile fallback.
- `Parallax` — Subtle scroll-linked `transform` offset (desktop/capable devices).
- `PageTransition` — Lightweight route transition wrapper.
- `MagneticInteraction` — Pointer-tracked `useMotionValue`/`useSpring` pull on desktop CTAs.

## 3. Data-Driven Interaction Presets (`Product.motionPreset`)
Category-agnostic product motion driven via `src/data/products/` (`"turn" | "pack-drop" | "precision" | "tilt"`):
- `"turn"`: 3D degree hover turn (`rotateY`/`rotateZ`) + front/back angle crossfade.
- `"pack-drop"`: Pack-size/weight price roll + tactile floating pack-to-bag drop micro-animation.
- `"precision"`: Color/tier swatch halo + dimensional angle shift + calibrated price/spec transitions.
- `"tilt"`: Pointer-tracked 3D perspective tilt + secondary angle crossfade.

## 4. Section-by-Section Motion Rules
| Section | Motion Strategy |
| :--- | :--- |
| **Hero** | Asymmetric studio-framed entrance, masked headline, subtle scroll depth; never blocks nav or primary CTA. |
| **Orbital / Lookbook (`RunwayShowcase`)** | Desktop `Orbital` (`Circle` → Click Rotation & Radial Arc Zoom + Floating Dark Card → `layoutId` `"Open"` Quick-Inspect Morph) ↔ `Grid` toggle; mobile touch rail + bottom-docked preview sheet; static grid under reduced motion. |
| **Category Filter & Product Cards** | `Motion` `layoutId` active pill highlight, `AnimatePresence` filtered grid, dual-image 3D hover/turn crossfades, visible `actionSlot`. |
| **Editorial / Story** | `ImageReveal` curtain + `TextReveal` + `HairlineRule` + desktop `Parallax`. |
| **Product Details** | Swipeable directional gallery, circular macro loupe (`ImageMagnifier`), `"Front / Detail"` flip toggle, `layoutId` variant pills & swatches, rolling `ProductPrice`, Add-to-Bag micro-drop, `font-mono` expandable spec accordions. |
| **Cart Drawer** | Crisp slide-over spring (`transform` + backdrop `opacity`). |
| **Checkout** | Calm, minimal validation & summary transitions only. No parallax. |

## 5. Hard Media & Performance Rules
- Animate **ONLY `transform` (including 3D perspective rotations/scale), `opacity`, and Motion `layoutId`**.
- Never animate the same property on an element with both Motion and GSAP.
- Wrap root in `<MotionConfig reducedMotion="user">`.
- `AppImage`: Real studio `.webp`/`.avif` (no solid/gradient placeholders) inside fixed-aspect `MediaFrame` (CLS = 0). `priority` ONLY on above-the-fold hero image.
- `AppVideo`: High-quality `.mp4` (H.264, 1–4 MB) + `.webp` `poster`. Below-the-fold videos use `preload="none"` + `IntersectionObserver`. Render `poster` when `prefers-reduced-motion: reduce`.

