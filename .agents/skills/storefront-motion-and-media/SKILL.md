---
name: storefront-motion-and-media
description: >-
  Global motion language, Motion (motion/react), optional GSAP/Lenis, AppImage, AppVideo, MediaFrame, and responsive parity. Use when implementing animations, galleries, or media components.
---

# Skill: Storefront Motion & Media

## Media Rules (`AppImage`, `AppVideo`, `MediaFrame`)
- **Zero Layout Shift (CLS = 0):** Always wrap `AppImage` and `AppVideo` inside a fixed-aspect `MediaFrame`.
- **Real Studio Media Only (No Gradient Placeholders):** Production & presentation builds must use real high-resolution studio `.webp`/`.avif` photography matched seamlessly to `--color-bg`/`--color-surface`, and crisp compressed H.264 `.mp4` (`1–4 MB`) + `.webp` `poster` assets under `public/media/`. Pass accurate `sizes`, and set `priority` **ONLY** on the above-the-fold hero image.
- **Videos:** Below-the-fold videos MUST use `preload="none"` and `IntersectionObserver` to play only near the viewport. When `prefers-reduced-motion: reduce` is active, render the `poster` image instead of auto-playing video.

## Global Motion Language (`src/shared/animations/animation.config.ts`)
Centralize durations, editorial easing curves, stagger intervals, and spring presets (`pill`, `drawer`, `orbital`, `dimensional`) in `animation.config.ts`. Keep shared primitives composable: `Reveal`, `Stagger`, `TextReveal`, `ImageReveal`, `HairlineRule`, `ScrollSection`, `Parallax`, `PageTransition`, `MagneticInteraction` (desktop-only).

## Data-Driven Dimensional & Variant Presets (Category-Agnostic)
Never write `if (category === ...)` conditionals. Drive specialized interactive choreography from `Product.motionPreset` (`"turn" | "pack-drop" | "precision" | "tilt"`):
- **`"turn"` (garments/wearables):** 3D perspective hover turn (`rotateY`/`rotateZ`) + smooth front-to-back/detail crossfade & PDP `"Front / Detail"` flip toggle.
- **`"pack-drop"` (pantry/consumables):** Pack-weight/size tier price roll (`AnimatePresence`) + tactile floating pack-into-bag drop confirmation on Add to Bag.
- **`"precision"` (electronics/instruments):** Color/tier selection triggers radial swatch halo pulse, dimensional angle shift, and rolling price/spec transitions.
- **`"tilt"` (home/objects default):** Smooth pointer-tracked 3D perspective tilt + secondary angle crossfade.

## Performance & Library Rules
1. **Allowed Properties:** Animate **only `transform` (including 3D `perspective`/`rotateX`/`rotateY`/`rotateZ`/`scale`), `opacity`, and Motion `layoutId`**.
2. **Motion vs. GSAP:** Use Motion (`motion/react`) as primary. Avoid adding GSAP/Lenis unless a sequence cannot be built cleanly in Motion. **NEVER animate the same property on the same element with both Motion and GSAP.**
3. **Cleanup:** Always clean up observers and motion values on unmount.
4. **Accessibility:** Root `src/app/layout.tsx` wraps the app in `<MotionConfig reducedMotion="user">`.

## Section-Specific Motion & Mobile Parity
- **Hero:** Studio-framed asymmetric editorial entrance with masked headline, gentle media settle, and subtle scroll-linked depth without blocking CTA or nav.
- **Orbital & Lookbook Showcase (`RunwayShowcase`):** Desktop `Orbital` (`Circle` → Click Rotation & Radial Arc Zoom + Floating Dark Card → `layoutId` `"Open"` Quick-Inspect Morph) ↔ `Grid` toggle; mobile opens in a touch-swipeable arc/rail with a bottom-docked preview sheet.
- **Category Filter & Swatches:** `layoutId` pill/swatch ring transitions + `AnimatePresence` grid filtering + dual-image hover crossfades.
- **Product Details:** Directional swipeable gallery, `ImageMagnifier` circular texture loupe + lightbox, `layoutId` variant pills, animated price roll, Add-to-Bag micro-drop, and `font-mono` expandable specification accordions.
- **Checkout:** Calm, minimal validation/summary transitions only — no parallax.
- **Mobile Parity:** Desktop supports hover/3D pointer tilt/loupe; mobile uses touch/swipe rails, bottom sheets, and lightweight vertical reveals. Never gate an essential action behind hover.

## 3D / WebGL & GPU Memory Budget
- **Shared Template Geometry:** UV-map the cached GLB template **once** inside `normalizeGlbScene()` and share its `BufferGeometry` across rigs; never call `.geometry.clone()` per instance.
- **Safe Clone Scaling:** Wrap a cloned cached template inside a parent `THREE.Group()` before applying custom height scaling or centering so you never overwrite the template's baked `scale`.
- **Single Image Decode:** Reuse a single decoded `HTMLImageElement` across `CanvasTexture` and preview `THREE.Texture`; never double-fetch/decode the same URL via both `TextureLoader` and `Image`.
- **Bounded GPU Caches:** Every module-level texture/resource `Map` must use LRU eviction and call `.dispose()` on evicted GPU textures.
- **Complete Disposal:** Dispose every created geometry, material, texture, and `envRenderTarget` on unmount, and call `renderer.forceContextLoss()` for ephemeral WebGL canvases.
- **Opaque Double-Sided Material Mode:** Keep `transparent: false` on opaque double-sided meshes and toggle visibility via `mesh.visible` instead of forcing the transparent render pass.

