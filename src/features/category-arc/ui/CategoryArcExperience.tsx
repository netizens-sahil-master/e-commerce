"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { CategoryArcItem } from "@/features/category-arc/model/category-arc.types";
import { animationConfig } from "@/shared/animations";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import {
  DRAG_THRESHOLD_PX,
  getShortestCyclicDelta,
  normalizeIndex,
} from "@/shared/lib/carousel";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink } from "@/shared/ui";

export interface CategoryArcExperienceProps {
  eyebrow: string;
  subtitle: string;
  items: CategoryArcItem[];
  ctaLabel?: string;
  initialIndex?: number;
  backHref?: string;
  backLabel?: string;
}

const ARC_CYCLE_SHIFTS_FULL = [-1, 0, 1] as const;
const ARC_CYCLE_SHIFTS_COMPACT = [0, 1] as const;
const ARC_MIN_TOTAL_FOR_COMPACT_CYCLES = 6;

const ARC_LAYOUT = {
  desktop: { spread: 200, drop: 36, itemWidth: 316, itemHeight: 288 },
  wide: { spread: 248, drop: 42, itemWidth: 380, itemHeight: 345 },
} as const;

function getWatermarkLabel(item: CategoryArcItem): string {
  if (item.watermark) return item.watermark.toUpperCase();
  const first = item.title.split("&")[0]?.trim() ?? item.title;
  const cleaned = first.replace(/\s+(Wear|Sets?)$/i, "").trim();
  // Keep very long multi-word names concise so the oversized serif watermark stays balanced
  const words = cleaned.split(/\s+/);
  return (words.length > 2 ? words.slice(0, 2).join(" ") : cleaned).toUpperCase();
}

function getArcX(offset: number, spread: number): number {
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;
  if (abs <= 1) return offset * spread * 1.18;
  return sign * (spread * 1.18 + (abs - 1) * spread * 0.78);
}

function getArcY(offset: number, drop: number): number {
  const abs = Math.min(Math.abs(offset), 4.2);
  return abs * drop * 0.95;
}

function getArcScale(offset: number): number {
  const abs = Math.min(Math.abs(offset), 4.2);
  if (abs <= 1) return 1 - abs * 0.5;
  return 0.5;
}

function getArcOpacity(offset: number): number {
  if (offset <= -2.95 || offset >= 3.65) return 0;
  if (offset < -2.25) return Math.max(0, (offset + 2.95) / 0.7);
  if (offset > 3.02) return Math.max(0, (3.65 - offset) / 0.63);
  return 1;
}

function getContinuousOffset(
  pos: number,
  index: number,
  total: number,
  cycleShift: number,
): number {
  const half = total / 2;
  const wrapped = ((((index - pos) % total) + total * 1.5) % total) - half;
  return wrapped + cycleShift * total;
}

function getArcZIndex(offset: number): number {
  return Math.max(1, Math.round(40 - Math.abs(offset) * 10));
}

interface ArcCategoryNodeProps {
  item: CategoryArcItem;
  index: number;
  total: number;
  cycleShift: number;
  isActive: boolean;
  smoothPos: MotionValue<number>;
  spread: number;
  drop: number;
  itemWidth: number;
  itemHeight: number;
  tiltX: MotionValue<number>;
  tiltY: MotionValue<number>;
  onSelect: () => void;
  onOpen: () => void;
}

function ArcCategoryNode({
  item,
  index,
  total,
  cycleShift,
  isActive,
  smoothPos,
  spread,
  drop,
  itemWidth,
  itemHeight,
  tiltX,
  tiltY,
  onSelect,
  onOpen,
}: ArcCategoryNodeProps) {
  const x = useTransform(smoothPos, (pos) =>
    getArcX(getContinuousOffset(pos, index, total, cycleShift), spread),
  );
  const y = useTransform(smoothPos, (pos) =>
    getArcY(getContinuousOffset(pos, index, total, cycleShift), drop),
  );
  const scale = useTransform(smoothPos, (pos) =>
    getArcScale(getContinuousOffset(pos, index, total, cycleShift)),
  );
  const opacity = useTransform(smoothPos, (pos) =>
    getArcOpacity(getContinuousOffset(pos, index, total, cycleShift)),
  );
  const zIndex = useTransform(smoothPos, (pos) =>
    getArcZIndex(getContinuousOffset(pos, index, total, cycleShift)),
  );
  const pointerEvents = useTransform(smoothPos, (pos) => {
    const o = getContinuousOffset(pos, index, total, cycleShift);
    return o >= -3.1 && o <= 3.15 ? "auto" : "none";
  });

  return (
    <motion.div
      aria-hidden={cycleShift !== 0 || undefined}
      style={{
        x,
        y,
        scale,
        opacity,
        zIndex,
        pointerEvents,
        width: itemWidth,
        height: itemHeight,
      }}
      className="absolute top-[16%] left-1/2 -translate-x-1/2 will-change-transform"
    >
      <motion.button
        type="button"
        tabIndex={cycleShift === 0 ? 0 : -1}
        onClick={(e) => {
          e.stopPropagation();
          if (isActive) {
            onOpen();
          } else {
            onSelect();
          }
        }}
        aria-label={isActive ? `Explore ${item.title}` : `Focus ${item.title}`}
        style={isActive ? { rotateX: tiltX, rotateY: tiltY } : undefined}
        className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
      >
        {/* Subtle studio contact shadow directly on warm stone */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute bottom-3 left-1/2 h-6 w-[62%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,color-mix(in_srgb,var(--color-fg)_16%,transparent)_0%,transparent_72%)] transition-opacity duration-500",
            isActive ? "opacity-100" : "opacity-55",
          )}
        />

        <div className="relative h-full w-full">
          <AppImage
            src={item.imageSrc}
            alt={cycleShift === 0 ? item.imageAlt : ""}
            fill
            priority={cycleShift === 0 && isActive}
            sizes="(min-width: 1400px) 380px, 316px"
            draggable={false}
            className={cn(
              "select-none object-contain object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-user-drag:none]",
              isActive ? "group-hover:scale-[1.03]" : "group-hover:scale-[1.05]",
            )}
          />
        </div>

        {/* Uniform uppercase label beneath flanking items only */}
        <span
          className={cn(
            "pointer-events-none absolute -bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[20px] font-semibold tracking-[0.14em] text-fg/80 uppercase transition-opacity duration-300",
            isActive ? "opacity-0" : "opacity-100",
          )}
        >
          {item.title}
        </span>
      </motion.button>
    </motion.div>
  );
}

/**
 * Lookbook-inspired curved-arc spring-inertia category carousel.
 * Supports pointer drag, horizontal wheel/trackpad scroll, keyboard arrows,
 * and a touch-friendly horizontal swipe rail on tablet/mobile or reduced motion.
 */
export function CategoryArcExperience({
  eyebrow,
  subtitle,
  items,
  ctaLabel = "Explore Category →",
  initialIndex = 0,
  backHref,
  backLabel = "Back",
}: CategoryArcExperienceProps) {
  const router = useRouter();
  const hasHydrated = useHasHydrated();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isWide = useMediaQuery("(min-width: 1400px)");
  const { runwayArc } = animationConfig;

  const total = items.length;
  const clampedInitial = total > 0 ? normalizeIndex(initialIndex, total) : 0;

  const stageRef = useRef<HTMLDivElement>(null);
  const mobileRailRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startPos: number;
    hasDragged: boolean;
  } | null>(null);
  const didDragRef = useRef(false);

  const [activeIndex, setActiveIndex] = useState(clampedInitial);
  const [isDragging, setIsDragging] = useState(false);

  const posTarget = useMotionValue(clampedInitial);
  const smoothPos = useSpring(posTarget, runwayArc.spring);

  const tiltXTarget = useMotionValue(0);
  const tiltYTarget = useMotionValue(0);
  const tiltX = useSpring(tiltXTarget, runwayArc.tiltSpring);
  const tiltY = useSpring(tiltYTarget, runwayArc.tiltSpring);

  const safeIndex = total > 0 ? normalizeIndex(activeIndex, total) : 0;
  const activeItem = items[safeIndex];

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      tiltXTarget.set(0);
      tiltYTarget.set(0);
      const current = posTarget.get();
      const normCurrent = normalizeIndex(Math.round(current), total);
      const delta = getShortestCyclicDelta(normCurrent, targetIdx, total);
      posTarget.set(current + delta);
      setActiveIndex(normalizeIndex(targetIdx, total));
    },
    [posTarget, tiltXTarget, tiltYTarget, total],
  );

  const snapToNearest = useCallback(() => {
    if (total === 0) return;
    tiltXTarget.set(0);
    tiltYTarget.set(0);
    const rounded = Math.round(posTarget.get());
    posTarget.set(rounded);
    setActiveIndex(normalizeIndex(rounded, total));
  }, [posTarget, tiltXTarget, tiltYTarget, total]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el || !hasHydrated || !isDesktop || prefersReducedMotion || total === 0) {
      return;
    }

    let cancelled = false;
    let snapTimer: number | null = null;

    const resetTransientState = () => {
      if (snapTimer !== null) {
        window.clearTimeout(snapTimer);
        snapTimer = null;
      }
      dragRef.current = null;
      didDragRef.current = false;
      setIsDragging((prev) => (prev ? false : prev));
      tiltXTarget.set(0);
      tiltYTarget.set(0);
    };

    const handleWheel = (e: WheelEvent) => {
      const isHorizontal = Math.abs(e.deltaX) > Math.abs(e.deltaY);
      if (!isHorizontal) return;
      e.preventDefault();
      const next = posTarget.get() + e.deltaX / runwayArc.wheelPxPerStep;
      posTarget.set(next);
      const norm = normalizeIndex(Math.round(next), total);
      setActiveIndex((prev) => (prev === norm ? prev : norm));

      if (snapTimer !== null) window.clearTimeout(snapTimer);
      snapTimer = window.setTimeout(() => {
        if (cancelled) return;
        snapToNearest();
      }, runwayArc.wheelSnapDelayMs);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    window.addEventListener("pagehide", resetTransientState);
    return () => {
      cancelled = true;
      el.removeEventListener("wheel", handleWheel);
      window.removeEventListener("pagehide", resetTransientState);
      resetTransientState();
    };
  }, [
    hasHydrated,
    isDesktop,
    posTarget,
    prefersReducedMotion,
    runwayArc.wheelPxPerStep,
    runwayArc.wheelSnapDelayMs,
    snapToNearest,
    tiltXTarget,
    tiltYTarget,
    total,
  ]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      rotateToIndex(safeIndex + 1);
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      rotateToIndex(safeIndex - 1);
    }
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragRef.current) return;
    didDragRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startPos: posTarget.get(),
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!prefersReducedMotion) {
      const rect = e.currentTarget.getBoundingClientRect();
      const relX = (e.clientX - rect.left) / Math.max(rect.width, 1) - 0.5;
      const relY = (e.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
      tiltYTarget.set(relX * runwayArc.tiltMaxDegY);
      tiltXTarget.set(-relY * runwayArc.tiltMaxDegX);
    }

    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    if (!drag.hasDragged) {
      if (Math.abs(dx) <= DRAG_THRESHOLD_PX) return;
      drag.hasDragged = true;
      didDragRef.current = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      setIsDragging(true);
    }

    const next = drag.startPos - dx / runwayArc.dragPxPerStep;
    posTarget.set(next);
    const norm = normalizeIndex(Math.round(next), total);
    setActiveIndex((prev) => (prev === norm ? prev : norm));
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag.hasDragged) {
      snapToNearest();
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const handlePointerLeave = () => {
    tiltXTarget.set(0);
    tiltYTarget.set(0);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  };

  if (!activeItem || total === 0) {
    return null;
  }

  const isArcDesktop = hasHydrated && isDesktop && !prefersReducedMotion;
  const { spread, drop, itemWidth, itemHeight } = isWide
    ? ARC_LAYOUT.wide
    : ARC_LAYOUT.desktop;
  const cycleShifts =
    total >= ARC_MIN_TOTAL_FOR_COMPACT_CYCLES
      ? ARC_CYCLE_SHIFTS_COMPACT
      : ARC_CYCLE_SHIFTS_FULL;
  const watermarkWord = getWatermarkLabel(activeItem);

  const handleMobileRailScroll = () => {
    const el = mobileRailRef.current;
    if (!el || total <= 1) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) return;
    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    const nextIdx = Math.min(total - 1, Math.round(ratio * (total - 1)));
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  };

  const scrollMobileRail = (nextIndex: number) => {
    const clamped = normalizeIndex(nextIndex, total);
    setActiveIndex(clamped);
    const child = mobileRailRef.current?.children[clamped] as HTMLElement | undefined;
    child?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  };

  return (
    <section
      tabIndex={0}
      onKeyDown={handleKeyDown}
      aria-label={eyebrow}
      className="min-h-[calc(100svh-4rem)] overflow-x-clip bg-bg pt-24 pb-16 outline-none sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24"
    >
      {/* Top-Left Minimal Header */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-md">
          {backHref ? (
            <AppLink
              href={backHref}
              className="mb-3 inline-flex items-center gap-1.5 font-mono text-[10.5px] font-medium uppercase tracking-[0.18em] text-fg-muted transition-colors hover:text-fg"
            >
              <span aria-hidden="true">←</span>
              <span>{backLabel}</span>
            </AppLink>
          ) : null}
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-fg-muted">
            {eyebrow}
          </p>
          <p className="mt-1.5 font-sans text-lg leading-snug font-normal tracking-[-0.015em] text-fg sm:text-[1.25rem]">
            {subtitle}
          </p>
        </div>
      </div>

      {isArcDesktop ? (
        <div className="relative mt-4 w-full">
          {/* Open Full-Bleed Curved Arc Stage */}
          <div
            ref={stageRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onPointerLeave={handlePointerLeave}
            onClickCapture={handleClickCapture}
            style={{ perspective: "1200px" }}
            className={cn(
              "relative h-[465px] w-full overflow-hidden select-none touch-pan-y xl:h-[510px]",
              isDragging ? "cursor-grabbing" : "cursor-grab",
            )}
          >
            {/* Oversized Muted Serif Watermark Word */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1 flex justify-center overflow-hidden select-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeItem.id}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 1.02 }}
                  transition={{
                    duration: runwayArc.watermarkDuration,
                    ease: animationConfig.ease.editorial,
                  }}
                  className="whitespace-nowrap font-serif text-[clamp(7rem,16.5vw,18rem)] leading-[0.88] font-normal uppercase tracking-[0.06em] text-fg/[0.11]"
                >
                  {watermarkWord}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Floating Category Cutouts on a Seamless Infinite Curved Arc */}
            {items.flatMap((item, index) =>
              cycleShifts.map((cycleShift) => (
                <ArcCategoryNode
                  key={`${item.id}-c${cycleShift}`}
                  item={item}
                  index={index}
                  total={total}
                  cycleShift={cycleShift}
                  isActive={cycleShift === 0 && index === safeIndex}
                  smoothPos={smoothPos}
                  spread={spread}
                  drop={drop}
                  itemWidth={itemWidth}
                  itemHeight={itemHeight}
                  tiltX={tiltX}
                  tiltY={tiltY}
                  onSelect={() => rotateToIndex(index)}
                  onOpen={() => router.push(item.href)}
                />
              )),
            )}

            {/* Curved Hairline Arc SVG Beneath the Center Spotlight */}
            <svg
              aria-hidden="true"
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[108px] w-full text-border-strong/70"
            >
              <path
                d="M 120 118 Q 720 -18 1320 118"
                fill="none"
                stroke="currentColor"
                strokeWidth="1"
              />
              <line x1="470" y1="45" x2="474" y2="57" stroke="currentColor" strokeWidth="1" />
              <line x1="966" y1="45" x2="962" y2="57" stroke="currentColor" strokeWidth="1" />
            </svg>

            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-8 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap font-mono text-[9.5px] tracking-[0.18em] text-fg-muted/85 uppercase"
            >
              Drag to Rotate · Spring Inertia
            </span>
          </div>

          {/* Minimal Centered Readout */}
          <div
            aria-live="polite"
            className="relative z-10 -mt-1 flex flex-col items-center px-5 text-center"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeItem.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{
                  duration: runwayArc.readoutDuration,
                  ease: animationConfig.ease.editorial,
                }}
                className="flex flex-col items-center"
              >
                <p className="font-sans text-xs font-semibold tracking-[0.14em] text-fg uppercase">
                  {activeItem.title}
                </p>
                <p className="mt-1 max-w-md text-xs text-fg-muted sm:text-[13px]">
                  {activeItem.tagline}
                </p>
                <AppLink
                  href={activeItem.href}
                  className="mt-3 inline-flex items-center gap-1 border-b border-fg pb-0.5 font-sans text-xs font-medium text-fg transition-opacity hover:opacity-70"
                >
                  <span>{ctaLabel}</span>
                </AppLink>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        /* Tablet / Mobile / Reduced-Motion Horizontal Swipe Rail */
        <div className="mt-8 w-full px-5 sm:px-8">
          <div className="mb-4 flex items-center justify-between">
            <span className="font-mono text-[11px] font-medium tabular-nums tracking-[0.16em] text-fg-muted">
              {String(safeIndex + 1).padStart(2, "0")} —{" "}
              {String(total).padStart(2, "0")}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Previous category"
                onClick={() => scrollMobileRail(safeIndex - 1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-fg transition-colors hover:bg-surface-elevated"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="Next category"
                onClick={() => scrollMobileRail(safeIndex + 1)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border bg-surface text-fg transition-colors hover:bg-surface-elevated"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            ref={mobileRailRef}
            onScroll={handleMobileRailScroll}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {items.map((item, idx) => (
              <AppLink
                key={item.id}
                href={item.href}
                onFocus={() => setActiveIndex(idx)}
                className="group flex w-[78vw] max-w-[320px] shrink-0 snap-center flex-col items-center rounded-2xl border border-border bg-surface/60 p-6 text-center transition-colors hover:bg-surface"
              >
                <div className="relative h-64 w-full">
                  <AppImage
                    src={item.imageSrc}
                    alt={item.imageAlt}
                    fill
                    sizes="(max-width: 640px) 78vw, 320px"
                    className="object-contain object-center transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                </div>
                <p className="mt-4 font-sans text-xs font-semibold tracking-[0.14em] text-fg uppercase">
                  {item.title}
                </p>
                <p className="mt-1 line-clamp-2 text-xs text-fg-muted">
                  {item.tagline}
                </p>
                <span className="mt-3 inline-flex items-center border-b border-fg pb-0.5 font-sans text-xs font-medium text-fg">
                  {ctaLabel}
                </span>
              </AppLink>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

