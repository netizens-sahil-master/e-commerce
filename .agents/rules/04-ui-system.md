# UI, Media & Motion System Rules

## 1. Component Reuse (Zero-Tolerance)
- Always reuse primitives from `src/shared/ui/` (`Button`, `IconButton`, `Badge`, `Input`, `Select`, `Checkbox`, `Dialog`, `Drawer`, `Skeleton`, `Container`, `Section`, `Stack`, `Grid`, `EmptyState`, `ErrorState`, `LoadingState`).
- Never hardcode raw `<img>` or `<Link>` from `next/link` in features/entities; use `AppImage`, `AppVideo`, `MediaFrame`, `ImageMagnifier`, and `AppLink`.
- Never hardcode hex colors; use semantic CSS tokens from `src/styles/tokens.css` (`bg-bg`, `text-fg`, `bg-accent`, etc.).

## 2. Media Rules (CLS = 0)
- Every `AppImage` and `AppVideo` must be wrapped in a fixed-aspect `MediaFrame` with accurate `sizes`.
- Use `.webp` / `.avif` for images. Set `priority` / eager loading **ONLY** on the above-the-fold hero image.
- Videos: compressed `.mp4` (H.264, `1–4 MB` max) + `.webp` `poster`. Below-the-fold videos use `preload="none"` and `IntersectionObserver` to play only near the viewport. Render the `poster` image when `prefers-reduced-motion: reduce` is active.

## 3. Motion Rules
- Centralize all timing, easing, stagger, and springs in `src/shared/animations/animation.config.ts` (see `01-clean-code.md` for the no-inline-timers rule).
- Animate **only `transform`, `opacity`, and Motion `layoutId`**.
- Never animate the same DOM property with both Motion (`motion/react`) and GSAP.
- Wrap root layout in `<MotionConfig reducedMotion="user">`.
- Clean up all GSAP contexts, `ScrollTrigger` instances, and observers on unmount.
- Desktop hover effects must never hide or block essential actions on touch/mobile devices.
- Checkout (`/checkout`) uses calm, minimal transitions only — no parallax or decorative motion.

## 4. On-Demand Rendering & Effect Safety
- Keep heavy secondary sections (reviews, 3D inspectors, temporary animation stages) unmounted until explicit user intent (click or `IntersectionObserver`).
- Never pass unstable inline arrays or objects (e.g., `.slice()`, `.filter()`) into `useCallback`/`useLayoutEffect` dependencies that call `setState`; memoize values or depend on primitives with an equality guard.
- Benchmark memory usage and FPS on production builds (`npm run build && npm start`), not `npm run dev`.

