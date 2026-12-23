import { animationConfig } from "@/shared/animations";

export const ORBIT_TRACK = {
  viewBoxWidth: 1000,
  viewBoxHeight: 320,
  cx: 500,
  cy: 160,
  rx: 375,
  ry: 170,
} as const;

export const ORBIT_GEOMETRY = {
  desktop: { radiusX: 360, radiusY: 86, cardWidth: 252, cardHeight: 360 },
  tablet: { radiusX: 235, radiusY: 64, cardWidth: 200, cardHeight: 286 },
  mobile: { radiusX: 128, radiusY: 44, cardWidth: 156, cardHeight: 226 },
} as const;

export const DRAG_SENSITIVITY = {
  desktop: 0.28,
  compact: 0.42,
} as const;

export const DRAG_THRESHOLD_PX = 6;

export const ORBIT_IMAGE_SIZES =
  "(max-width: 767px) 160px, (max-width: 1023px) 200px, 260px";

const DEG_TO_RAD = Math.PI / 180;
const FRONT_DEPTH_DROP_THRESHOLD = 0.75;
const FRONT_DEPTH_DROP_MAX_PX = 18;
const ORBIT_VERTICAL_OFFSET_PX = -46;
const BACK_SCALE = 0.44;
const SCALE_RANGE = 0.62;
const MIN_Z_INDEX = 17;
const Z_INDEX_RANGE = 83;

export function normalizeIndex(raw: number, length: number): number {
  return ((raw % length) + length) % length;
}

export function getRingStepDistance(
  index: number,
  originIndex: number,
  total: number,
): number {
  const rawDistance = Math.abs(index - originIndex);
  return Math.min(rawDistance, total - rawDistance);
}

/** Finds the shortest signed angular delta (degrees) so the ring never spins the long way. */
export function getShortestRotationDelta(
  currentRot: number,
  desiredMod: number,
): number {
  const delta = (((desiredMod - currentRot) % 360) + 540) % 360 - 180;
  return delta === -180 ? 180 : delta;
}

export function getOrbitNodeX(angleDeg: number, radiusX: number): number {
  return Math.cos(angleDeg * DEG_TO_RAD) * radiusX;
}

export function getOrbitNodeY(angleDeg: number, radiusY: number): number {
  const depth = Math.sin(angleDeg * DEG_TO_RAD); // -1 back, +1 front
  const pedestalDrop =
    depth > FRONT_DEPTH_DROP_THRESHOLD
      ? ((depth - FRONT_DEPTH_DROP_THRESHOLD) / (1 - FRONT_DEPTH_DROP_THRESHOLD)) *
        FRONT_DEPTH_DROP_MAX_PX
      : 0;
  return depth * radiusY + ORBIT_VERTICAL_OFFSET_PX + pedestalDrop;
}

export function getOrbitNodeScale(angleDeg: number): number {
  const normalizedDepth = (Math.sin(angleDeg * DEG_TO_RAD) + 1) / 2;
  return BACK_SCALE + normalizedDepth * SCALE_RANGE;
}

export function getOrbitNodeZIndex(angleDeg: number): number {
  const normalizedDepth = (Math.sin(angleDeg * DEG_TO_RAD) + 1) / 2;
  return MIN_Z_INDEX + Math.round(normalizedDepth * Z_INDEX_RANGE);
}

export function getTrackPoint(
  index: number,
  activeIndex: number,
  stepDeg: number,
): { x: number; y: number } {
  const rad = (90 - (index - activeIndex) * stepDeg) * DEG_TO_RAD;
  return {
    x: ORBIT_TRACK.cx + Math.cos(rad) * ORBIT_TRACK.rx,
    y: ORBIT_TRACK.cy + Math.sin(rad) * ORBIT_TRACK.ry,
  };
}

export function getEntranceTransition(
  prefersReducedMotion: boolean,
  duration: number,
  delay = 0,
) {
  return {
    duration: prefersReducedMotion ? 0 : duration,
    delay: prefersReducedMotion ? 0 : delay,
    ease: animationConfig.ease.editorial,
  };
}

