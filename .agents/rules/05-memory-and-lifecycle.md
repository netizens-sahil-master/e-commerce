# Memory, WebGL & Lifecycle Rules (Non-Negotiable)

These rules prevent tab memory spikes, GPU context leaks, frozen timers, orphaned portals, and layout collapses across Next.js `cacheComponents: true` (React 19 `<Activity>`).

## 1. WebGL & Three.js Resource Reuse
- **Never recreate a `WebGLRenderer` on data/filter/batch changes.** Split setup into two effects:
  - **Mount effect (`[]`):** Create `WebGLRenderer`, `Scene`, `Camera`, `PMREMGenerator`/`RoomEnvironment`, lights, shared geometries, shared materials, raycaster, observers, and the render loop **once**.
  - **Data effect (`[items, ...]`):** Swap only per-item rigs inside the existing scene and dispose removed rigs' per-instance materials/textures.
- **Keep GPU budgets tight by default:**
  - Shadow maps: `512×512` (never `1024+` unless a hero close-up genuinely requires it).
  - Texture `anisotropy`: `<= 4`.
  - Device pixel ratio cap: `<= 1.5` (`<= 1.25` on low-end devices via `getDeviceRenderTier()`).
- **Avoid unnecessary `forceContextLoss()` churn:** Only call `renderer.forceContextLoss()` on full mount-effect teardown, never on batch/data updates.
- **Mount secondary 3D canvases strictly on demand:** Heavy viewers (360° inspectors, bag drops) must stay unmounted until explicit user action and unmount immediately when idle/closed.

## 2. Texture, Canvas & Heap Hygiene
- **Never pin full-resolution decoded `HTMLImageElement`s in caches.** Extract what you need (e.g., `frontCanvas`, `backCanvas`, and a compact `<= 512px` aspect-preserving `hoverCanvas`), then drop all references to the original `HTMLImageElement` so Chromium can GC it.
- **Use ref-counted, bounded LRU caches.** Cap module-level GPU texture caches (e.g., `MAX_FABRIC_TEXTURE_CACHE = 8`), call `retain*`/`release*` around live bindings, and **only evict entries with `refCount <= 0`**.
- **Release temporary canvases immediately:** After reading `ImageData`, set `tempCanvas.width = 0; tempCanvas.height = 0;`.
- **Zero per-row/per-frame allocations:** Hoist scratch typed arrays (`Uint8Array`, `Int16Array`) outside pixel loops and reuse `THREE.Vector3` / `THREE.Color` instances where hot.

## 3. React 19 `<Activity>` / `cacheComponents` & Portal Safety
With `cacheComponents: true`, navigating away hides the route inside `<Activity mode="hidden">` instead of unmounting it: **React state is preserved, `useEffect` cleanup runs, and `createPortal(..., document.body)` is NOT hidden by the route container.**
- **Every transient animation/timer state MUST reset on route hide/change.** In `useEffect` cleanup (with `[pathname]` dependency), plus `pagehide` and competing transition triggers (e.g., `useCartTransitionStore` leaving `"idle"`):
  - Increment a monotonic `sessionIdRef`.
  - Clear all `setTimeout` / `setInterval` handles.
  - Reset ephemeral UI state (`bagPhase = "idle"`, `flyingBag = null`, `flyingHeart = null`, `flyingGarment = null`, `packingDirection = null`).
- **Guard every async callback and `onAnimationComplete`:**
  - Timers check `sessionIdRef.current === currentSession`.
  - Portal components (`createPortal(..., document.body)`) keep `cancelledRef` (set in cleanup) + `completedRef` so callbacks fire at most once and never dispatch global events (e.g., `omni:bag-landed`) after leaving the route.
- **Global transition overlays must cancel on competing navigation:** Store `fromPathname` when starting a cross-route journey and immediately `clearJourney()` if `pathname !== fromPathname && pathname !== targetPathname`. Never leave users stuck behind a long safety timeout.

## 4. Zero-Collapse Dynamic Imports & Lightweight Loaders
- **Every `dynamic(..., { ssr: false })` import for a visible section MUST supply a `loading` fallback** matching the exact responsive height of the loaded component so adjacent sections never collapse or merge during SSR/hydration.
- **Loaders must be zero-3D and minimal-load:** Prefer pure inline SVG + GPU-only CSS `transform`/`opacity` keyframes wrapped in `@media (prefers-reduced-motion: no-preference)`. Never use WebGL or JS animation loops for loading states.

## 5. Mandatory Load Disclosure (AI Response Contract)
Whenever a change introduces or modifies **WebGL/3D, `<canvas>`/textures, `createPortal`, timers, persistent overlays, heavy animations, or large media (`> 200 KB`)**, end the response with a brief **Runtime & Memory Load** block:
- **Load level:** `Low` | `Medium` | `High`
- **Allocations:** What stays in RAM/VRAM (e.g., contexts, cached textures, media size, DOM portals).
- **Reuse & cleanup:** How it is reused, bounded, and disposed on batch change / route hide / unmount.
- **Verification note:** Reminder to benchmark memory on a **single tab** production build (`npm run build && npm start`), not `next dev`.

