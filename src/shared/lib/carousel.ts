import { animationConfig } from "@/shared/animations";

export const DRAG_THRESHOLD_PX = 6;

/** Normalizes any signed integer index into `[0, length - 1]`. */
export function normalizeIndex(raw: number, length: number): number {
  return ((raw % length) + length) % length;
}

/**
 * Returns the shortest signed offset on a cyclic sequence so animations
 * always travel in the nearest direction instead of jumping across the seam.
 */
export function getShortestCyclicDelta(
  current: number,
  target: number,
  total: number,
): number {
  const half = total / 2;
  const wrapped = (((target - current) % total) + total * 1.5) % total - half;
  return wrapped === -half ? half : wrapped;
}

/** Builds a consistent Motion transition respecting reduced-motion preferences. */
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

