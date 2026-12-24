export {
  DRAG_THRESHOLD_PX,
  getEntranceTransition,
  normalizeIndex,
} from "@/shared/lib/carousel";

export const TRACK_GEOMETRY = {
  desktop: { spacing: 215, cardWidth: 310, cardHeight: 465 },
  tablet: { spacing: 162, cardWidth: 236, cardHeight: 354 },
  mobile: { spacing: 108, cardWidth: 176, cardHeight: 264 },
} as const;

export const DRAG_SENSITIVITY_PX = {
  desktop: 220,
  compact: 150,
} as const;

export const AUTO_ROTATE_INTERVAL_MS = 4000;

export const ORBIT_IMAGE_SIZES =
  "(max-width: 767px) 180px, (max-width: 1023px) 240px, 320px";

/**
 * Computes the shortest signed wrapped offset from the active float position
 * so 5 models are always symmetrically visible across [-2, -1, 0, +1, +2].
 */
export function getSignedTrackOffset(
  index: number,
  activeFloat: number,
  total: number,
): number {
  if (total <= 0) return 0;
  let delta = (index - activeFloat) % total;
  if (delta > total / 2) delta -= total;
  if (delta < -total / 2) delta += total;
  return delta;
}

/**
 * Horizontal position with slight gentle compression on outer slots
 * so all 5 solid models sit cleanly together with zero big gaps.
 */
export function getTrackCardX(offset: number, spacing: number): number {
  const abs = Math.abs(offset);
  if (abs <= 1) return offset * spacing;
  const sign = offset < 0 ? -1 : 1;
  // Slightly tighter step between slot 1 -> slot 2 -> offstage
  return sign * (spacing + (abs - 1) * spacing * 0.82);
}

/** Subtle step lift so side models sit slightly higher in perspective. */
export function getTrackCardY(offset: number): number {
  const abs = Math.min(Math.abs(offset), 3);
  return -abs * 12;
}

/** Clean focal scale: center = 1.0, inner pair = 0.86, outer pair = 0.72. */
export function getTrackCardScale(offset: number): number {
  const abs = Math.min(Math.abs(offset), 3);
  if (abs <= 1) return 1 - abs * 0.14;
  return Math.max(0.58, 0.86 - (abs - 1) * 0.14);
}

/** Camera depth-of-field blur: center razor sharp, sides gently out-of-focus. */
export function getTrackCardBlur(offset: number): string {
  const abs = Math.abs(offset);
  if (abs <= 0.35) return "blur(0px)";
  const blurPx = Math.min(4.2, (abs - 0.35) * 1.45);
  return `blur(${blurPx.toFixed(2)}px)`;
}

export function getTrackCardZIndex(offset: number): number {
  return Math.max(1, 50 - Math.round(Math.abs(offset) * 12));
}

export function getRingStepDistance(
  index: number,
  originIndex: number,
  total: number,
): number {
  const rawDistance = Math.abs(index - originIndex);
  return Math.min(rawDistance, total - rawDistance);
}

export function formatSlideIndex(index: number): string {
  return String(index + 1).padStart(2, "0");
}
