"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Pause,
  Play,
} from "lucide-react";
import {
  DEFAULT_MENS_RING_INDEX,
  type MensWearCategoryLook,
} from "@/data/mens-wear/mens-wear.data";
import { animationConfig } from "@/shared/animations";
import { ROUTES } from "@/shared/config/routes";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppLink, BackButton } from "@/shared/ui";
import {
  DRAG_SENSITIVITY_PX,
  DRAG_THRESHOLD_PX,
  TRACK_GEOMETRY,
  formatSlideIndex,
  getEntranceTransition,
  getRingStepDistance,
  getSignedTrackOffset,
  normalizeIndex,
} from "../model/orbit";
import { ActiveLookCallouts } from "./ActiveLookCallouts";
import { OrbitModelNode } from "./OrbitModelNode";

export interface MensWearRingExperienceProps {
  looks: MensWearCategoryLook[];
  /** Disable window-level arrow/space shortcuts when multiple showcases share a page. */
  enableGlobalKeyboard?: boolean;
}

interface DragSession {
  pointerId: number;
  startX: number;
  startPos: number;
  hasDragged: boolean;
}

/**
 * 5-up horizontal depth carousel showcasing Men's Wear looks.
 * Always displays 5 crisp, 100% solid opaque full-body studio models grouped
 * tightly across the stage with subtle side blur, drag/keyboard navigation,
 * gentle auto-advance, and a segmented hairline timeline bar.
 */
export function MensWearRingExperience({
  looks,
  enableGlobalKeyboard = true,
}: MensWearRingExperienceProps) {
  const router = useRouter();
  const hasHydrated = useHasHydrated();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isTablet = useMediaQuery("(min-width: 768px)");
  const {
    entrance,
    spring,
    reducedSpring,
    autoRotateIntervalMs,
    progressResetDuration,
  } = animationConfig.mensWearRing;

  const total = looks.length;
  const safeTotal = Math.max(total, 1);
  const initialIndex = Math.min(DEFAULT_MENS_RING_INDEX, safeTotal - 1);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isDragging, setIsDragging] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isDocumentVisible, setIsDocumentVisible] = useState(true);

  const positionTarget = useMotionValue(initialIndex);
  const smoothPosition = useSpring(
    positionTarget,
    prefersReducedMotion ? reducedSpring : spring,
  );

  const dragStartRef = useRef<DragSession | null>(null);
  const didDragRef = useRef(false);

  const activeLook = looks[activeIndex] ?? looks[0];

  const slideToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const normalized = normalizeIndex(targetIdx, total);
      const currentPos = positionTarget.get();
      const delta = getSignedTrackOffset(normalized, currentPos, total);
      positionTarget.set(currentPos + delta);
      setActiveIndex(normalized);
    },
    [positionTarget, total],
  );

  const handlePrev = useCallback(() => {
    const currentPos = positionTarget.get();
    const nextPos = Math.round(currentPos) - 1;
    positionTarget.set(nextPos);
    setActiveIndex(normalizeIndex(nextPos, total));
  }, [positionTarget, total]);

  const handleNext = useCallback(() => {
    const currentPos = positionTarget.get();
    const nextPos = Math.round(currentPos) + 1;
    positionTarget.set(nextPos);
    setActiveIndex(normalizeIndex(nextPos, total));
  }, [positionTarget, total]);

  // Pause auto-slide when the browser tab is hidden
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsDocumentVisible(!document.hidden);
    };
    handleVisibilityChange();
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Gentle auto-slide (pauses on drag, hover, hidden tab, reduced motion, or manual pause)
  const isAutoPlaying =
    hasHydrated &&
    !prefersReducedMotion &&
    isPlaying &&
    isDocumentVisible &&
    !isDragging &&
    !isHovered &&
    total > 1;

  useEffect(() => {
    if (!isAutoPlaying) return;

    const timer = window.setInterval(() => {
      const nextPos = Math.round(positionTarget.get()) + 1;
      positionTarget.set(nextPos);
      setActiveIndex(normalizeIndex(nextPos, total));
    }, autoRotateIntervalMs);

    return () => window.clearInterval(timer);
  }, [autoRotateIntervalMs, isAutoPlaying, positionTarget, total]);

  // Keyboard navigation
  useEffect(() => {
    if (!enableGlobalKeyboard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable ||
          target.closest("[role='tablist']"))
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === " " && !prefersReducedMotion) {
        if (target?.tagName !== "BUTTON" && target?.tagName !== "A") {
          e.preventDefault();
          setIsPlaying((prev) => !prev);
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableGlobalKeyboard, handleNext, handlePrev, prefersReducedMotion]);

  // Pointer Drag to Slide
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) return;
    if ((e.target as HTMLElement).closest("a")) return;
    didDragRef.current = false;
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startPos: positionTarget.get(),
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

    const pxPerCard = isDesktop
      ? DRAG_SENSITIVITY_PX.desktop
      : DRAG_SENSITIVITY_PX.compact;
    const nextPos = drag.startPos - dx / pxPerCard;
    positionTarget.set(nextPos);

    const snappedIdx = normalizeIndex(Math.round(nextPos), total);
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
      const snappedPos = Math.round(positionTarget.get());
      positionTarget.set(snappedPos);
      setActiveIndex(normalizeIndex(snappedPos, total));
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

  const { spacing, cardWidth, cardHeight } = isDesktop
    ? TRACK_GEOMETRY.desktop
    : isTablet
      ? TRACK_GEOMETRY.tablet
      : TRACK_GEOMETRY.mobile;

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
          className="flex flex-col gap-4 pb-6 lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="max-w-2xl">
            <BackButton
              label="MEN'S WEAR // COLLECTIONS"
              hoverLabel="Back to previous"
              fallbackHref={ROUTES.home}
            />
            <h1 className="mt-2 text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-fg">
              MEN&apos;S WARDROBE.
            </h1>
          </div>

          <p className="max-w-sm text-sm leading-relaxed text-fg-muted lg:text-right">
            Browse every silhouette across our menswear line — select the
            centered look to explore.
          </p>
        </motion.div>

        {/* Enclosed Studio Stage */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={getEntranceTransition(
            prefersReducedMotion,
            entrance.stageDuration,
            entrance.stageDelay,
          )}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
          className="relative isolate z-0 overflow-hidden rounded-[24px] border border-fg/8 bg-[linear-gradient(180deg,#E8E8E6_0%,#EFEFED_58%,#F5F5F3_82%,#EBEBE9_100%)] shadow-[0_24px_60px_rgba(22,21,19,0.06)] sm:rounded-[32px]"
        >
          {/* Studio Softbox Overhead Light */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_56%_at_50%_40%,rgba(255,255,255,0.68)_0%,rgba(255,255,255,0)_74%)]"
          />

          {/* Interactive 5-Up Linear Depth Track */}
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClickCapture={handleClickCapture}
            className={cn(
              "relative h-[400px] w-full select-none overflow-hidden touch-pan-y md:h-[490px] lg:h-[590px]",
              isDragging ? "cursor-grabbing" : "cursor-grab",
            )}
          >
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
                  smoothPosition={smoothPosition}
                  spacing={spacing}
                  cardWidth={cardWidth}
                  cardHeight={cardHeight}
                  onSelect={() => slideToIndex(index)}
                  onOpenCategory={() => router.push(look.href)}
                />
              ))}

            {hasHydrated && (
              <ActiveLookCallouts
                look={activeLook}
                isDragging={isDragging}
                prefersReducedMotion={prefersReducedMotion}
              />
            )}
          </div>

          {/* Bottom Hairline Segmented Timeline Bar */}
          <div className="relative z-[120] flex items-center justify-between gap-3 px-4 pb-4 pt-1 sm:gap-5 sm:px-7 sm:pb-6 lg:px-9">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous style"
              className="inline-flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center rounded-full text-fg/65 transition-colors hover:bg-fg/6 hover:text-fg focus-visible:outline-2 focus-visible:outline-fg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
            </button>

            <div
              role="group"
              aria-label="Men's wear style index"
              className="flex min-w-0 flex-1 items-start gap-1.5 sm:gap-2.5"
            >
              {looks.map((look, index) => {
                const isActive = index === activeIndex;
                return (
                  <button
                    key={look.id}
                    type="button"
                    aria-current={isActive ? "true" : undefined}
                    aria-label={`${formatSlideIndex(index)} ${look.categoryName}`}
                    onClick={() => slideToIndex(index)}
                    className={cn(
                      "group flex min-w-0 cursor-pointer flex-col items-start gap-1.5 text-left transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
                      isActive
                        ? "flex-[2.8] sm:flex-[2.4]"
                        : "flex-1 hover:opacity-80",
                    )}
                  >
                    <span className="relative block h-[1.5px] w-full overflow-hidden rounded-full bg-fg/18">
                      {isActive && (
                        <motion.span
                          key={
                            isAutoPlaying
                              ? `playing-${activeIndex}`
                              : `paused-${activeIndex}`
                          }
                          initial={{
                            scaleX: isAutoPlaying ? 0 : 1,
                          }}
                          animate={{ scaleX: 1 }}
                          transition={
                            isAutoPlaying
                              ? {
                                  duration: autoRotateIntervalMs / 1000,
                                  ease: "linear",
                                }
                              : { duration: progressResetDuration }
                          }
                          className="absolute inset-0 origin-left bg-fg"
                        />
                      )}
                    </span>

                    <span className="flex w-full min-w-0 items-center gap-1.5 font-mono text-[9.5px] tracking-[0.08em] uppercase sm:text-[10px]">
                      <span
                        className={cn(
                          "shrink-0 transition-colors",
                          isActive
                            ? "font-semibold text-fg"
                            : "text-fg/40 group-hover:text-fg/70",
                        )}
                      >
                        {formatSlideIndex(index)}
                      </span>
                      {isActive && (
                        <span className="truncate font-sans text-[10px] font-medium tracking-[0.06em] text-fg/80 sm:text-[10.5px]">
                          {look.categoryName}
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex shrink-0 items-center gap-1">
              {!prefersReducedMotion && (
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
                  className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-fg/65 transition-colors hover:bg-fg/6 hover:text-fg focus-visible:outline-2 focus-visible:outline-fg"
                >
                  {isPlaying ? (
                    <Pause className="h-3 w-3 fill-current" />
                  ) : (
                    <Play className="h-3 w-3 fill-current" />
                  )}
                </button>
              )}
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next style"
                className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-full text-fg/65 transition-colors hover:bg-fg/6 hover:text-fg focus-visible:outline-2 focus-visible:outline-fg"
              >
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Minimal Centered Active Caption & CTA */}
        <motion.div
          aria-live="polite"
          aria-atomic="true"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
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
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
              }
              transition={getEntranceTransition(
                prefersReducedMotion,
                animationConfig.duration.base,
              )}
              className="flex flex-col items-center"
            >
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">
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
        </motion.div>
      </div>
    </section>
  );
}
