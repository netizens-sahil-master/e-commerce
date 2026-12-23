"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  DEFAULT_MENS_RING_INDEX,
  type MensWearCategoryLook,
} from "@/data/mens-wear/mens-wear.data";
import { animationConfig } from "@/shared/animations";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppLink } from "@/shared/ui";
import {
  DRAG_SENSITIVITY,
  DRAG_THRESHOLD_PX,
  ORBIT_GEOMETRY,
  ORBIT_TRACK,
  getEntranceTransition,
  getRingStepDistance,
  getShortestRotationDelta,
  getTrackPoint,
  normalizeIndex,
} from "../model/orbit";
import { OrbitModelNode } from "./OrbitModelNode";

export interface MensWearRingExperienceProps {
  looks: MensWearCategoryLook[];
}

interface DragSession {
  pointerId: number;
  startX: number;
  startRot: number;
  hasDragged: boolean;
}

/**
 * Interactive orbital ring showcasing Men's Wear styles.
 * Drag/swipe or use arrow controls to rotate; select the active style
 * to browse its full collection.
 */
export function MensWearRingExperience({ looks }: MensWearRingExperienceProps) {
  const router = useRouter();
  const hasHydrated = useHasHydrated();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isTablet = useMediaQuery("(min-width: 768px)");
  const { entrance } = animationConfig.mensWearRing;

  const total = looks.length;
  const safeTotal = Math.max(total, 1);
  const stepDeg = 360 / safeTotal;
  const initialIndex = Math.min(DEFAULT_MENS_RING_INDEX, safeTotal - 1);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isDragging, setIsDragging] = useState(false);

  const rotationTarget = useMotionValue(initialIndex * stepDeg);
  const smoothRotation = useSpring(
    rotationTarget,
    prefersReducedMotion
      ? animationConfig.mensWearRing.reducedSpring
      : animationConfig.mensWearRing.spring,
  );

  const dragStartRef = useRef<DragSession | null>(null);
  const didDragRef = useRef(false);

  const activeLook = looks[activeIndex] ?? looks[0];

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const normalized = normalizeIndex(targetIdx, total);
      const currentRot = rotationTarget.get();
      const delta = getShortestRotationDelta(currentRot, normalized * stepDeg);
      rotationTarget.set(currentRot + delta);
      setActiveIndex(normalized);
    },
    [rotationTarget, stepDeg, total],
  );

  const handlePrev = useCallback(() => {
    rotateToIndex(activeIndex - 1);
  }, [activeIndex, rotateToIndex]);

  const handleNext = useCallback(() => {
    rotateToIndex(activeIndex + 1);
  }, [activeIndex, rotateToIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  // Pointer Drag to Rotate — works from any garment or empty stage area.
  // Pointer capture begins only after crossing DRAG_THRESHOLD_PX so normal clicks
  // on the active garment (navigate) and inactive garments (bring to front) still work.
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) return;
    if ((e.target as HTMLElement).closest("a")) return;
    didDragRef.current = false;
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startRot: rotationTarget.get(),
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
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

    const sensitivity = isDesktop
      ? DRAG_SENSITIVITY.desktop
      : DRAG_SENSITIVITY.compact;
    const nextRot = drag.startRot - dx * sensitivity;
    rotationTarget.set(nextRot);

    const snappedIdx = normalizeIndex(Math.round(nextRot / stepDeg), total);
    if (snappedIdx !== activeIndex) {
      setActiveIndex(snappedIdx);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag.hasDragged) {
      const currentRot = rotationTarget.get();
      const snappedIdx = normalizeIndex(Math.round(currentRot / stepDeg), total);
      const snappedRot = Math.round(currentRot / stepDeg) * stepDeg;
      rotationTarget.set(snappedRot);
      setActiveIndex(snappedIdx);
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current) {
      e.preventDefault();
      e.stopPropagation();
      didDragRef.current = false;
    }
  };

  // Responsive ellipse geometry
  const { radiusX, radiusY, cardWidth, cardHeight } = isDesktop
    ? ORBIT_GEOMETRY.desktop
    : isTablet
      ? ORBIT_GEOMETRY.tablet
      : ORBIT_GEOMETRY.mobile;

  if (total === 0 || !activeLook) {
    return null;
  }

  return (
    <section
      aria-label="Men's Wear Collections"
      className="relative min-h-screen w-full overflow-x-clip bg-bg pt-20 pb-16 text-fg sm:pt-24"
    >
      {/* Top Editorial Header */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={getEntranceTransition(
            prefersReducedMotion,
            entrance.headerDuration,
          )}
          className="flex flex-col gap-6 border-b border-fg/12 pb-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.2em] text-fg-muted uppercase">
              MEN&apos;S WEAR // COLLECTIONS
            </p>
            <h1 className="mt-2 text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-fg">
              MEN&apos;S WARDROBE.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-[15px]">
              Browse every silhouette across our menswear range — drag or step
              through to discover each style.
            </p>
          </div>

          {/* Right-aligned minimal navigation controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-fg/20 bg-surface-elevated/75 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-fg uppercase backdrop-blur-xs transition-colors hover:border-fg hover:bg-fg hover:text-bg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent bg-accent px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-accent-fg uppercase transition-colors hover:bg-accent/90"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Central Interactive Orbital Stage */}
      <div className="relative mx-auto mt-4 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onClickCapture={handleClickCapture}
          style={{ perspective: "1200px" }}
          className={cn(
            "relative flex h-[390px] w-full select-none items-center justify-center touch-pan-y sm:h-[480px] lg:h-[600px]",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {/* Ambient Daylight Radial Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_50%_58%,rgba(255,255,255,0.88)_0%,color-mix(in_srgb,var(--color-bg)_0%,transparent)_72%)]"
          />

          {/* Orbital Floor Track (single middle dotted ellipse + tracking nodes) */}
          {hasHydrated && (
            <motion.svg
              aria-hidden="true"
              viewBox={`0 0 ${ORBIT_TRACK.viewBoxWidth} ${ORBIT_TRACK.viewBoxHeight}`}
              initial={
                prefersReducedMotion ? false : { opacity: 0, scale: 0.94 }
              }
              animate={{ opacity: 1, scale: 1 }}
              transition={getEntranceTransition(
                prefersReducedMotion,
                entrance.trackDuration,
                entrance.trackDelay,
              )}
              className="pointer-events-none absolute bottom-[34px] left-1/2 z-[16] w-[96%] max-w-[1020px] -translate-x-1/2 overflow-visible sm:bottom-[46px] lg:bottom-[58px]"
            >
              <ellipse
                cx={ORBIT_TRACK.cx}
                cy={ORBIT_TRACK.cy}
                rx={ORBIT_TRACK.rx}
                ry={ORBIT_TRACK.ry}
                fill="none"
                stroke="var(--color-fg)"
                strokeOpacity="0.28"
                strokeWidth="1.2"
                strokeDasharray="4 7"
              />

              {looks.map((look, i) => {
                const point = getTrackPoint(i, activeIndex, stepDeg);
                const isFront = i === activeIndex;
                return (
                  <circle
                    key={look.id}
                    cx={point.x}
                    cy={point.y}
                    r={isFront ? 6 : 3.5}
                    fill={isFront ? "var(--color-fg)" : "var(--color-bg)"}
                    stroke="var(--color-fg)"
                    strokeWidth={isFront ? 1.5 : 1}
                    opacity={isFront ? 0.9 : 0.45}
                  />
                );
              })}
            </motion.svg>
          )}

          {/* Illuminated Circular Concrete Low Pedestal */}
          <motion.div
            aria-hidden="true"
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 14, scale: 0.92 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={getEntranceTransition(
              prefersReducedMotion,
              entrance.stageDuration,
              entrance.stageDelay,
            )}
            className="pointer-events-none absolute bottom-[30px] left-1/2 z-[15] -translate-x-1/2 sm:bottom-[42px] lg:bottom-[54px]"
          >
            {/* Floor contact glow */}
            <div className="h-[74px] w-[230px] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.95)_0%,rgba(22,21,19,0.08)_60%,transparent_78%)] sm:h-[88px] sm:w-[290px] lg:h-[104px] lg:w-[340px]" />
            {/* Pedestal bevel side */}
            <div className="absolute top-[22px] left-1/2 h-[26px] w-[176px] -translate-x-1/2 rounded-b-[100%] border-x border-b border-fg/14 bg-gradient-to-b from-border-strong to-surface shadow-[0_18px_36px_rgba(22,21,19,0.16)] sm:top-[26px] sm:h-[30px] sm:w-[228px] lg:top-[30px] lg:h-[34px] lg:w-[272px]" />
            {/* Pedestal top surface */}
            <div className="absolute top-[10px] left-1/2 h-[34px] w-[176px] -translate-x-1/2 rounded-[100%] border border-surface-elevated/80 bg-[radial-gradient(ellipse_at_50%_35%,var(--color-surface-elevated)_0%,var(--color-surface)_65%,var(--color-border-strong)_100%)] shadow-[inset_0_1px_12px_rgba(255,255,255,0.9)] sm:top-[12px] sm:h-[40px] sm:w-[228px] lg:top-[14px] lg:h-[46px] lg:w-[272px]" />
          </motion.div>

          {/* Orbiting Category Silhouettes — mount only after hydration so viewport geometry never jumps */}
          <div className="relative h-full w-full">
            {hasHydrated &&
              looks.map((look, index) => (
                <OrbitModelNode
                  key={look.id}
                  look={look}
                  index={index}
                  total={total}
                  activeIndex={activeIndex}
                  isInitiallyActive={index === initialIndex}
                  ringStep={getRingStepDistance(index, initialIndex, total)}
                  prefersReducedMotion={prefersReducedMotion}
                  smoothRotationDeg={smoothRotation}
                  radiusX={radiusX}
                  radiusY={radiusY}
                  cardWidth={cardWidth}
                  cardHeight={cardHeight}
                  onSelect={() => rotateToIndex(index)}
                  onOpenCategory={() => router.push(look.href)}
                />
              ))}
          </div>

          {/* Drag Hint Label */}
          <motion.p
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={getEntranceTransition(
              prefersReducedMotion,
              entrance.hintDuration,
              entrance.captionDelay,
            )}
            className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase"
          >
            ← Drag to Rotate →
          </motion.p>
        </div>

        {/* Active Style Caption */}
        <motion.div
          aria-live="polite"
          aria-atomic="true"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={getEntranceTransition(
            prefersReducedMotion,
            entrance.captionDuration,
            entrance.captionDelay,
          )}
          className="mx-auto mt-8 flex max-w-2xl flex-col items-center text-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLook.id}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={getEntranceTransition(
                prefersReducedMotion,
                animationConfig.duration.base,
              )}
              className="flex flex-col items-center"
            >
              <span className="font-mono text-[10px] font-medium tracking-[0.22em] text-fg-muted uppercase tabular-nums">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
              <h2 className="mt-1.5 text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">
                {activeLook.categoryName}
              </h2>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-fg-muted">
                {activeLook.description}
              </p>
              <AppLink
                href={activeLook.href}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-fg/25 bg-transparent px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-fg uppercase transition-colors hover:border-fg hover:bg-fg hover:text-bg"
              >
                <span>Explore {activeLook.categoryName}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </AppLink>
            </motion.div>
          </AnimatePresence>

          {/* Editorial Numbered Index Rail — clean replacement for cluttered floating pills */}
          <nav
            aria-label="Jump to menswear category"
            className="mt-8 flex w-full flex-wrap items-center justify-center gap-x-1.5 gap-y-2 border-t border-fg/10 pt-5"
          >
            {looks.map((look, index) => {
              const isSelected = index === activeIndex;
              return (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => rotateToIndex(index)}
                  aria-current={isSelected ? "true" : undefined}
                  className={cn(
                    "relative inline-flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-1.5 font-sans text-[11px] font-medium tracking-[0.04em] uppercase transition-colors",
                    isSelected
                      ? "text-white"
                      : "text-fg-muted hover:text-fg",
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="mens-ring-active-index"
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : animationConfig.spring.pill
                      }
                      className="absolute inset-0 -z-10 rounded-full bg-fg"
                    />
                  )}
                  <span
                    className={cn(
                      "text-[10px] tabular-nums",
                      isSelected ? "text-white/80" : "opacity-60",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span>{look.categoryName}</span>
                </button>
              );
            })}
          </nav>
        </motion.div>
      </div>
    </section>
  );
}
