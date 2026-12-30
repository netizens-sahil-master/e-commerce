import type * as THREE from "three";

export const BOX_MAX_SLOTS = 4;
export const SLOT_WIDTH = 2.02;
export const SLOT_GAP = 0.22;
export const TRAY_DEPTH = 3.04;
export const WALL_THICK = 0.28;
export const WALL_H = 0.8;
export const TRAY_INNER_W =
  BOX_MAX_SLOTS * SLOT_WIDTH + (BOX_MAX_SLOTS - 1) * SLOT_GAP + 0.56;
export const OUTER_W = TRAY_INNER_W + WALL_THICK * 2;
export const OUTER_D = TRAY_DEPTH + WALL_THICK * 2;
export const SLEEVE_W = OUTER_W + 0.14;

export const UNBOX_TIMELINE = {
  /** Max time to hold right before the sleeve opens if watch GLB/textures are still attaching. */
  maxWarmupWaitSec: 2.2,
  /** Brief top-view beat showing the embossed OMNI lid. */
  topHoldEndSec: 0.25,
  /** Camera arc from flat top view into the angled reveal view. */
  topTiltEndSec: 1.25,
  topTiltDurationSec: 1.0,
  /** Leather sleeve slide-out window and duration (gently overlaps end of tilt). */
  sleeveStartSec: 1.18,
  sleevePhaseEndSec: 2.73,
  sleeveSlideDurationSec: 1.55,
  /** Smooth settle starts as sleeve finishes clearing (no dead pause/snap). */
  finalTiltStartSec: 2.6,
  finalTiltDurationSec: 1.25,
  /** Unlock hover/active tilt just as the camera settles. */
  interactiveReadySec: 3.7,
  totalSec: 3.9,
} as const;

export const UNBOX_TOTAL_SEC = UNBOX_TIMELINE.totalSec;

export const LID_FADE_START_PROGRESS = 0.78;
export const REVEAL_CLIP_CLOSED_MARGIN = 0.5;
export const REVEAL_CLIP_SLIDE_MARGIN = 0.05;
export const REVEAL_CLIP_OPEN_CONSTANT = 100;

/** Shortened closed-box glide + sleeve reveal used on PREV / NEXT batch swaps. */
export const QUICK_UNBOX_TIMELINE = {
  /** Horizontal starting offset for the incoming closed box. */
  slideStartOffsetX: 4.2,
  /** Phase 1: closed box glides smoothly into center at hero angle. */
  boxSlideInEndSec: 0.42,
  /** Phase 2: leather sleeve slides open to reveal the new batch. */
  sleeveSlideDurationSec: 1.3,
  sleevePhaseEndSec: 1.72,
  /** Unlock hover/active tilt slightly before full settle. */
  interactiveReadySec: 1.65,
  totalSec: 1.85,
} as const;

export const MAX_FRAME_DELTA_SEC = 0.05;
export const RIG_SMOOTH_RATE = 7.0;
export const RIG_SETTLE_EPSILON = 0.0008;

export const SLOT_RIG_POSE = {
  baseY: 0.42,
  baseZ: 0.16,
  restRotX: -0.68,
  hoverRotX: -0.44,
  activeRotX: -0.34,
  hoverLift: 0.12,
  activeLift: 0.18,
  hoverZ: 0.08,
  activeZ: 0.12,
  restScale: 0.88,
  hoverScale: 0.92,
  activeScale: 0.95,
  hoverFocusYawFactor: 0.6,
  maxFocusYaw: 0.18,
  focusYawPerUnitX: 0.06,
  minShadowScale: 0.78,
  shadowLiftShrink: 0.65,
} as const;

export function getCameraEndZ(viewportWidth: number): number {
  if (viewportWidth < 640) return OUTER_W * 1.15;
  if (viewportWidth < 1024) return OUTER_W * 0.84;
  return Math.max(5.55, OUTER_W * 0.635);
}

export function getCameraEndY(viewportWidth: number): number {
  if (viewportWidth < 640) return 8.2;
  if (viewportWidth < 1024) return 7.0;
  return 6.15;
}

export function getCameraStartY(viewportWidth: number): number {
  if (viewportWidth < 640) return 15.5;
  if (viewportWidth < 1024) return 12.8;
  return 11.4;
}

export function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Interpolates camera Y/Z along a smooth polar orbital arc around (0, 0, 0)
 * instead of a straight chord lerp, preventing awkward zoom-in/out while tilting.
 */
export function interpolateCameraArc(
  fromY: number,
  fromZ: number,
  toY: number,
  toZ: number,
  t: number,
): { y: number; z: number } {
  const rFrom = Math.hypot(fromY, fromZ);
  const rTo = Math.hypot(toY, toZ);
  const angleFrom = Math.atan2(fromZ, fromY);
  const angleTo = Math.atan2(toZ, toY);
  const r = rFrom + (rTo - rFrom) * t;
  const angle = angleFrom + (angleTo - angleFrom) * t;
  return {
    y: r * Math.cos(angle),
    z: r * Math.sin(angle),
  };
}

export function getLidFadeOpacity(slideProgress: number): number {
  if (slideProgress <= LID_FADE_START_PROGRESS) return 1;
  return Math.max(
    0,
    1 -
      (slideProgress - LID_FADE_START_PROGRESS) /
        (1 - LID_FADE_START_PROGRESS),
  );
}

/**
 * Aligns the world-space clipping plane (`normal = (-1, 0, 0)`, visible where
 * `worldX <= constant`) with the moving sleeve's left edge.
 *
 * Must include `boxGroup.position.x`: when sliding in from the left on PREV,
 * omitting the box offset leaves leftmost watches in the unclipped half-space
 * and lets them poke through the closed leather lid.
 */
export function syncRevealClipPlane(
  plane: THREE.Plane,
  boxWorldX: number,
  sleeveLocalX: number,
  sleeveWidth: number,
  margin: number,
): void {
  plane.constant = boxWorldX + sleeveLocalX - sleeveWidth / 2 - margin;
}

