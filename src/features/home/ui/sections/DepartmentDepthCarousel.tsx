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
import { getShortestCyclicDelta, normalizeIndex } from "@/shared/lib/carousel";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, IconButton, MediaFrame } from "@/shared/ui";

export interface DepartmentDepthCarouselProps {
  config: DepartmentCarouselConfig;
  departments: MainDepartment[];
}

interface TrackMetrics {
  cardWidth: number;
  slotGapX: number;
  exitDropY: number;
  sideRotateYDeg: number;
  exitTiltZDeg: number;
  sideScale: number;
  sideOpacity: number;
}

const DEPARTMENT_CARD_SIZES =
  "(max-width: 640px) 240px, (max-width: 1024px) 276px, (max-width: 1280px) 300px, 320px";

/** Duration (ms) for the simultaneous exit ghost drop-out arc. */
const EXIT_GHOST_DURATION_MS = 460;
/** Short navigation lock (ms) preventing conflicting rapid-click transitions. */
const TRANSITION_LOCK_MS = 420;
const REDUCED_TRANSITION_LOCK_MS = 120;

interface ExitGhost {
  key: number;
  department: MainDepartment;
  fromOffset: -1 | 1;
}

/**
 * Mirrors Tailwind card widths (`w-[240px] sm:w-[276px] lg:w-[300px] xl:w-[320px]`)
 * from the measured stage width so spacing enforces guaranteed clearance.
 */
function getCardWidthFromStageWidth(stageWidth: number): number {
  if (stageWidth >= 1184) return 320;
  if (stageWidth >= 928) return 300;
  if (stageWidth >= 608) return 276;
  return 240;
}

/**
 * Computes mathematically non-overlapping slot spacing from actual measured
 * stage width so cards and shadows never touch or overlap across 768px–1920px+
 * (while preserving the intentional controlled peek on narrow mobile).
 */
function getTrackMetricsFromWidth(stageWidth: number): TrackMetrics {
  const safeWidth = Math.max(280, Math.round(stageWidth));
  const cardWidth = getCardWidthFromStageWidth(safeWidth);

  if (safeWidth >= 1400) {
    return {
      cardWidth,
      slotGapX: Math.min(480, Math.max(cardWidth + 80, Math.round(safeWidth * 0.3))),
      exitDropY: 140,
      sideRotateYDeg: 9,
      exitTiltZDeg: 4,
      sideScale: 0.96,
      sideOpacity: 1,
    };
  }
  if (safeWidth >= 928) {
    return {
      cardWidth,
      slotGapX: Math.max(cardWidth + 48, Math.round(safeWidth * 0.31)),
      exitDropY: 120,
      sideRotateYDeg: 8,
      exitTiltZDeg: 3.5,
      sideScale: 0.95,
      sideOpacity: 1,
    };
  }
  if (safeWidth >= 608) {
    return {
      cardWidth,
      slotGapX: Math.max(cardWidth + 40, Math.round(safeWidth * 0.38)),
      exitDropY: 96,
      sideRotateYDeg: 7,
      exitTiltZDeg: 3,
      sideScale: 0.92,
      sideOpacity: 1,
    };
  }
  return {
    cardWidth,
    slotGapX: Math.max(185, Math.round(safeWidth * 0.52)),
    exitDropY: 64,
    sideRotateYDeg: 0,
    exitTiltZDeg: 2,
    sideScale: 0.88,
    sideOpacity: 0.4,
  };
}

/**
 * Pure transform/opacity pose for a visible slot (`-1`, `0`, `+1`).
 * Never puts zIndex inside Motion animate so stacking order switches
 * instantaneously and can never invert.
 */
function getSlotPose(
  offset: number,
  metrics: TrackMetrics,
  prefersReducedMotion: boolean,
) {
  const isActive = offset === 0;
  const isAdjacent = Math.abs(offset) === 1;
  const direction = isActive ? 0 : Math.sign(offset);

  return {
    x: isActive ? 0 : Math.max(-1, Math.min(1, direction)) * metrics.slotGapX,
    y: 0,
    scale: isActive
      ? 1
      : isAdjacent
        ? metrics.sideScale
        : metrics.sideScale * 0.92,
    rotate: 0,
    rotateY:
      prefersReducedMotion || isActive
        ? 0
        : -direction * metrics.sideRotateYDeg,
    opacity: isActive ? 1 : isAdjacent ? metrics.sideOpacity : 0,
  };
}

/**
 * Simultaneous entry pose for the wrapping card: starts off-stage on the NEW
 * trailing edge lowered and tilted, then springs smoothly UP into its slot at
 * the exact same instant the exit ghost drops off the opposite edge.
 */
function getEntryStartPose(
  offset: number,
  metrics: TrackMetrics,
  prefersReducedMotion: boolean,
) {
  const dir = Math.sign(offset) || 1;
  return {
    x: dir * metrics.slotGapX * 1.45,
    y: prefersReducedMotion ? 0 : metrics.exitDropY,
    scale: metrics.sideScale * 0.92,
    rotate: prefersReducedMotion ? 0 : dir * metrics.exitTiltZDeg,
    rotateY: prefersReducedMotion ? 0 : -dir * metrics.sideRotateYDeg,
    opacity: 0,
  };
}

/**
 * Homepage Monumental Depth Carousel showcasing the 3 core departments.
 * Preserves the exact circular conveyor animation (cards exit by dropping down
 * off the leading edge and enter by rising up onto the trailing edge, never
 * passing behind the center card) while eliminating AnimatePresence cloning,
 * `<button>` <-> `<div>` remounting, rapid-click races, and tight-viewport overlap.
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

  // Atomic state keeps prevOffset/offset synchronized across concurrent renders & HMR.
  // wrapGen increments once per department only when it wraps off-stage, so gliding
  // side <-> center cards never remount while entering cards start fresh at t=0.
  const [navState, setNavState] = useState<{
    activeIndex: number;
    prevActiveIndex: number;
    transitionId: number;
    wrapGen: number[];
  }>(() => ({
    activeIndex: initialIndex,
    prevActiveIndex: initialIndex,
    transitionId: 0,
    wrapGen: Array.from({ length: total }, () => 0),
  }));
  const [exitGhost, setExitGhost] = useState<ExitGhost | null>(null);
  const [stageWidth, setStageWidth] = useState(1280);

  const suppressClickRef = useRef(false);
  const hasSteppedThisPanRef = useRef(false);
  const isLockedRef = useRef(false);
  const unlockTimerRef = useRef<number | null>(null);
  const ghostTimerRef = useRef<number | null>(null);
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

  const clearUnlockTimer = useCallback(() => {
    if (unlockTimerRef.current !== null) {
      window.clearTimeout(unlockTimerRef.current);
      unlockTimerRef.current = null;
    }
    isLockedRef.current = false;
  }, []);

  const clearGhostTimer = useCallback(() => {
    if (ghostTimerRef.current !== null) {
      window.clearTimeout(ghostTimerRef.current);
      ghostTimerRef.current = null;
    }
  }, []);

  const clearResetClickTimer = useCallback(() => {
    if (resetClickTimerRef.current !== null) {
      window.clearTimeout(resetClickTimerRef.current);
      resetClickTimerRef.current = null;
    }
  }, []);

  // Ensure timers never leak and lock always releases on tab visibility restore
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        clearUnlockTimer();
        clearGhostTimer();
        setExitGhost(null);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      clearUnlockTimer();
      clearGhostTimer();
      clearResetClickTimer();
    };
  }, [clearGhostTimer, clearResetClickTimer, clearUnlockTimer]);

  // Bounded live drag follow offset — track container never drifts off-screen
  const rawDragX = useMotionValue(0);
  const dragFollowX = useSpring(
    rawDragX,
    prefersReducedMotion
      ? animationConfig.departmentCarousel.reducedSpring
      : animationConfig.departmentCarousel.orbitSpring,
  );

  const safeActiveIndex =
    total > 0 ? normalizeIndex(navState.activeIndex, total) : 0;
  const safePrevActiveIndex =
    total > 0 ? normalizeIndex(navState.prevActiveIndex, total) : 0;
  const activeDepartment = departments[safeActiveIndex] ?? departments[0];

  const step = useCallback(
    (delta: number) => {
      if (total <= 1 || delta === 0 || isLockedRef.current) return;

      isLockedRef.current = true;
      rawDragX.set(0);

      const nextIndex = normalizeIndex(safeActiveIndex + delta, total);
      const nextTransitionId = navState.transitionId + 1;

      let wrappingIdx = -1;
      // Identify the single wrapping card so its exit ghost drops off at t=0
      // while the real card simultaneously rises in on the opposite edge.
      if (total > 1) {
        wrappingIdx = departments.findIndex((_, idx) => {
          const prevOff = getShortestCyclicDelta(safeActiveIndex, idx, total);
          const nextOff = getShortestCyclicDelta(nextIndex, idx, total);
          return Math.abs(nextOff - prevOff) > 1;
        });
        const wrappingDept = departments[wrappingIdx];
        if (!prefersReducedMotion && wrappingDept) {
          const prevOff = getShortestCyclicDelta(
            safeActiveIndex,
            wrappingIdx,
            total,
          );
          setExitGhost({
            key: nextTransitionId,
            department: wrappingDept,
            fromOffset: prevOff < 0 ? -1 : 1,
          });
          clearGhostTimer();
          ghostTimerRef.current = window.setTimeout(() => {
            ghostTimerRef.current = null;
            setExitGhost(null);
          }, EXIT_GHOST_DURATION_MS + 40);
        }
      }

      setNavState((prev) => {
        const nextWrapGen = [...prev.wrapGen];
        if (wrappingIdx >= 0) {
          nextWrapGen[wrappingIdx] = (nextWrapGen[wrappingIdx] ?? 0) + 1;
        }
        return {
          prevActiveIndex: safeActiveIndex,
          activeIndex: nextIndex,
          transitionId: nextTransitionId,
          wrapGen: nextWrapGen,
        };
      });

      if (unlockTimerRef.current !== null) {
        window.clearTimeout(unlockTimerRef.current);
      }
      unlockTimerRef.current = window.setTimeout(
        () => {
          unlockTimerRef.current = null;
          isLockedRef.current = false;
        },
        prefersReducedMotion ? REDUCED_TRANSITION_LOCK_MS : TRANSITION_LOCK_MS,
      );
    },
    [
      clearGhostTimer,
      departments,
      navState.transitionId,
      prefersReducedMotion,
      rawDragX,
      safeActiveIndex,
      total,
    ],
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

      if (hasSteppedThisPanRef.current || isLockedRef.current) return;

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

      if (!hasSteppedThisPanRef.current && total > 1 && !isLockedRef.current) {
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

  const exitGhostTransition = {
    duration: EXIT_GHOST_DURATION_MS / 1000,
    ease: animationConfig.ease.editorial,
  };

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

        {/* Stationary gesture track with strictly N stable department cards */}
        <motion.div
          ref={stageRef}
          onPanStart={handlePanStart}
          onPan={handlePan}
          onPanEnd={handlePanEnd}
          onPointerCancel={resetDrag}
          onClickCapture={handleClickCapture}
          onDragStartCapture={(event) => event.preventDefault()}
          className="relative flex min-h-[500px] w-full touch-pan-y cursor-grab items-center justify-center overflow-x-clip py-6 select-none active:cursor-grabbing sm:min-h-[550px] lg:min-h-[590px]"
        >
          <motion.div
            className="relative flex h-full w-full items-center justify-center"
            style={{ x: dragFollowX, perspective: 1400 }}
          >
            {/* Simultaneous exit ghost drops off the leading edge at t=0 */}
            {exitGhost && (
              <motion.div
                key={`ghost-${exitGhost.key}`}
                aria-hidden="true"
                initial={{
                  x: exitGhost.fromOffset * metrics.slotGapX,
                  y: 0,
                  scale: metrics.sideScale,
                  rotate: 0,
                  rotateY: -exitGhost.fromOffset * metrics.sideRotateYDeg,
                  opacity: metrics.sideOpacity,
                }}
                animate={{
                  x: exitGhost.fromOffset * metrics.slotGapX * 1.45,
                  y: metrics.exitDropY,
                  scale: metrics.sideScale * 0.92,
                  rotate: exitGhost.fromOffset * metrics.exitTiltZDeg,
                  rotateY: -exitGhost.fromOffset * metrics.sideRotateYDeg,
                  opacity: 0,
                }}
                transition={exitGhostTransition}
                style={{ zIndex: 5 }}
                className="pointer-events-none absolute w-[240px] origin-center sm:w-[276px] lg:w-[300px] xl:w-[320px]"
              >
                <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated p-2 shadow-lg shadow-fg/5">
                  <MediaFrame ratio="3/4" className="rounded-xl bg-surface">
                    <AppImage
                      src={exitGhost.department.imageSrc}
                      alt=""
                      fill
                      sizes={DEPARTMENT_CARD_SIZES}
                      className="object-cover object-top"
                    />
                  </MediaFrame>
                  <p className="py-3 text-center font-serif text-lg font-medium tracking-tight text-fg sm:text-xl">
                    {exitGhost.department.name}
                  </p>
                </div>
              </motion.div>
            )}

            {departments.map((department, index) => {
              const offset =
                total <= 1
                  ? 0
                  : getShortestCyclicDelta(safeActiveIndex, index, total);
              const prevOffset =
                total <= 1
                  ? 0
                  : getShortestCyclicDelta(safePrevActiveIndex, index, total);
              const isActive = offset === 0;
              const isEntering = Math.abs(offset - prevOffset) > 1;
              const targetPose = getSlotPose(
                offset,
                metrics,
                prefersReducedMotion,
              );
              const entryInitial = isEntering
                ? getEntryStartPose(offset, metrics, prefersReducedMotion)
                : false;
              // Deterministic non-animated stacking order (no preserve-3d Z-fighting)
              const staticZIndex = isActive ? 20 : 10;

              return (
                <motion.article
                  key={`${department.id}-${navState.wrapGen[index] ?? 0}`}
                  aria-hidden={!isActive}
                  initial={entryInitial}
                  animate={targetPose}
                  transition={slideTransition}
                  style={{ zIndex: staticZIndex }}
                  className="absolute w-[240px] origin-center sm:w-[276px] lg:w-[300px] xl:w-[320px]"
                >
                  {/* Unified card DOM — AppImage never unmounts or remounts on slide */}
                  <div
                    className={cn(
                      "relative overflow-hidden rounded-2xl border bg-surface-elevated p-2 transition-colors duration-300",
                      isActive
                        ? "border-border-strong shadow-2xl shadow-fg/12"
                        : "border-border shadow-lg shadow-fg/5 hover:border-border-strong",
                    )}
                  >
                    <AppLink
                      href={department.href}
                      draggable={false}
                      tabIndex={isActive ? 0 : -1}
                      aria-hidden={!isActive}
                      className={cn(
                        "group block rounded-xl select-none",
                        !isActive && "pointer-events-none",
                      )}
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

                    <div
                      className={cn(
                        "px-3 text-center transition-[padding] duration-300",
                        isActive ? "pt-4 pb-3" : "py-3",
                      )}
                    >
                      <h3
                        className={cn(
                          "font-serif font-medium tracking-tight text-fg",
                          isActive
                            ? "text-xl sm:text-2xl"
                            : "text-lg sm:text-xl",
                        )}
                      >
                        {department.name}
                      </h3>

                      <motion.div
                        initial={false}
                        animate={{
                          opacity: isActive ? 1 : 0,
                          y: prefersReducedMotion ? 0 : isActive ? 0 : 6,
                        }}
                        transition={copyTransition}
                        aria-hidden={!isActive}
                        className={cn(
                          isActive
                            ? "block"
                            : "pointer-events-none h-0 overflow-hidden",
                        )}
                      >
                        <p className="mt-1.5 font-mono text-[9px] tracking-[0.16em] text-fg-muted uppercase">
                          {department.subCategoriesLabel}
                        </p>
                        <AppLink
                          href={department.href}
                          draggable={false}
                          tabIndex={isActive ? 0 : -1}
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

                    {/* Side-card click overlay — never swaps or remounts the image */}
                    {!isActive && (
                      <button
                        type="button"
                        tabIndex={-1}
                        onClick={() => step(offset)}
                        aria-label={`View ${department.name}`}
                        className="absolute inset-0 z-10 cursor-pointer rounded-2xl bg-transparent"
                      />
                    )}
                  </div>
                </motion.article>
              );
            })}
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
