---
name: storefront-memory-and-performance
description: >-
  Production-grade memory optimization, WebGL/Three.js renderer reuse, ref-counted GPU texture caches, React 19 <Activity> / cacheComponents animation safety, lightweight loaders, and load reporting. Use whenever adding or modifying 3D, canvas, textures, portals, timers, animations, or large media.
---

# Skill: Storefront Memory & Performance

Use this checklist before writing and before completing any feature that allocates GPU resources, processes images on `<canvas>`, spawns timers/portals, or loads heavy media.

## 1. Before Writing Code — Design for Reuse
Ask these 4 questions first:
1. **Can this be pure CSS / inline SVG instead of JS or WebGL?** (Especially loaders, micro-interactions, and ambient glows.)
2. **Will this object/renderer/context survive data/batch/filter changes?** If yes, initialize it **once** in a mount `useEffect([])` and swap only per-item data in a second effect.
3. **What happens if the user navigates away mid-animation under `cacheComponents: true`?** Remember: React `<Activity mode="hidden">` preserves state, runs effect cleanup, and does **not** hide `document.body` portals.
4. **What is the upper bound in RAM and VRAM?** Every cache must have a small hard cap + safe ref-counted eviction.

## 2. Three.js / WebGL Pattern (Persistent Renderer)
- **Mount effect (`[]`):** Create `WebGLRenderer`, `Scene`, `Camera`, `PMREMGenerator`/`RoomEnvironment` (dispose `roomEnv` & `pmremGenerator` immediately after creating `envRenderTarget`), lights (`shadow.mapSize.set(512, 512)`), shared geometries, shared materials, raycaster, resize listener, `IntersectionObserver`, and `visibilitychange` listener **once**.
- **Items effect (`[items, ...]`):** Increment `batchGeneration`, call `disposeCurrentRigs()`, remove old meshes from `scene`, dispose per-rig materials/`photoTexture`, call `releaseFabricTexture(key)`, and build only the new rigs inside the existing scene.
- **Hot loop hygiene:** Never allocate `THREE.Vector3`, `THREE.Color`, or typed arrays inside `requestAnimationFrame` or per-row pixel loops.
- **Pause when invisible:** Gate `requestAnimationFrame` behind both `IntersectionObserver` and `!document.hidden`.

## 3. Texture & Canvas Cache Pattern
- Keep `MAX_FABRIC_TEXTURE_CACHE <= 8` with `retainFabricTexture(key)` / `releaseFabricTexture(key)`.
- Evict only entries with `refCount <= 0` so visible meshes never lose live textures.
- Downscale auxiliary hover/preview cutouts into a compact `<= 512px` canvas (`buildHoverPhotoCanvas`) and **drop the original `HTMLImageElement` reference**.
- Immediately release temporary canvases after `getImageData()`: `canvas.width = 0; canvas.height = 0;`.
- Keep `anisotropy <= 4` and verify no duplicate full-resolution GPU uploads exist for the same URL.

## 4. Transient Animation & Portal Safety Pattern
- Maintain a monotonic `sessionIdRef` for every component that schedules multi-step `setTimeout` chains or launches flying portals.
- Create a single `resetTransientAnimations()` callback that:
  1. Increments `sessionIdRef.current`.
  2. Clears all timers and active flight ID refs.
  3. Resets all ephemeral state back to idle (`"idle"` / `null`).
- Wire `resetTransientAnimations()` into:
  - `useEffect` cleanup (with `[pathname]` dependency — covers unmount, navigation, **and** `<Activity mode="hidden">`).
  - `window` `"pagehide"` (bfcache).
  - Competing global transitions (e.g., `useCartTransitionStore.subscribe` when `phase !== "idle"`).
- Inside every `createPortal(..., document.body)` component, guard `onAnimationComplete` with `cancelledRef` (set in cleanup) + `completedRef`.
- For cross-route overlays (`CartBagOverlay`), store `fromPathname` and call `clearJourney()` immediately when `pathname !== fromPathname && pathname !== targetRoute`.

## 5. Dynamic Import & Loader Pattern
- Every `dynamic(..., { ssr: false })` used in page layout MUST define `loading: () => <HeightMatchedSkeleton />` reserving the exact responsive height (`h-[...] sm:h-[...] lg:h-[...]`) so adjacent sections never collapse.
- Loaders should use pure SVG + GPU-only CSS keyframes (`transform`, `opacity`) guarded by `@media (prefers-reduced-motion: no-preference)`.

## 6. Post-Implementation Verification & Load Report
1. Run `npx tsc --noEmit && npm run lint`.
2. Audit `git diff` for any un-disposed textures, canvases, listeners, timers, or dead/unused assets (e.g., unused `.glb` or oversized `.webp` files in `public/media/`).
3. When measuring browser RAM, test **1 tab** on a **production build (`npm run build && npm start`)** — `next dev` adds Turbopack/HMR overhead and React Strict Mode double-mounting.
4. End your response with a concise **Runtime & Memory Load** summary:
   - **Load level:** `Low` | `Medium` | `High`
   - **Allocations:** Key RAM/VRAM resources created.
   - **Reuse & cleanup:** How they are reused, capped, and disposed.
   - **Check:** Any dev-vs-prod note or follow-up risk.

