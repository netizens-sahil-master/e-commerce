"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as THREE from "three";
import { getDeviceRenderTier } from "@/shared/lib/device-tier";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import {
  easeInOutCubic,
  easeOutCubic,
  getCameraEndY,
  getCameraEndZ,
  getCameraStartY,
  getLidFadeOpacity,
  interpolateCameraArc,
  MAX_FRAME_DELTA_SEC,
  QUICK_UNBOX_TIMELINE,
  REVEAL_CLIP_CLOSED_MARGIN,
  REVEAL_CLIP_OPEN_CONSTANT,
  REVEAL_CLIP_SLIDE_MARGIN,
  RIG_SETTLE_EPSILON,
  RIG_SMOOTH_RATE,
  SLEEVE_W,
  SLOT_RIG_POSE,
  syncRevealClipPlane,
  UNBOX_TIMELINE,
  UNBOX_TOTAL_SEC,
} from "../lib/watch-box-constants";
import { addWatchBoxLights, createWatchBoxFrame } from "../lib/watch-box-scene";
import type { WatchBoxFrame } from "../lib/watch-box-scene";
import { populateWatchSlots } from "../lib/watch-box-slots";
import type { SlotRig, WatchSlotEntry } from "../lib/watch-box-slots";
import {
  DEFAULT_WATCH_GLB_SRC,
  getCachedWatchGlbTemplate,
} from "../lib/watch-glb.utils";
import { WatchBoxSkeleton } from "./WatchBoxSkeleton";

export type { WatchSlotEntry };

export interface ThreeWatchDisplayBoxProps {
  entries: WatchSlotEntry[];
  activeProductId: string | null;
  batchDirection?: "next" | "prev" | null;
  replayKey?: number;
  onSelect: (productId: string) => void;
  onUnboxComplete?: () => void;
  onAnimatingChange?: (animating: boolean) => void;
}

interface SharedBoxScene {
  frame: WatchBoxFrame;
  rigs: SlotRig[];
  hitTargets: THREE.Object3D[];
  revealClipPlane: THREE.Plane;
  camera: THREE.PerspectiveCamera;
  container: HTMLDivElement;
  resetHover: () => void;
  requestRender: () => void;
  compileScene: () => void;
}

/**
 * Commanding 3D Collector's Watch Display Box with 5-Beat Unboxing Choreography.
 *
 * Lifecycle invariant (05-memory-and-lifecycle.md):
 * - Mount effect (`[]`) creates WebGLRenderer, Scene, Camera, lights, leather box,
 *   sleeve, shared PBR textures/materials/geometries, observers, and RAF loop ONCE.
 * - Data effect (`[entries, batchDirection]`) swaps ONLY per-slot rigs inside
 *   `slotsGroup` and disposes removed batch materials/textures without recreating
 *   the WebGL context.
 */
export function ThreeWatchDisplayBox({
  entries,
  activeProductId,
  batchDirection = null,
  replayKey = 0,
  onSelect,
  onUnboxComplete,
  onAnimatingChange,
}: ThreeWatchDisplayBoxProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneCtxRef = useRef<SharedBoxScene | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isReady, setIsReady] = useState(false);

  const activeIdRef = useRef(activeProductId);
  const prefersReducedMotionRef = useRef(prefersReducedMotion);
  const onSelectRef = useRef(onSelect);
  const onUnboxCompleteRef = useRef(onUnboxComplete);
  const onAnimatingChangeRef = useRef(onAnimatingChange);
  const unboxClockRef = useRef<{
    elapsedSec: number;
    notified: boolean;
    warmupStartedMs: number;
    watchesReady: boolean;
  }>({
    elapsedSec: 0,
    notified: false,
    warmupStartedMs: 0,
    watchesReady: false,
  });
  const slideOffsetRef = useRef<number>(0);
  const quickUnboxRef = useRef<{
    active: boolean;
    elapsedSec: number;
    fromX: number;
  }>({ active: false, elapsedSec: 0, fromX: 0 });

  useEffect(() => {
    activeIdRef.current = activeProductId;
    sceneCtxRef.current?.requestRender();
  }, [activeProductId]);

  useEffect(() => {
    prefersReducedMotionRef.current = prefersReducedMotion;
    sceneCtxRef.current?.requestRender();
  }, [prefersReducedMotion]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    onUnboxCompleteRef.current = onUnboxComplete;
  }, [onUnboxComplete]);

  useEffect(() => {
    onAnimatingChangeRef.current = onAnimatingChange;
  }, [onAnimatingChange]);

  // Trigger clean unboxing replay whenever replayKey increments without recreating WebGL
  useEffect(() => {
    if (replayKey === 0) return;
    quickUnboxRef.current.active = false;
    quickUnboxRef.current.elapsedSec = 0;
    slideOffsetRef.current = 0;
    unboxClockRef.current = {
      elapsedSec: prefersReducedMotion ? UNBOX_TOTAL_SEC + 1 : 0,
      notified: prefersReducedMotion,
      warmupStartedMs: performance.now(),
      watchesReady: true,
    };
    if (prefersReducedMotion) {
      onUnboxCompleteRef.current?.();
    }
    sceneCtxRef.current?.requestRender();
  }, [replayKey, prefersReducedMotion]);

  // ── 1. MOUNT EFFECT: create WebGLRenderer, scene, box frame, lights & loop ONCE ──
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Kick off shared GLB download immediately in parallel with WebGL setup
    void getCachedWatchGlbTemplate(DEFAULT_WATCH_GLB_SRC).catch((err) => {
      console.warn(
        `Failed to preload default 3D watch model (${DEFAULT_WATCH_GLB_SRC}):`,
        err,
      );
    });

    let disposed = false;
    const tier = getDeviceRenderTier();

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(27, width / height, 0.1, 60);

    const startY = getCameraStartY(width);
    const startZ = 0.35;
    const midY = 3.2;
    const midZ = getCameraEndZ(width) * 1.2;

    const reduceAtMount = prefersReducedMotionRef.current;
    camera.position.set(
      0,
      reduceAtMount ? getCameraEndY(width) : startY,
      reduceAtMount ? getCameraEndZ(width) : startZ,
    );
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier.maxPixelRatio));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = tier.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const revealClipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -10);

    addWatchBoxLights(scene, tier.enableShadows);
    const frame = createWatchBoxFrame(scene, !reduceAtMount);
    const { boxGroup, sleeveGroup, lidSideMat, lidTopMat } = frame;

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let hoveredId: string | null = null;

    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let signalledReady = false;
    let lastAnimating = !reduceAtMount;
    let prevFrameMs = performance.now();

    const resetHover = () => {
      if (hoveredId !== null) {
        hoveredId = null;
        renderer.domElement.style.cursor = "default";
        requestRender();
      } else {
        renderer.domElement.style.cursor = "default";
      }
    };

    const requestRender = () => {
      if (disposed || !isInView || !isTabVisible || rafId !== 0) return;
      prevFrameMs = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    const compileScene = () => {
      if (disposed) return;
      renderer.compile(scene, camera);
    };

    const sceneCtx: SharedBoxScene = {
      frame,
      rigs: [],
      hitTargets: [],
      revealClipPlane,
      camera,
      container,
      resetHover,
      requestRender,
      compileScene,
    };
    sceneCtxRef.current = sceneCtx;

    if (reduceAtMount) {
      unboxClockRef.current = {
        elapsedSec: UNBOX_TOTAL_SEC + 1,
        notified: true,
        warmupStartedMs: performance.now(),
        watchesReady: true,
      };
      revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
    } else {
      unboxClockRef.current = {
        elapsedSec: 0,
        notified: false,
        warmupStartedMs: performance.now(),
        watchesReady: false,
      };
      syncRevealClipPlane(
        revealClipPlane,
        boxGroup.position.x,
        0,
        SLEEVE_W,
        REVEAL_CLIP_CLOSED_MARGIN,
      );
    }

    const pickSlotId = (clientX: number, clientY: number): string | null => {
      if (sceneCtx.hitTargets.length === 0) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.set(
        ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1),
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(sceneCtx.hitTargets, false);
      return (hits[0]?.object.userData?.productId as string | undefined) ?? null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nextHovered = pickSlotId(e.clientX, e.clientY);
      if (nextHovered !== hoveredId) {
        hoveredId = nextHovered;
        renderer.domElement.style.cursor = hoveredId ? "pointer" : "default";
        requestRender();
      }
    };

    const handleClick = (e: MouseEvent) => {
      const hitId = pickSlotId(e.clientX, e.clientY);
      if (hitId) {
        onSelectRef.current(hitId);
        requestRender();
      }
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", resetHover);
    renderer.domElement.addEventListener("click", handleClick);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed) return;
      const nextW = container.clientWidth || 1280;
      const nextH = container.clientHeight || 480;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (observerEntries) => {
        isInView = observerEntries.some((entry) => entry.isIntersecting);
        if (isInView) {
          requestRender();
        } else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        requestRender();
      } else if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    onAnimatingChangeRef.current?.(lastAnimating);

    function animate() {
      rafId = 0;
      if (disposed || !isInView || !isTabVisible) return;

      const nowMs = performance.now();
      const dt = Math.min(
        MAX_FRAME_DELTA_SEC,
        Math.max(0.001, (nowMs - prevFrameMs) / 1000),
      );
      prevFrameMs = nowMs;
      const smoothFactor = 1 - Math.exp(-RIG_SMOOTH_RATE * dt);

      const reduceMotion = prefersReducedMotionRef.current;
      const clock = unboxClockRef.current;
      const warmupElapsedSec = (nowMs - clock.warmupStartedMs) / 1000;
      const canOpenSleeve =
        clock.watchesReady ||
        warmupElapsedSec >= UNBOX_TIMELINE.maxWarmupWaitSec;
      if (!reduceMotion && !quickUnboxRef.current.active && signalledReady) {
        // Run the top-view hold & camera tilt immediately while the lid is closed;
        // only pause right before the sleeve slides if watch meshes aren't ready yet.
        const nextElapsed = clock.elapsedSec + dt;
        clock.elapsedSec = canOpenSleeve
          ? nextElapsed
          : Math.min(nextElapsed, UNBOX_TIMELINE.sleeveStartSec);
      }
      const elapsedSec = clock.elapsedSec;
      const currW = sceneCtx.container.clientWidth || 1280;
      const endY = getCameraEndY(currW);
      const endZ = getCameraEndZ(currW);

      const quick = quickUnboxRef.current;
      let quickUnboxReady = true;
      let quickUnboxSettled = true;

      if (!reduceMotion && quick.active) {
        quick.elapsedSec += dt;
        const qElapsed = quick.elapsedSec;
        camera.position.set(0, endY, endZ);
        camera.lookAt(0, -0.04, 0.08);

        if (qElapsed < QUICK_UNBOX_TIMELINE.boxSlideInEndSec) {
          // Phase 1: closed leather box glides in from left/right to center
          const slideInP = easeOutCubic(
            qElapsed / QUICK_UNBOX_TIMELINE.boxSlideInEndSec,
          );
          const nextX = quick.fromX * (1 - slideInP);
          slideOffsetRef.current = nextX;
          boxGroup.position.x = nextX;
          sleeveGroup.visible = true;
          sleeveGroup.position.set(0, 0, 0);
          syncRevealClipPlane(
            revealClipPlane,
            nextX,
            0,
            SLEEVE_W,
            REVEAL_CLIP_CLOSED_MARGIN,
          );
          lidSideMat.opacity = 1;
          lidTopMat.opacity = 1;
          quickUnboxReady = false;
          quickUnboxSettled = false;
        } else if (qElapsed < QUICK_UNBOX_TIMELINE.sleevePhaseEndSec) {
          // Phase 2: sleeve slides open to reveal the new watch batch
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
          const slideP = easeInOutCubic(
            (qElapsed - QUICK_UNBOX_TIMELINE.boxSlideInEndSec) /
              QUICK_UNBOX_TIMELINE.sleeveSlideDurationSec,
          );
          const sleeveX = slideP * (SLEEVE_W + 1.8);
          sleeveGroup.visible = true;
          sleeveGroup.position.set(sleeveX, 0, 0);
          syncRevealClipPlane(
            revealClipPlane,
            0,
            sleeveX,
            SLEEVE_W,
            REVEAL_CLIP_SLIDE_MARGIN,
          );
          const fadeOut = getLidFadeOpacity(slideP);
          lidSideMat.opacity = fadeOut;
          lidTopMat.opacity = fadeOut;
          quickUnboxReady =
            qElapsed >= QUICK_UNBOX_TIMELINE.interactiveReadySec;
          quickUnboxSettled = false;
        } else if (qElapsed < QUICK_UNBOX_TIMELINE.totalSec) {
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
          sleeveGroup.visible = false;
          revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
          quickUnboxReady =
            qElapsed >= QUICK_UNBOX_TIMELINE.interactiveReadySec;
          quickUnboxSettled = false;
        } else {
          quick.active = false;
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
          sleeveGroup.visible = false;
          revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
        }
      } else {
        if (quick.active) {
          quick.active = false;
        }
        // Smooth drawer slide settling when not running quick unbox
        if (Math.abs(slideOffsetRef.current) > 0.002) {
          slideOffsetRef.current += (0 - slideOffsetRef.current) * smoothFactor;
          boxGroup.position.x = slideOffsetRef.current;
        } else {
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
        }

        if (!reduceMotion && elapsedSec < UNBOX_TOTAL_SEC) {
          // 1. Sleeve position & lid fade (gently overlaps end of top tilt & start of final settle)
          if (elapsedSec < UNBOX_TIMELINE.sleeveStartSec) {
            sleeveGroup.visible = true;
            sleeveGroup.position.set(0, 0, 0);
            syncRevealClipPlane(
              revealClipPlane,
              boxGroup.position.x,
              0,
              SLEEVE_W,
              REVEAL_CLIP_CLOSED_MARGIN,
            );
            lidSideMat.opacity = 1;
            lidTopMat.opacity = 1;
          } else if (elapsedSec < UNBOX_TIMELINE.sleevePhaseEndSec) {
            const slideP = easeInOutCubic(
              (elapsedSec - UNBOX_TIMELINE.sleeveStartSec) /
                UNBOX_TIMELINE.sleeveSlideDurationSec,
            );
            const sleeveX = slideP * (SLEEVE_W + 1.8);
            sleeveGroup.visible = true;
            sleeveGroup.position.set(sleeveX, 0, 0);
            syncRevealClipPlane(
              revealClipPlane,
              boxGroup.position.x,
              sleeveX,
              SLEEVE_W,
              REVEAL_CLIP_SLIDE_MARGIN,
            );
            const fadeOut = getLidFadeOpacity(slideP);
            lidSideMat.opacity = fadeOut;
            lidTopMat.opacity = fadeOut;
          } else {
            sleeveGroup.visible = false;
            revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
          }

          // 2. Smooth polar orbital camera path (zero dead pauses, zero velocity snaps)
          if (elapsedSec < UNBOX_TIMELINE.topHoldEndSec) {
            camera.position.set(0, startY, startZ);
            camera.lookAt(0, 0, 0);
          } else if (elapsedSec < UNBOX_TIMELINE.topTiltEndSec) {
            const p = easeInOutCubic(
              (elapsedSec - UNBOX_TIMELINE.topHoldEndSec) /
                UNBOX_TIMELINE.topTiltDurationSec,
            );
            const pos = interpolateCameraArc(startY, startZ, midY, midZ, p);
            camera.position.set(0, pos.y, pos.z);
            camera.lookAt(0, p * 0.08, p * 0.06);
          } else if (elapsedSec < UNBOX_TIMELINE.finalTiltStartSec) {
            camera.position.set(0, midY, midZ);
            camera.lookAt(0, 0.08, 0.06);
          } else {
            const tiltP = easeInOutCubic(
              Math.min(
                1,
                (elapsedSec - UNBOX_TIMELINE.finalTiltStartSec) /
                  UNBOX_TIMELINE.finalTiltDurationSec,
              ),
            );
            const pos = interpolateCameraArc(midY, midZ, endY, endZ, tiltP);
            camera.position.set(0, pos.y, pos.z);
            camera.lookAt(0, 0.08 - tiltP * 0.12, 0.06 + tiltP * 0.02);
          }
        } else {
          sleeveGroup.visible = false;
          revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
          camera.position.set(0, endY, endZ);
          camera.lookAt(0, -0.04, 0.08);
          if (!unboxClockRef.current.notified) {
            unboxClockRef.current.notified = true;
            onUnboxCompleteRef.current?.();
          }
        }
      }

      // Per-slot 3D tilt-up presentation on hover and active selection
      const unboxReady =
        (quickUnboxReady &&
          elapsedSec > UNBOX_TIMELINE.interactiveReadySec) ||
        reduceMotion;
      const rigs = sceneCtx.rigs;
      let anyRigMoving = false;
      for (let i = 0; i < rigs.length; i++) {
        const rig = rigs[i];
        const isActive = unboxReady && rig.productId === activeIdRef.current;
        const isHovered = unboxReady && rig.productId === hoveredId;

        const targetLift = isActive
          ? SLOT_RIG_POSE.activeLift
          : isHovered
            ? SLOT_RIG_POSE.hoverLift
            : 0;
        const targetZ = isActive
          ? SLOT_RIG_POSE.activeZ
          : isHovered
            ? SLOT_RIG_POSE.hoverZ
            : 0;
        const targetRotX = isActive
          ? SLOT_RIG_POSE.activeRotX
          : isHovered
            ? SLOT_RIG_POSE.hoverRotX
            : rig.restRotX;
        const targetRotY = isActive
          ? rig.focusRotY
          : isHovered
            ? rig.focusRotY * SLOT_RIG_POSE.hoverFocusYawFactor
            : 0;
        const targetScale = isActive
          ? SLOT_RIG_POSE.activeScale
          : isHovered
            ? SLOT_RIG_POSE.hoverScale
            : SLOT_RIG_POSE.restScale;

        const dLift = targetLift - rig.currentLift;
        const dZ = targetZ - rig.currentZ;
        const dRotX = targetRotX - rig.currentRotX;
        const dRotY = targetRotY - rig.currentRotY;
        const dScale = targetScale - rig.currentScale;

        if (
          Math.abs(dLift) > RIG_SETTLE_EPSILON ||
          Math.abs(dZ) > RIG_SETTLE_EPSILON ||
          Math.abs(dRotX) > RIG_SETTLE_EPSILON ||
          Math.abs(dRotY) > RIG_SETTLE_EPSILON ||
          Math.abs(dScale) > RIG_SETTLE_EPSILON
        ) {
          rig.currentLift += dLift * smoothFactor;
          rig.currentZ += dZ * smoothFactor;
          rig.currentRotX += dRotX * smoothFactor;
          rig.currentRotY += dRotY * smoothFactor;
          rig.currentScale += dScale * smoothFactor;
          anyRigMoving = true;
        } else {
          rig.currentLift = targetLift;
          rig.currentZ = targetZ;
          rig.currentRotX = targetRotX;
          rig.currentRotY = targetRotY;
          rig.currentScale = targetScale;
        }

        rig.itemGroup.position.y = rig.baseY + rig.currentLift;
        rig.itemGroup.position.z = rig.baseZ + rig.currentZ;
        rig.modelGroup.rotation.x = rig.currentRotX;
        rig.modelGroup.rotation.y = rig.currentRotY;
        rig.modelGroup.scale.setScalar(rig.currentScale);

        rig.shadowMesh.scale.setScalar(
          Math.max(
            SLOT_RIG_POSE.minShadowScale,
            1 - rig.currentLift * SLOT_RIG_POSE.shadowLiftShrink,
          ),
        );
      }

      const slideSettled = Math.abs(slideOffsetRef.current) <= 0.02;
      const unboxSettled = reduceMotion || elapsedSec >= UNBOX_TOTAL_SEC;
      const isNowAnimating =
        !slideSettled || !unboxSettled || !quickUnboxSettled;
      if (isNowAnimating !== lastAnimating) {
        lastAnimating = isNowAnimating;
        onAnimatingChangeRef.current?.(isNowAnimating);
      }

      renderer.render(scene, camera);
      if (!signalledReady) {
        signalledReady = true;
        unboxClockRef.current.warmupStartedMs = performance.now();
        setIsReady(true);
      }

      // On-demand loop: continue while animating or settling rigs; sleep at 0% idle GPU otherwise
      if (
        isNowAnimating ||
        anyRigMoving ||
        Math.abs(slideOffsetRef.current) > 0.002
      ) {
        rafId = requestAnimationFrame(animate);
      }
    }

    requestRender();

    return () => {
      disposed = true;
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", resetHover);
      renderer.domElement.removeEventListener("click", handleClick);

      sceneCtxRef.current = null;
      frame.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // ── 2. DATA EFFECT: swap ONLY per-slot rigs inside the existing WebGL scene ──
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx || entries.length === 0) return;

    const { frame, revealClipPlane, camera, container, resetHover, requestRender, compileScene } =
      ctx;
    const { boxGroup, slotsGroup, sleeveGroup, sharedGeos, dialGeos, sharedMats } =
      frame;

    resetHover();
    const width = container.clientWidth || 1280;
    const reduceMotion = prefersReducedMotionRef.current;
    const skipUnbox = reduceMotion || batchDirection !== null;
    if (skipUnbox) {
      unboxClockRef.current = {
        elapsedSec: UNBOX_TOTAL_SEC + 1,
        notified: true,
        warmupStartedMs: performance.now(),
        watchesReady: true,
      };
      camera.position.set(0, getCameraEndY(width), getCameraEndZ(width));
      camera.lookAt(0, -0.04, 0.08);

      if (!reduceMotion && batchDirection) {
        const fromX =
          batchDirection === "next"
            ? QUICK_UNBOX_TIMELINE.slideStartOffsetX
            : -QUICK_UNBOX_TIMELINE.slideStartOffsetX;
        quickUnboxRef.current = {
          active: true,
          elapsedSec: 0,
          fromX,
        };
        slideOffsetRef.current = fromX;
        boxGroup.position.x = fromX;
        sleeveGroup.visible = true;
        sleeveGroup.position.set(0, 0, 0);
        frame.lidSideMat.opacity = 1;
        frame.lidTopMat.opacity = 1;
        syncRevealClipPlane(
          revealClipPlane,
          fromX,
          0,
          SLEEVE_W,
          REVEAL_CLIP_CLOSED_MARGIN,
        );
      } else {
        quickUnboxRef.current.active = false;
        quickUnboxRef.current.elapsedSec = 0;
        slideOffsetRef.current = 0;
        boxGroup.position.x = 0;
        sleeveGroup.visible = false;
        revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
      }
    } else {
      const alreadyUnboxed =
        unboxClockRef.current.elapsedSec >= UNBOX_TOTAL_SEC;
      quickUnboxRef.current.active = false;
      quickUnboxRef.current.elapsedSec = 0;
      if (alreadyUnboxed) {
        unboxClockRef.current.watchesReady = true;
        revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
      } else {
        unboxClockRef.current.watchesReady = false;
        unboxClockRef.current.warmupStartedMs = performance.now();
        syncRevealClipPlane(
          revealClipPlane,
          boxGroup.position.x,
          0,
          SLEEVE_W,
          REVEAL_CLIP_CLOSED_MARGIN,
        );
      }
    }

    const populated = populateWatchSlots({
      entries,
      slotsGroup,
      revealClipPlane,
      sharedGeos,
      dialGeos,
      sharedMats,
      onAllWatchesReady: () => {
        if (!skipUnbox) {
          compileScene();
        }
        unboxClockRef.current.watchesReady = true;
      },
      onFrameNeeded: requestRender,
    });

    ctx.rigs = populated.rigs;
    ctx.hitTargets = populated.hitTargets;
    requestRender();

    return () => {
      ctx.rigs = [];
      ctx.hitTargets = [];
      populated.dispose();
    };
  }, [entries, batchDirection]);

  return (
    <div className="relative w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[54%] h-px bg-border/80"
      />
      <div
        ref={mountRef}
        aria-label="Interactive 3D leather watch display box"
        className="relative h-[370px] w-full sm:h-[430px] lg:h-[490px]"
      />
      <AnimatePresence>
        {!isReady && <WatchBoxSkeleton slotCount={entries.length} />}
      </AnimatePresence>
    </div>
  );
}
