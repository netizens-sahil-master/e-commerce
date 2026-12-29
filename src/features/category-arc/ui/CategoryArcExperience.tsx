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
import type { CategoryArcItem } from "@/features/category-arc/model/category-arc.types";
import {
  ARC_CYCLE_SHIFTS_COMPACT,
  ARC_CYCLE_SHIFTS_FULL,
  ARC_LAYOUT,
  ARC_MIN_TOTAL_FOR_COMPACT_CYCLES,
  getArcOpacity,
  getArcScale,
  getArcX,
  getArcY,
  getArcZIndex,
  getContinuousOffset,
  getWatermarkLabel,
} from "@/features/category-arc/model/arc-math";
import { animationConfig } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import {
  DRAG_THRESHOLD_PX,
  getShortestCyclicDelta,
  normalizeIndex,
} from "@/shared/lib/carousel";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, BackButton } from "@/shared/ui";

export interface CategoryArcExperienceProps {
  eyebrow: string;
  subtitle: string;
  items: CategoryArcItem[];
  ctaLabel?: string;
  initialIndex?: number;
  backHref?: string;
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
  const pointerEvents = useTransform(smoothPos, (pos) =>
    getArcOpacity(getContinuousOffset(pos, index, total, cycleShift)) > 0
      ? "auto"
      : "none",
  );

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
            "pointer-events-none absolute -bottom-8 left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[13px] font-semibold tracking-[0.14em] text-fg/80 uppercase transition-opacity duration-300 sm:-bottom-9 sm:text-[16px] lg:-bottom-11 lg:text-[20px]",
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
 * Always renders the curved arc across all viewports (mobile to widescreen)
 * and honours `prefers-reduced-motion` at the motion level instead of swapping
 * to a flat fallback layout.
 */
export function CategoryArcExperience({
  eyebrow,
  subtitle,
  items,
  ctaLabel = "Explore Category →",
  initialIndex = 0,
  backHref = "/",
}: CategoryArcExperienceProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const isTablet = useMediaQuery("(min-width: 768px)");
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isWide = useMediaQuery("(min-width: 1400px)");
  const { runwayArc } = animationConfig;

  const total = items.length;
  const clampedInitial = total > 0 ? normalizeIndex(initialIndex, total) : 0;

  const stageRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startPos: number;
    hasDragged: boolean;
  } | null>(null);
  const didDragRef = useRef(false);
  const resetClickTimerRef = useRef<number | null>(null);

  const clearResetClickTimer = useCallback(() => {
    if (resetClickTimerRef.current !== null) {
      window.clearTimeout(resetClickTimerRef.current);
      resetClickTimerRef.current = null;
    }
  }, []);

  const [activeIndex, setActiveIndex] = useState(clampedInitial);
  const [isDragging, setIsDragging] = useState(false);

  const posTarget = useMotionValue(clampedInitial);
  const smoothPos = useSpring(
    posTarget,
    prefersReducedMotion ? runwayArc.reducedSpring : runwayArc.spring,
  );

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
    if (!el || total === 0) {
      return;
    }

    let cancelled = false;
    let snapTimer: number | null = null;

    const resetTransientState = () => {
      if (snapTimer !== null) {
        window.clearTimeout(snapTimer);
        snapTimer = null;
      }
      clearResetClickTimer();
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
    clearResetClickTimer,
    posTarget,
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
    clearResetClickTimer();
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
      clearResetClickTimer();
      resetClickTimerRef.current = window.setTimeout(() => {
        resetClickTimerRef.current = null;
        didDragRef.current = false;
      }, 0);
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

  const { spread, drop, itemWidth, itemHeight } = isWide
    ? ARC_LAYOUT.wide
    : isDesktop
      ? ARC_LAYOUT.desktop
      : isTablet
        ? ARC_LAYOUT.tablet
        : ARC_LAYOUT.mobile;
  const cycleShifts =
    total >= ARC_MIN_TOTAL_FOR_COMPACT_CYCLES
      ? ARC_CYCLE_SHIFTS_COMPACT
      : ARC_CYCLE_SHIFTS_FULL;
  const watermarkWord = getWatermarkLabel(activeItem);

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
          <BackButton
            label={eyebrow}
            hoverLabel="Back to Home"
            fallbackHref={backHref}
          />
          <p className="mt-1.5 font-sans text-lg leading-snug font-normal tracking-[-0.015em] text-fg sm:text-[1.25rem]">
            {subtitle}
          </p>
        </div>
      </div>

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
            "relative h-[340px] w-full overflow-hidden select-none touch-pan-y sm:h-[410px] lg:h-[465px] xl:h-[510px]",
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
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 18, scale: 0.97 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: -16, scale: 1.02 }
                }
                transition={{
                  duration: prefersReducedMotion ? 0 : runwayArc.watermarkDuration,
                  ease: animationConfig.ease.editorial,
                }}
                className="whitespace-nowrap font-serif text-[clamp(3.75rem,16.5vw,18rem)] leading-[0.88] font-normal uppercase tracking-[0.06em] text-fg/[0.11]"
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
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[76px] w-full text-border-strong/70 sm:h-[92px] lg:h-[108px]"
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
            className="pointer-events-none absolute bottom-5 left-1/2 z-40 -translate-x-1/2 whitespace-nowrap font-mono text-[9px] tracking-[0.18em] text-fg-muted/85 uppercase sm:bottom-7 sm:text-[9.5px] lg:bottom-8"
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
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
              }
              transition={{
                duration: prefersReducedMotion ? 0 : runwayArc.readoutDuration,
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
    </section>
  );
}

