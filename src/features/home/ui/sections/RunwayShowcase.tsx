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
import type { EditorialLook } from "@/data/looks/looks.data";
import type { RunwayShowcaseConfig } from "@/features/home/model/homepage.types";
import { animationConfig } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import {
  DRAG_THRESHOLD_PX,
  getShortestCyclicDelta,
  normalizeIndex,
} from "@/shared/lib/carousel";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, Section } from "@/shared/ui";
import { CategoryExpandableCarousel } from "./CategoryExpandableCarousel";

export interface RunwayShowcaseProps {
  config: RunwayShowcaseConfig;
  looks: EditorialLook[];
}

const ARC_CYCLE_SHIFTS_FULL = [-1, 0, 1] as const;
const ARC_CYCLE_SHIFTS_COMPACT = [0, 1] as const;
const ARC_MIN_TOTAL_FOR_COMPACT_CYCLES = 6;

const ARC_LAYOUT = {
  desktop: { spread: 200, drop: 36, itemWidth: 316, itemHeight: 288 },
  wide: { spread: 248, drop: 42, itemWidth: 380, itemHeight: 345 },
} as const;

function getWatermarkLabel(title: string): string {
  const first = title.split("&")[0]?.trim() ?? title;
  return first.replace(/\s+Wear$/i, "").toUpperCase();
}

function getArcX(offset: number, spread: number): number {
  const abs = Math.abs(offset);
  const sign = offset < 0 ? -1 : 1;
  // Smooth continuous linear glide past ±3 so items slide cleanly off/on screen
  if (abs <= 1) return offset * spread * 1.18;
  return sign * (spread * 1.18 + (abs - 1) * spread * 0.78);
}

function getArcY(offset: number, drop: number): number {
  const abs = Math.min(Math.abs(offset), 4.2);
  return abs * drop * 0.95;
}

function getArcScale(offset: number): number {
  const abs = Math.min(Math.abs(offset), 4.2);
  // Center hero = 1.0, ALL non-active items smoothly settle at the exact same compact size (0.50)
  if (abs <= 1) return 1 - abs * 0.5;
  return 0.5;
}

function getArcOpacity(offset: number): number {
  // Asymmetric fade keeps exactly 6 unique departments visible at rest (never duplicate ±3)
  // while gliding smoothly off/on the edges during drag or trackpad scroll.
  if (offset <= -2.95 || offset >= 3.65) return 0;
  if (offset < -2.25) return Math.max(0, (offset + 2.95) / 0.7);
  if (offset > 3.02) return Math.max(0, (3.65 - offset) / 0.63);
  return 1;
}

/**
 * Maps an item's wrapped cyclic offset across adjacent cycles (-1, 0, +1)
 * so items exiting past the left edge smoothly fade out while entering from the right.
 */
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

interface ArcDepartmentNodeProps {
  look: EditorialLook;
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

function ArcDepartmentNode({
  look,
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
}: ArcDepartmentNodeProps) {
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
        aria-label={isActive ? `Explore ${look.title}` : `Focus ${look.title}`}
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
            src={look.cutoutSrc}
            alt={cycleShift === 0 ? look.image.alt : ""}
            fill
            sizes="(min-width: 1400px) 380px, 316px"
            draggable={false}
            className={cn(
              "select-none object-contain object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] [-webkit-user-drag:none]",
              isActive ? "group-hover:scale-[1.03]" : "group-hover:scale-[1.05]",
            )}
          />
        </div>

        {/* Crisp uniform uppercase label below flanking items only (counter-scaled so every label reads cleanly) */}
        <span
          className={cn(
            "pointer-events-none absolute -bottom-11 left-1/2 -translate-x-1/2 whitespace-nowrap font-sans text-[20px] font-semibold tracking-[0.06em] text-fg uppercase transition-opacity duration-300",
            isActive ? "opacity-0" : "opacity-85 group-hover:opacity-100",
          )}
        >
          {look.title}
        </span>
      </motion.button>
    </motion.div>
  );
}

/**
 * Minimal Curved Arc Department Showcase:
 * - Oversized muted serif watermark behind the centered floating department.
 * - True curved arc of borderless cutouts with drag/scroll/click spring inertia.
 * - Zero cluttered boxes or side columns — only the content, arc, and motion.
 */
export function RunwayShowcase({ config, looks }: RunwayShowcaseProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isWide = useMediaQuery("(min-width: 1400px)");
  const stageRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const { runwayArc } = animationConfig;
  const posTarget = useMotionValue(0);
  const smoothPos = useSpring(posTarget, runwayArc.spring);

  const tiltXTarget = useMotionValue(0);
  const tiltYTarget = useMotionValue(0);
  const tiltX = useSpring(tiltXTarget, runwayArc.tiltSpring);
  const tiltY = useSpring(tiltYTarget, runwayArc.tiltSpring);

  const dragRef = useRef<{
    pointerId: number;
    startX: number;
    startPos: number;
    hasDragged: boolean;
  } | null>(null);
  const didDragRef = useRef(false);

  const total = looks.length;
  const safeIndex = total > 0 ? normalizeIndex(activeIndex, total) : 0;
  const activeLook = looks[safeIndex];

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const norm = normalizeIndex(targetIdx, total);
      const current = posTarget.get();
      const delta = getShortestCyclicDelta(current, norm, total);
      posTarget.set(current + delta);
      setActiveIndex(norm);
    },
    [posTarget, total],
  );

  const snapToNearest = useCallback(() => {
    if (total === 0) return;
    const rounded = Math.round(posTarget.get());
    posTarget.set(rounded);
    setActiveIndex(normalizeIndex(rounded, total));
  }, [posTarget, total]);

  // Wheel horizontal inertia + React 19 <Activity>/unmount cleanup for drag & tilt state
  useEffect(() => {
    const el = stageRef.current;
    if (!el || !isDesktop || prefersReducedMotion || total === 0) return;

    let cancelled = false;
    let snapTimer: number | null = null;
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
    return () => {
      cancelled = true;
      el.removeEventListener("wheel", handleWheel);
      if (snapTimer !== null) window.clearTimeout(snapTimer);
      dragRef.current = null;
      didDragRef.current = false;
      setIsDragging((prev) => (prev ? false : prev));
      tiltXTarget.set(0);
      tiltYTarget.set(0);
    };
  }, [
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

  const isArcDesktop = isDesktop && !prefersReducedMotion;

  if (!activeLook || total === 0) {
    return null;
  }

  const { spread, drop, itemWidth, itemHeight } = isWide
    ? ARC_LAYOUT.wide
    : ARC_LAYOUT.desktop;
  const cycleShifts =
    total >= ARC_MIN_TOTAL_FOR_COMPACT_CYCLES
      ? ARC_CYCLE_SHIFTS_COMPACT
      : ARC_CYCLE_SHIFTS_FULL;
  const watermarkWord = getWatermarkLabel(activeLook.title);

  return (
    <Section
      id={config.id}
      className="scroll-mt-20 overflow-x-clip bg-bg pt-20 pb-10 sm:pt-24 sm:pb-12 lg:pt-32 lg:pb-14"
    >
      {/* Top-Left Minimal Header */}
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="max-w-sm">
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-fg-muted">
            {config.eyebrow}
          </p>
          <p className="mt-1.5 font-sans text-lg leading-snug font-normal tracking-[-0.015em] text-fg sm:text-[1.25rem]">
            {config.subtitle}
          </p>
        </div>
      </div>

      {isArcDesktop ? (
        <div className="relative mt-2 w-full">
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
              "relative h-[465px] w-full overflow-hidden select-none touch-pan-y xl:h-[500px]",
              isDragging ? "cursor-grabbing" : "cursor-grab",
            )}
          >
            {/* Oversized Muted Serif Watermark Word — wide letter spacing so letters frame both sides */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-1 flex justify-center overflow-hidden select-none"
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeLook.id}
                  initial={{ opacity: 0, y: 18, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -16, scale: 1.02 }}
                  transition={{
                    duration: runwayArc.watermarkDuration,
                    ease: animationConfig.ease.editorial,
                  }}
                  className="whitespace-nowrap font-serif text-[clamp(7.5rem,17.5vw,18.5rem)] leading-[0.88] font-normal uppercase tracking-[0.06em] text-fg/[0.11]"
                >
                  {watermarkWord}
                </motion.span>
              </AnimatePresence>
            </div>

            {/* Floating Department Cutouts on a Seamless Infinite Curved Arc */}
            {looks.flatMap((look, index) =>
              cycleShifts.map((cycleShift) => (
                <ArcDepartmentNode
                  key={`${look.id}-c${cycleShift}`}
                  look={look}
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
                  onOpen={() => router.push(look.href)}
                />
              )),
            )}

            {/* Graceful Curved Hairline Arc SVG Beneath the Center Spotlight */}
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
              {/* Tiny architectural tick marks */}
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
                key={activeLook.id}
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
                  {activeLook.title}
                </p>
                <p className="mt-1 text-xs text-fg-muted sm:text-[13px]">
                  {activeLook.tagline}
                </p>
                <AppLink
                  href={activeLook.href}
                  className="mt-3 inline-flex items-center gap-1 border-b border-fg pb-0.5 font-sans text-xs font-medium text-fg transition-opacity hover:opacity-70"
                >
                  <span>Explore Department →</span>
                </AppLink>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      ) : (
        <div className="mt-8 w-full px-5 sm:px-8 lg:px-12 xl:px-16">
          <CategoryExpandableCarousel categories={looks} />
        </div>
      )}
    </Section>
  );
}
