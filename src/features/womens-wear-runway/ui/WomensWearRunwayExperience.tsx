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
  DEFAULT_WOMENS_RUNWAY_INDEX,
  type WomensWearCategoryLook,
} from "@/data/womens-wear/womens-wear.data";
import { animationConfig } from "@/shared/animations";
import { ROUTES } from "@/shared/config/routes";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { getShortestCyclicDelta } from "@/shared/lib/carousel";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, BackButton } from "@/shared/ui";
import {
  DIAL_GEOMETRY,
  DRAG_THRESHOLD_PX,
  RUNWAY_DRAG_PX_PER_STEP,
  RUNWAY_GEOMETRY,
  getCyclicDepth,
  getEntranceTransition,
  normalizeIndex,
} from "../model/runway";
import { RunwayModelNode } from "./RunwayModelNode";
import { RunwayVerticalDial } from "./RunwayVerticalDial";

export interface WomensWearRunwayExperienceProps {
  looks: WomensWearCategoryLook[];
  /** Disable window-level arrow shortcuts when multiple showcases share a page. */
  enableGlobalKeyboard?: boolean;
}

interface DragSession {
  pointerId: number;
  startX: number;
  startProgress: number;
  hasDragged: boolean;
}

/**
 * Straight left-to-right perspective runway walk for Women's Wear.
 * Looks enter softly from the far back-left and walk forward toward the front-right hero spot.
 */
export function WomensWearRunwayExperience({
  looks,
  enableGlobalKeyboard = true,
}: WomensWearRunwayExperienceProps) {
  const router = useRouter();
  const hasHydrated = useHasHydrated();
  const prefersReducedMotion = useReducedMotion();
  const isWideDesktop = useMediaQuery("(min-width: 1280px)");
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isTablet = useMediaQuery("(min-width: 768px)");
  const { entrance } = animationConfig.womensWearRunway;

  const total = looks.length;
  const safeTotal = Math.max(total, 1);
  const initialIndex = Math.min(DEFAULT_WOMENS_RUNWAY_INDEX, safeTotal - 1);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isDragging, setIsDragging] = useState(false);

  const progressTarget = useMotionValue(initialIndex);
  const smoothProgress = useSpring(
    progressTarget,
    prefersReducedMotion
      ? animationConfig.womensWearRunway.reducedSpring
      : animationConfig.womensWearRunway.spring,
  );

  const dragStartRef = useRef<DragSession | null>(null);
  const didDragRef = useRef(false);

  const activeLook = looks[activeIndex] ?? looks[0];

  const walkToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const normalized = normalizeIndex(targetIdx, total);
      const currentProgress = progressTarget.get();
      const delta = getShortestCyclicDelta(currentProgress, normalized, total);
      progressTarget.set(currentProgress + delta);
      setActiveIndex(normalized);
    },
    [progressTarget, total],
  );

  const handlePrev = useCallback(() => {
    walkToIndex(activeIndex - 1);
  }, [activeIndex, walkToIndex]);

  const handleNext = useCallback(() => {
    walkToIndex(activeIndex + 1);
  }, [activeIndex, walkToIndex]);

  const handleActiveChange = useCallback((nextIdx: number) => {
    setActiveIndex((prev) => (prev === nextIdx ? prev : nextIdx));
  }, []);

  const handleOpenCategory = useCallback(
    (href: string) => {
      router.push(href);
    },
    [router],
  );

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
      if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight" || e.key === "ArrowDown") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableGlobalKeyboard, handleNext, handlePrev]);

  // Pointer drag left <-> right from any garment or empty runway space.
  // Dragging right walks the next look forward from the left queue into the front-right hero spot.
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) return;
    if ((e.target as HTMLElement).closest("a")) return;
    didDragRef.current = false;
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startProgress: progressTarget.get(),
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

    const pxPerStep = isDesktop
      ? RUNWAY_DRAG_PX_PER_STEP.desktop
      : RUNWAY_DRAG_PX_PER_STEP.compact;
    const nextProgress = drag.startProgress + dx / pxPerStep;
    progressTarget.set(nextProgress);

    const snappedIdx = normalizeIndex(Math.round(nextProgress), total);
    handleActiveChange(snappedIdx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag.hasDragged) {
      const snappedProgress = Math.round(progressTarget.get());
      const snappedIdx = normalizeIndex(snappedProgress, total);
      progressTarget.set(snappedProgress);
      setActiveIndex(snappedIdx);
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
    }
    didDragRef.current = false;
  };

  const geometry = isWideDesktop
    ? RUNWAY_GEOMETRY.wideDesktop
    : isDesktop
      ? RUNWAY_GEOMETRY.desktop
      : isTablet
        ? RUNWAY_GEOMETRY.tablet
        : RUNWAY_GEOMETRY.mobile;

  const dialGeometry = isWideDesktop
    ? DIAL_GEOMETRY.wideDesktop
    : DIAL_GEOMETRY.desktop;

  const prevLookIndex = total > 0 ? normalizeIndex(activeIndex - 1, total) : 0;
  const nextLookIndex = total > 0 ? normalizeIndex(activeIndex + 1, total) : 0;
  const compactDialSlots = [
    { label: "Prev", index: prevLookIndex, look: looks[prevLookIndex] },
    { label: "Active", index: activeIndex, look: activeLook },
    { label: "Next", index: nextLookIndex, look: looks[nextLookIndex] },
  ];

  if (total === 0 || !activeLook) {
    return null;
  }

  return (
    <section
      aria-label="Women's Wear Runway Collection"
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
          <div className="min-w-0 flex-1">
            <BackButton
              label="WOMEN'S WEAR // RUNWAY"
              hoverLabel="Back to previous"
              fallbackHref={ROUTES.home}
            />
            <h1 className="mt-2 whitespace-nowrap text-[clamp(1.55rem,4.4vw,4.25rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-fg">
              WOMEN&apos;S WARDROBE.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-[15px]">
              Step forward along the runway — click any silhouette in line or
              drag left to right to bring the next look to the front.
            </p>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-fg/20 bg-surface-elevated/75 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-fg uppercase transition-colors hover:border-fg hover:bg-fg hover:text-bg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent bg-accent px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-accent-fg uppercase transition-colors hover:bg-accent/90"
            >
              <span>Next Look</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      </div>

      {/* Straight Left-to-Right Runway Stage + Vertical 3-Slot Watch Dial */}
      <div className="relative mx-auto mt-2 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_208px] lg:items-center lg:gap-4 xl:grid-cols-[minmax(0,1fr)_232px]">
          <div
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            onClickCapture={handleClickCapture}
            className={cn(
              "relative h-[380px] w-full overflow-x-clip select-none touch-pan-y sm:h-[460px] lg:h-[560px]",
              isDragging ? "cursor-grabbing" : "cursor-grab",
            )}
          >
            {/* Bright studio backdrop glow behind the right hero */}
            <motion.div
              aria-hidden="true"
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={getEntranceTransition(
                prefersReducedMotion,
                entrance.stageDuration,
                entrance.stageDelay,
              )}
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_68%_at_72%_52%,rgba(255,255,255,0.92)_0%,color-mix(in_srgb,var(--color-bg)_0%,transparent)_70%)]"
            />

            {/* Walking Runway Looks */}
            <div className="relative z-10 h-full w-full">
              {hasHydrated &&
                looks.map((look, index) => (
                  <RunwayModelNode
                    key={look.id}
                    look={look}
                    index={index}
                    total={total}
                    activeIndex={activeIndex}
                    isInitiallyActive={index === initialIndex}
                    initialDepth={getCyclicDepth(index, initialIndex, total)}
                    prefersReducedMotion={prefersReducedMotion}
                    smoothProgress={smoothProgress}
                    geometry={geometry}
                    onSelect={() => walkToIndex(index)}
                    onOpenCategory={() => handleOpenCategory(look.href)}
                  />
                ))}
            </div>

            {/* Subtle edge fades (kept narrow so all visible looks stay crisp) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[10%] bg-[linear-gradient(to_right,var(--color-bg)_0%,transparent_100%)]"
            />

            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[5%] bg-[linear-gradient(to_left,var(--color-bg)_0%,transparent_100%)]"
            />

            {/* Drag Hint */}
            <p
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 right-2 z-30 font-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase sm:right-4"
            >
              Drag Left → Right
            </p>
          </div>

          {/* Desktop vertical circular watch dial synced to the runway spring */}
          {hasHydrated && isDesktop && (
            <div className="hidden h-[560px] lg:block">
              <RunwayVerticalDial
                looks={looks}
                activeIndex={activeIndex}
                total={total}
                progressTarget={progressTarget}
                smoothProgress={smoothProgress}
                geometry={dialGeometry}
                prefersReducedMotion={prefersReducedMotion}
                onSelectIndex={walkToIndex}
                onActiveChange={handleActiveChange}
                onOpenCategory={handleOpenCategory}
              />
            </div>
          )}
        </div>

        {/* Tablet & mobile 3-slot compact garment strip (Prev / Active / Next) */}
        {hasHydrated && !isDesktop && (
          <div
            aria-label="Previous, active, and next garments"
            className="mt-4 grid grid-cols-3 items-center gap-3 lg:hidden"
          >
            {compactDialSlots.map(({ label, index, look }) => {
              if (!look) return null;
              const isSlotActive = index === activeIndex;
              return (
                <button
                  key={`${label}-${look.id}`}
                  type="button"
                  aria-label={
                    isSlotActive
                      ? `Explore ${look.categoryName}`
                      : `Try ${look.categoryName}`
                  }
                  aria-pressed={isSlotActive}
                  onClick={() =>
                    isSlotActive ? handleOpenCategory(look.href) : walkToIndex(index)
                  }
                  className={cn(
                    "flex cursor-pointer items-center justify-center border-0 bg-transparent p-1 transition-all duration-300",
                    isSlotActive
                      ? "scale-105 opacity-100"
                      : "scale-90 opacity-60 hover:opacity-90",
                  )}
                >
                  <div className="relative h-24 w-full sm:h-28">
                    <AppImage
                      src={look.garmentImageSrc ?? look.imageSrc}
                      alt={look.garmentImageAlt ?? look.imageAlt}
                      fill
                      sizes="120px"
                      className="object-contain object-center"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Bottom-Left Active Look Caption (matches reference layout) */}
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
          className="mt-6 flex flex-col items-start justify-between gap-5 border-t border-fg/12 pt-6 sm:flex-row sm:items-end"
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
              className="max-w-lg"
            >
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">
                {activeLook.categoryName}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-fg-muted">
                {activeLook.description}
              </p>
            </motion.div>
          </AnimatePresence>

          <AppLink
            href={activeLook.href}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-fg/25 bg-transparent px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-fg uppercase transition-colors hover:border-fg hover:bg-fg hover:text-bg"
          >
            <span>Explore {activeLook.categoryName}</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </AppLink>
        </motion.div>
      </div>
    </section>
  );
}

