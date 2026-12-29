import type { CategoryArcItem } from "./category-arc.types";

export const ARC_CYCLE_SHIFTS_FULL = [-1, 0, 1] as const;
export const ARC_CYCLE_SHIFTS_COMPACT = [0, 1] as const;
export const ARC_MIN_TOTAL_FOR_COMPACT_CYCLES = 6;

export const ARC_LAYOUT = {
  mobile: { spread: 118, drop: 24, itemWidth: 196, itemHeight: 196 },
  tablet: { spread: 162, drop: 30, itemWidth: 256, itemHeight: 238 },
  desktop: { spread: 200, drop: 36, itemWidth: 316, itemHeight: 288 },
  wide: { spread: 248, drop: 42, itemWidth: 380, itemHeight: 345 },
} as const;

export function getWatermarkLabel(item: CategoryArcItem): string {
  if (item.watermark) return item.watermark.toUpperCase();
  const first = item.title.split("&")[0]?.trim() ?? item.title;
  const cleaned = first.replace(/\s+(Wear|Sets?)$/i, "").trim();
  const words = cleaned.split(/\s+/);
  return (words.length > 2 ? words.slice(0, 2).join(" ") : cleaned).toUpperCase();
}

export function getArcX(offset: number, spread: number): number {
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;
  if (abs <= 1) return offset * spread * 1.18;
  return sign * (spread * 1.18 + (abs - 1) * spread * 0.78);
}

export function getArcY(offset: number, drop: number): number {
  const abs = Math.min(Math.abs(offset), 4.2);
  return abs * drop * 0.95;
}

export function getArcScale(offset: number): number {
  const abs = Math.min(Math.abs(offset), 4.2);
  if (abs <= 1) return 1 - abs * 0.5;
  return 0.5;
}

export function getArcOpacity(offset: number): number {
  if (offset <= -2.95 || offset >= 3.65) return 0;
  if (offset < -2.25) return Math.max(0, (offset + 2.95) / 0.7);
  if (offset > 3.02) return Math.max(0, (3.65 - offset) / 0.63);
  return 1;
}

export function getContinuousOffset(
  pos: number,
  index: number,
  total: number,
  cycleShift: number,
): number {
  const half = total / 2;
  const wrapped = ((((index - pos) % total) + total * 1.5) % total) - half;
  return wrapped + cycleShift * total;
}

export function getArcZIndex(offset: number): number {
  return Math.max(1, Math.round(40 - Math.abs(offset) * 10));
}

