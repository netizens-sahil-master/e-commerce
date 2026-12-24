export {
  DRAG_THRESHOLD_PX,
  getEntranceTransition,
  normalizeIndex,
} from "@/shared/lib/carousel";

export interface RunwayStop {
  x: number;
  y: number;
  scale: number;
  opacity: number;
}

export interface RunwayGeometry {
  cardWidth: number;
  cardHeight: number;
  maxVisibleDepth: number;
  /** Exact keyframe stops from depth 0 (front-right hero) to maxVisibleDepth (far back-left). */
  stops: readonly RunwayStop[];
  exitX: number;
  exitScale: number;
}

/**
 * Perspective wedge geometry: garments sit centered on a shared horizon line so
 * tops rise upward and bottoms step downward toward the right hero, with guaranteed
 * non-overlapping gaps between every adjacent pair.
 */
export const RUNWAY_GEOMETRY = {
  wideDesktop: {
    cardWidth: 270,
    cardHeight: 410,
    maxVisibleDepth: 4,
    exitX: 640,
    exitScale: 1.07,
    stops: [
      { x: 356, y: 0, scale: 1.0, opacity: 1.0 },
      { x: 88, y: 0, scale: 0.77, opacity: 0.96 },
      { x: -124, y: 0, scale: 0.59, opacity: 0.88 },
      { x: -292, y: 0, scale: 0.45, opacity: 0.76 },
      { x: -420, y: 0, scale: 0.34, opacity: 0.6 },
    ],
  },
  desktop: {
    cardWidth: 236,
    cardHeight: 356,
    maxVisibleDepth: 3,
    exitX: 480,
    exitScale: 1.06,
    stops: [
      { x: 244, y: 0, scale: 1.0, opacity: 1.0 },
      { x: 18, y: 0, scale: 0.75, opacity: 0.95 },
      { x: -158, y: 0, scale: 0.56, opacity: 0.84 },
      { x: -292, y: 0, scale: 0.41, opacity: 0.68 },
    ],
  },
  tablet: {
    cardWidth: 236,
    cardHeight: 356,
    maxVisibleDepth: 3,
    exitX: 500,
    exitScale: 1.06,
    stops: [
      { x: 256, y: 0, scale: 1.0, opacity: 1.0 },
      { x: 22, y: 0, scale: 0.75, opacity: 0.95 },
      { x: -158, y: 0, scale: 0.56, opacity: 0.84 },
      { x: -294, y: 0, scale: 0.41, opacity: 0.68 },
    ],
  },
  mobile: {
    cardWidth: 184,
    cardHeight: 280,
    maxVisibleDepth: 2,
    exitX: 310,
    exitScale: 1.06,
    stops: [
      { x: 96, y: 0, scale: 1.0, opacity: 1.0 },
      { x: -64, y: 0, scale: 0.7, opacity: 0.9 },
      { x: -178, y: 0, scale: 0.48, opacity: 0.7 },
    ],
  },
} as const satisfies Record<string, RunwayGeometry>;

export const RUNWAY_DRAG_PX_PER_STEP = {
  desktop: 185,
  compact: 120,
} as const;

export interface DialGeometry {
  cardWidth: number;
  cardHeight: number;
  /** Vertical arc radius in px — governs the watch-wheel curve spacing. */
  arcRadiusY: number;
  /** Subtle horizontal curve offset in px so Prev/Next tuck along a circular rim. */
  arcCurveX: number;
  /** Angular step (degrees) between adjacent slots around the circular dial. */
  angleStepDeg: number;
  /** Multiplier for 3D drum tilt (`rotateX`). */
  tiltFactor: number;
}

export const DIAL_GEOMETRY = {
  wideDesktop: {
    cardWidth: 168,
    cardHeight: 196,
    arcRadiusY: 320,
    arcCurveX: 82,
    angleStepDeg: 34,
    tiltFactor: 0.45,
  },
  desktop: {
    cardWidth: 148,
    cardHeight: 176,
    arcRadiusY: 296,
    arcCurveX: 68,
    angleStepDeg: 34,
    tiltFactor: 0.42,
  },
} as const satisfies Record<string, DialGeometry>;

export const DIAL_DRAG_PX_PER_STEP = 140;
export const DIAL_WHEEL_STEP_PX = 240;
export const DIAL_WHEEL_SNAP_DELAY_MS = 140;
export const DIAL_IMAGE_SIZES = "(max-width: 1279px) 180px, 200px";

/**
 * Signed cyclic offset centered on `0` in `[-total / 2, total / 2]`.
 * `-1` = Previous (top slot), `0` = Active (center slot), `+1` = Next (bottom slot).
 */
export function getDialCyclicDelta(
  index: number,
  progress: number,
  total: number,
): number {
  const half = total / 2;
  const wrapped = ((((index - progress) % total) + total * 1.5) % total) - half;
  return wrapped === -half ? half : wrapped;
}

export function getDialY(delta: number, geometry: DialGeometry): number {
  const rad = (delta * geometry.angleStepDeg * Math.PI) / 180;
  const clampedRad = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, rad));
  return Math.sin(clampedRad) * geometry.arcRadiusY;
}

export function getDialX(delta: number, geometry: DialGeometry): number {
  const rad = (delta * geometry.angleStepDeg * Math.PI) / 180;
  const clampedRad = Math.max(-Math.PI * 0.48, Math.min(Math.PI * 0.48, rad));
  // Positive X tucks top/bottom slightly rightward along a circular wristwatch rim
  return (1 - Math.cos(clampedRad)) * geometry.arcCurveX;
}

export function getDialRotateX(delta: number, geometry: DialGeometry): number {
  const clampedDelta = Math.max(-1.8, Math.min(1.8, delta));
  return -clampedDelta * geometry.angleStepDeg * geometry.tiltFactor;
}

export function getDialScale(delta: number): number {
  const abs = Math.abs(delta);
  if (abs <= 1) {
    // Smooth cosine curve: 1.0 at active center, 0.80 at Prev/Next
    return 0.8 + 0.2 * Math.cos((abs * Math.PI) / 2);
  }
  return Math.max(0.54, 0.8 - (abs - 1) * 0.28);
}

export function getDialOpacity(delta: number): number {
  const abs = Math.abs(delta);
  // Strictly show only 3 slots (Prev, Active, Next) with smooth arc fade at edges
  if (abs >= 1.55) return 0;
  if (abs <= 1) {
    return 1 - abs * 0.36;
  }
  const fadeT = (abs - 1) / 0.55;
  return 0.64 * Math.max(0, 1 - fadeT);
}

export function getDialZIndex(delta: number): number {
  const abs = Math.abs(delta);
  if (abs > 1.6) return 0;
  return Math.max(1, Math.round(40 - abs * 14));
}

export const RUNWAY_IMAGE_SIZES =
  "(max-width: 767px) 190px, (max-width: 1023px) 240px, 320px";

const EXIT_DEPTH = -0.85;
const ENTER_TAIL_SPAN = 0.65;
const WALK_BOB_PX = 4;

/**
 * Maps a look's index relative to the continuous spring progress into a
 * cyclic depth slot centered on `[-1.5, total - 1.5)`:
 * `0` = active front-right hero, positive = queued back-left, negative = exiting right.
 */
export function getCyclicDepth(
  index: number,
  progress: number,
  total: number,
): number {
  const raw = (index - progress) % total;
  const normalized = (raw + total) % total;
  return normalized > total - 1.5 ? normalized - total : normalized;
}

function interpolateStopField(
  stops: readonly RunwayStop[],
  depth: number,
  field: keyof RunwayStop,
): number {
  const maxIdx = stops.length - 1;
  const clamped = Math.max(0, Math.min(depth, maxIdx));
  const lowerIdx = Math.floor(clamped);
  const upperIdx = Math.min(lowerIdx + 1, maxIdx);
  const t = clamped - lowerIdx;
  const lower = stops[lowerIdx] ?? stops[0];
  const upper = stops[upperIdx] ?? stops[maxIdx];
  return lower[field] + (upper[field] - lower[field]) * t;
}

export function getRunwayX(depth: number, geometry: RunwayGeometry): number {
  const hero = geometry.stops[0];
  if (depth < 0) {
    const t = Math.min(Math.abs(depth) / Math.abs(EXIT_DEPTH), 1.2);
    return hero.x + (geometry.exitX - hero.x) * t;
  }
  const last = geometry.stops[geometry.stops.length - 1];
  if (depth > geometry.maxVisibleDepth) {
    const prev = geometry.stops[geometry.stops.length - 2] ?? last;
    const step = last.x - prev.x;
    return last.x + step * (depth - geometry.maxVisibleDepth);
  }
  return interpolateStopField(geometry.stops, depth, "x");
}

export function getRunwayY(depth: number, geometry: RunwayGeometry): number {
  const baseLine =
    depth >= 0 && depth <= geometry.maxVisibleDepth
      ? interpolateStopField(geometry.stops, depth, "y")
      : 0;
  // Subtle gait lift only while moving between integer slots
  const stridePhase = Math.abs(Math.sin(depth * Math.PI));
  const walkBob =
    depth >= EXIT_DEPTH && depth <= geometry.maxVisibleDepth
      ? -stridePhase * WALK_BOB_PX
      : 0;
  return baseLine + walkBob;
}

export function getRunwayScale(
  depth: number,
  geometry: RunwayGeometry,
): number {
  const hero = geometry.stops[0];
  if (depth < 0) {
    const t = Math.min(Math.abs(depth) / Math.abs(EXIT_DEPTH), 1);
    return hero.scale + (geometry.exitScale - hero.scale) * t;
  }
  const last = geometry.stops[geometry.stops.length - 1];
  if (depth > geometry.maxVisibleDepth) {
    const tailShrink = Math.min(
      (depth - geometry.maxVisibleDepth) / ENTER_TAIL_SPAN,
      1,
    );
    return Math.max(0.28, last.scale - tailShrink * 0.08);
  }
  return interpolateStopField(geometry.stops, depth, "scale");
}

export function getRunwayOpacity(
  depth: number,
  geometry: RunwayGeometry,
): number {
  if (depth < EXIT_DEPTH) return 0;
  if (depth < 0) {
    return Math.max(0, 1 + depth / Math.abs(EXIT_DEPTH));
  }
  if (depth > geometry.maxVisibleDepth + ENTER_TAIL_SPAN) return 0;
  if (depth > geometry.maxVisibleDepth) {
    const last = geometry.stops[geometry.stops.length - 1];
    const enterTail = 1 - (depth - geometry.maxVisibleDepth) / ENTER_TAIL_SPAN;
    return last.opacity * Math.max(0, enterTail);
  }
  return interpolateStopField(geometry.stops, depth, "opacity");
}

export function getRunwayZIndex(
  depth: number,
  maxVisibleDepth: number,
): number {
  if (depth < -1 || depth > maxVisibleDepth + 1) return 1;
  return Math.max(2, Math.round(60 - depth * 10));
}
