"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  type PanInfo,
} from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent as ReactMouseEvent,
} from "react";
import type { MainDepartment } from "@/data/departments/departments.data";
import { DEFAULT_DEPARTMENT_INDEX } from "@/data/departments/departments.data";
import type { DepartmentCarouselConfig } from "@/features/home/model/homepage.types";
import { animationConfig } from "@/shared/animations/animation.config";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { normalizeIndex } from "@/shared/lib/carousel";
import { AppImage, AppLink, IconButton, MediaFrame } from "@/shared/ui";

export interface DepartmentDepthCarouselProps {
  config: DepartmentCarouselConfig;
  departments: MainDepartment[];
}

interface TrackMetrics {
  slotGapX: number;
  exitDropY: number;
  sideRotateYDeg: number;
  exitTiltZDeg: number;
  sideScale: number;
  sideOpacity: number;
}

const VISIBLE_OFFSETS = [-1, 0, 1] as const;
const DEPARTMENT_CARD_SIZES =
  "(max-width: 640px) 240px, (max-width: 1024px) 276px, (max-width: 1280px) 300px, 320px";

interface CardVariantCustom {
  entryOffset: number;
  exitOffset: number;
  metrics: TrackMetrics;
  prefersReducedMotion: boolean;
}

/**
 * Computes mathematically non-overlapping slot spacing from actual measured
 * stage width so cards never collapse on SSR/hydration or overlap on desktop.
 */
function getTrackMetricsFromWidth(stageWidth: number): TrackMetrics {
  if (stageWidth >= 1400) {
    return {
      slotGapX: Math.min(480, Math.round(stageWidth * 0.3)),
      exitDropY: 140,
      sideRotateYDeg: 9,
      exitTiltZDeg: 4,
      sideScale: 0.96,
      sideOpacity: 1,
    };
  }
  if (stageWidth >= 1024) {
    return {
      slotGapX: Math.max(336, Math.round(stageWidth * 0.31)),
      exitDropY: 120,
      sideRotateYDeg: 8,
      exitTiltZDeg: 3.5,
      sideScale: 0.95,
      sideOpacity: 1,
    };
  }
  if (stageWidth >= 768) {
    return {
      slotGapX: Math.max(296, Math.round(stageWidth * 0.38)),
      exitDropY: 96,
      sideRotateYDeg: 7,
      exitTiltZDeg: 3,
      sideScale: 0.92,
      sideOpacity: 1,
    };
  }
  return {
    slotGapX: Math.max(185, Math.round(stageWidth * 0.52)),
    exitDropY: 64,
    sideRotateYDeg: 0,
    exitTiltZDeg: 2,
    sideScale: 0.88,
    sideOpacity: 0.4,
  };
}

/**
 * Pure transform/opacity pose (never puts zIndex inside Motion animate so
 * stacking order switches instantaneously and can never invert).
 */
function getSlotPose(
  offset: number,
  metrics: TrackMetrics,
  prefersReducedMotion: boolean,
) {
  const abs = Math.abs(offset);
  const isActive = offset === 0;
  const isOffStage = abs > 1;
  const direction = offset === 0 ? 0 : Math.sign(offset);

  return {
    x: offset * metrics.slotGapX,
    y: prefersReducedMotion ? 0 : isOffStage ? metrics.exitDropY : 0,
    scale: isActive
      ? 1
      : isOffStage
        ? metrics.sideScale * 0.92
        : metrics.sideScale,
    rotateY:
      prefersReducedMotion || isActive
        ? 0
        : -direction * metrics.sideRotateYDeg,
    rotate:
      prefersReducedMotion || !isOffStage
        ? 0
        : direction * metrics.exitTiltZDeg,
    opacity: isOffStage ? 0 : isActive ? 1 : metrics.sideOpacity,
  };
}

const cardVariants = {
  enter: ({
    entryOffset,
    metrics,
    prefersReducedMotion,
  }: CardVariantCustom) =>
    getSlotPose(entryOffset, metrics, prefersReducedMotion),
  exit: ({
    exitOffset,
    metrics,
    prefersReducedMotion,
  }: CardVariantCustom) =>
    getSlotPose(exitOffset, metrics, prefersReducedMotion),
};

/**
 * Homepage Monumental Depth Carousel showcasing the 3 core departments.
 * Preserves the exact circular conveyor animation (cards enter from the trailing
 * edge rising up and exit off the leading edge dropping down, never passing
 * behind the center card) while preventing overlap, z-index inversion, and
 * hydration spacing jumps via ResizeObserver + non-animated stacking order.
 */
export function DepartmentDepthCarousel({
  config,
  departments,
}: DepartmentDepthCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageRef = useRef<HTMLDivElement>(null);

  const total = departments.length;
  const initialIndex =
    total > DEFAULT_DEPARTMENT_INDEX ? DEFAULT_DEPARTMENT_INDEX : 0;

  // Unbounded step counter preserves circular conveyor direction across wraparound
  const [stepIndex, setStepIndex] = useState(initialIndex);
  const [slideDir, setSlideDir] = useState<1 | -1>(1);
  const [stageWidth, setStageWidth] = useState(1280);
  const suppressClickRef = useRef(false);
  const hasSteppedThisPanRef = useRef(false);
  const resetClickTimerRef = useRef<number | null>(null);

  // Measure actual stage width synchronously (safe fallback for non-ResizeObserver environments)
  useLayoutEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    const update = () => {
      const nextWidth = Math.round(el.getBoundingClientRect().width);
      if (nextWidth > 0) {
        setStageWidth((prev) => (prev === nextWidth ? prev : nextWidth));
      }
    };

    update();
    if (typeof ResizeObserver === "undefined") {
      window.addEventListener("resize", update);
      return () => window.removeEventListener("resize", update);
    }

    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const clearResetClickTimer = useCallback(() => {
    if (resetClickTimerRef.current !== null) {
      window.clearTimeout(resetClickTimerRef.current);
      resetClickTimerRef.current = null;
    }
  }, []);

  useEffect(() => clearResetClickTimer, [clearResetClickTimer]);

  // Bounded live drag follow offset — track container never drifts off-screen
  const rawDragX = useMotionValue(0);
  const dragFollowX = useSpring(
    rawDragX,
    prefersReducedMotion
      ? animationConfig.departmentCarousel.reducedSpring
      : animationConfig.departmentCarousel.orbitSpring,
  );

  const activeIndex = total > 0 ? normalizeIndex(stepIndex, total) : 0;
  const activeDepartment = departments[activeIndex] ?? departments[0];

  const step = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      rawDragX.set(0);
      setSlideDir(delta >= 0 ? 1 : -1);
      setStepIndex((prev) => prev + delta);
    },
    [rawDragX, total],
  );

  const resetDrag = useCallback(() => {
    rawDragX.set(0);
    hasSteppedThisPanRef.current = false;
  }, [rawDragX]);

  const handlePanStart = useCallback(() => {
    clearResetClickTimer();
    suppressClickRef.current = false;
    hasSteppedThisPanRef.current = false;
  }, [clearResetClickTimer]);

  const handlePan = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      if (total <= 1) return;

      const {
        clickSuppressDistancePx,
        dragFollowFactor,
        dragMaxFollowPx,
        dragThresholdPx,
      } = animationConfig.departmentCarousel;

      if (Math.abs(info.offset.x) > clickSuppressDistancePx) {
        suppressClickRef.current = true;
      }

      if (hasSteppedThisPanRef.current) return;

      const clamped = Math.max(
        -dragMaxFollowPx,
        Math.min(dragMaxFollowPx, info.offset.x * dragFollowFactor),
      );
      rawDragX.set(clamped);

      if (info.offset.x <= -dragThresholdPx) {
        hasSteppedThisPanRef.current = true;
        step(1);
      } else if (info.offset.x >= dragThresholdPx) {
        hasSteppedThisPanRef.current = true;
        step(-1);
      }
    },
    [rawDragX, step, total],
  );

  const handlePanEnd = useCallback(
    (_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const { dragVelocityThreshold } = animationConfig.departmentCarousel;

      if (!hasSteppedThisPanRef.current && total > 1) {
        if (info.velocity.x <= -dragVelocityThreshold) {
          suppressClickRef.current = true;
          step(1);
        } else if (info.velocity.x >= dragVelocityThreshold) {
          suppressClickRef.current = true;
          step(-1);
        }
      }

      resetDrag();
      clearResetClickTimer();
      if (suppressClickRef.current) {
        resetClickTimerRef.current = window.setTimeout(() => {
          resetClickTimerRef.current = null;
          suppressClickRef.current = false;
        }, 0);
      }
    },
    [clearResetClickTimer, resetDrag, step, total],
  );

  const handleClickCapture = useCallback(
    (event: ReactMouseEvent<HTMLDivElement>) => {
      if (!suppressClickRef.current) return;
      event.preventDefault();
      event.stopPropagation();
      suppressClickRef.current = false;
    },
    [],
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        step(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        step(-1);
      }
    },
    [step],
  );

  if (!activeDepartment) return null;

  const metrics = getTrackMetricsFromWidth(stageWidth);

  const slideTransition = prefersReducedMotion
    ? { duration: animationConfig.departmentCarousel.reducedDuration }
    : animationConfig.departmentCarousel.spring;

  const copyTransition = prefersReducedMotion
    ? { duration: animationConfig.departmentCarousel.reducedDuration }
    : {
        duration: animationConfig.departmentCarousel.detailsDuration,
        ease: animationConfig.ease.editorial,
      };

  const watermarkTransition = prefersReducedMotion
    ? { duration: animationConfig.departmentCarousel.reducedDuration }
    : {
        duration: animationConfig.departmentCarousel.watermarkDuration,
        ease: animationConfig.ease.editorial,
      };

  // Virtual cards enter from the trailing edge and exit off the leading edge
  const entryOffset = slideDir > 0 ? 2 : -2;
  const exitOffset = slideDir > 0 ? -2 : 2;

  return (
    <section
      id={config.id}
      aria-label={config.title}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      className="relative flex w-full scroll-mt-20 flex-col justify-center overflow-x-clip bg-bg px-4 pt-20 pb-8 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent sm:px-8 sm:pt-24 sm:pb-10 lg:px-12 lg:pt-28 lg:pb-12 xl:px-16"
    >
      {/* Centered editorial header */}
      <div className="relative z-20 mx-auto max-w-2xl text-center">
        <p className="font-mono text-[10px] font-medium tracking-[0.22em] text-fg-muted uppercase sm:text-[11px]">
          {config.eyebrow}
        </p>
        <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-fg sm:text-4xl lg:text-[2.75rem]">
          {config.title}
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-fg-muted sm:text-[15px]">
          {config.subtitle}
        </p>
      </div>

      {/* Horizontal depth conveyor stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Core departments"
        className="relative mx-auto mt-6 flex w-full max-w-[1600px] shrink-0 items-center justify-center pt-10 sm:mt-8 sm:pt-14 lg:pt-16"
      >
        {/* Editorial watermark anchored in the upper band */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center overflow-hidden select-none"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={activeDepartment.id}
              initial={{ opacity: 0, y: prefersReducedMotion ? 0 : 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: prefersReducedMotion ? 0 : -12 }}
              transition={watermarkTransition}
              className="font-serif text-[clamp(3.75rem,10vw,8.75rem)] leading-[0.86] tracking-[0.12em] whitespace-nowrap text-fg/[0.08]"
            >
              {activeDepartment.watermark}
            </motion.span>
          </AnimatePresence>
        </div>

        {/* Left edge arrow */}
        {total > 1 && (
          <IconButton
            aria-label="Previous department"
            onClick={() => step(-1)}
            className="absolute left-0 z-30 h-10 w-10 border border-border bg-bg/85 text-fg backdrop-blur-sm hover:border-border-strong hover:bg-surface sm:left-2 lg:left-4 lg:h-11 lg:w-11"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        )}

        {/* Stationary gesture track */}
        <motion.div
          ref={stageRef}
          onPanStart={handlePanStart}
          onPan={handlePan}
          onPanEnd={handlePanEnd}
          onPointerCancel={resetDrag}
          onClickCapture={handleClickCapture}
          onDragStartCapture={(event) => event.preventDefault()}
          className="relative flex h-[470px] w-full touch-pan-y cursor-grab items-center justify-center overflow-hidden select-none active:cursor-grabbing sm:h-[515px] lg:h-[545px]"
        >
          <motion.div
            className="relative flex h-full w-full items-center justify-center"
            style={{ x: dragFollowX, perspective: 1400 }}
          >
            <AnimatePresence
              initial={false}
              custom={{ entryOffset, exitOffset, metrics, prefersReducedMotion }}
            >
              {VISIBLE_OFFSETS.map((offset) => {
                const virtualIndex = stepIndex + offset;
                const deptIndex = normalizeIndex(virtualIndex, total);
                const department = departments[deptIndex];
                if (!department) return null;

                const isActive = offset === 0;
                const targetPose = getSlotPose(
                  offset,
                  metrics,
                  prefersReducedMotion,
                );
                // Deterministic non-animated stacking order (no preserve-3d Z-fighting)
                const staticZIndex = isActive ? 20 : 10;

                return (
                  <motion.article
                    key={virtualIndex}
                    aria-hidden={!isActive}
                    variants={cardVariants}
                    custom={{
                      entryOffset,
                      exitOffset,
                      metrics,
                      prefersReducedMotion,
                    }}
                    initial="enter"
                    animate={targetPose}
                    exit="exit"
                    transition={slideTransition}
                    style={{ zIndex: staticZIndex }}
                    className="absolute w-[240px] origin-center sm:w-[276px] lg:w-[300px] xl:w-[320px]"
                  >
                    {isActive ? (
                      <div className="overflow-hidden rounded-2xl border border-border-strong bg-surface-elevated p-2 shadow-2xl shadow-fg/12 transition-colors">
                        <AppLink
                          href={department.href}
                          draggable={false}
                          className="group block rounded-xl select-none"
                        >
                          <MediaFrame
                            ratio="3/4"
                            className="rounded-xl bg-surface"
                          >
                            <AppImage
                              src={department.imageSrc}
                              alt={department.imageAlt}
                              fill
                              sizes={DEPARTMENT_CARD_SIZES}
                              className="object-cover object-top motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out motion-safe:group-hover:scale-[1.03]"
                            />
                          </MediaFrame>
                        </AppLink>

                        <motion.div
                          key={`${department.id}-meta`}
                          initial={{
                            opacity: 0,
                            y: prefersReducedMotion ? 0 : 8,
                          }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={copyTransition}
                          className="px-3 pt-4 pb-3 text-center"
                        >
                          <h3 className="font-serif text-xl font-medium tracking-tight text-fg sm:text-2xl">
                            {department.name}
                          </h3>
                          <p className="mt-1.5 font-mono text-[9px] tracking-[0.16em] text-fg-muted uppercase">
                            {department.subCategoriesLabel}
                          </p>
                          <AppLink
                            href={department.href}
                            draggable={false}
                            className="group/cta mt-3.5 inline-flex items-center gap-1.5 rounded-pill text-xs font-medium tracking-wide text-fg transition-colors select-none hover:text-fg-muted"
                          >
                            <span>
                              {department.available
                                ? "Explore Department"
                                : "Preview Department"}
                            </span>
                            <ArrowRight
                              className="h-3.5 w-3.5 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover/cta:translate-x-0.5"
                              aria-hidden="true"
                            />
                          </AppLink>
                        </motion.div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => step(offset)}
                        aria-label={`View ${department.name}`}
                        className="group block w-full cursor-pointer overflow-hidden rounded-2xl border border-border bg-surface-elevated p-2 text-center shadow-lg shadow-fg/5 transition-colors hover:border-border-strong"
                      >
                        <MediaFrame
                          ratio="3/4"
                          className="rounded-xl bg-surface"
                        >
                          <AppImage
                            src={department.imageSrc}
                            alt={department.imageAlt}
                            fill
                            sizes={DEPARTMENT_CARD_SIZES}
                            className="object-cover object-top"
                          />
                        </MediaFrame>
                        <p className="py-3 font-serif text-lg font-medium tracking-tight text-fg sm:text-xl">
                          {department.name}
                        </p>
                      </button>
                    )}
                  </motion.article>
                );
              })}
            </AnimatePresence>
          </motion.div>
        </motion.div>

        {/* Right edge arrow */}
        {total > 1 && (
          <IconButton
            aria-label="Next department"
            onClick={() => step(1)}
            className="absolute right-0 z-30 h-10 w-10 border border-border bg-bg/85 text-fg backdrop-blur-sm hover:border-border-strong hover:bg-surface sm:right-2 lg:right-4 lg:h-11 lg:w-11"
          >
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        )}
      </div>
    </section>
  );
}
