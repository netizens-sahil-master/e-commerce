"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { WomensWearCategoryLook } from "@/data/womens-wear/womens-wear.data";
import { animationConfig } from "@/shared/animations";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";
import {
  RUNWAY_IMAGE_SIZES,
  getCyclicDepth,
  getEntranceTransition,
  getRunwayOpacity,
  getRunwayScale,
  getRunwayX,
  getRunwayY,
  getRunwayZIndex,
  type RunwayGeometry,
} from "../model/runway";

export interface RunwayModelNodeProps {
  look: WomensWearCategoryLook;
  index: number;
  total: number;
  activeIndex: number;
  isInitiallyActive: boolean;
  initialDepth: number;
  prefersReducedMotion: boolean;
  smoothProgress: MotionValue<number>;
  geometry: RunwayGeometry;
  onSelect: () => void;
  onOpenCategory: () => void;
}

export function RunwayModelNode({
  look,
  index,
  total,
  activeIndex,
  isInitiallyActive,
  initialDepth,
  prefersReducedMotion,
  smoothProgress,
  geometry,
  onSelect,
  onOpenCategory,
}: RunwayModelNodeProps) {
  const isActive = index === activeIndex;
  const activeDepth = getCyclicDepth(index, activeIndex, total);
  const isVisibleOnStage =
    activeDepth >= -0.01 && activeDepth <= geometry.maxVisibleDepth + 0.01;
  const { entrance } = animationConfig.womensWearRunway;
  const clampedInitialSlot = Math.min(Math.max(initialDepth, 0), geometry.maxVisibleDepth);
  const enterDelay = clampedInitialSlot * entrance.lookStagger;

  const x = useTransform(smoothProgress, (progress) =>
    getRunwayX(getCyclicDepth(index, progress, total), geometry),
  );
  const y = useTransform(smoothProgress, (progress) =>
    getRunwayY(getCyclicDepth(index, progress, total), geometry),
  );
  const scale = useTransform(smoothProgress, (progress) =>
    getRunwayScale(getCyclicDepth(index, progress, total), geometry),
  );
  const opacity = useTransform(smoothProgress, (progress) =>
    getRunwayOpacity(getCyclicDepth(index, progress, total), geometry),
  );
  const zIndex = useTransform(smoothProgress, (progress) =>
    getRunwayZIndex(
      getCyclicDepth(index, progress, total),
      geometry.maxVisibleDepth,
    ),
  );
  const pointerEvents = useTransform(smoothProgress, (progress) => {
    const d = getCyclicDepth(index, progress, total);
    return d >= -0.2 && d <= geometry.maxVisibleDepth + 0.25 ? "auto" : "none";
  });

  return (
    <motion.div
      style={{
        x,
        y,
        scale,
        opacity,
        zIndex,
        pointerEvents,
        width: geometry.cardWidth,
        height: geometry.cardHeight,
        transformOrigin: "center center",
      }}
      className={cn(
        "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2",
        isVisibleOnStage && "will-change-transform",
      )}
    >
      {/* Inner wrapper handles subtle mount entrance without overriding runway coordinates */}
      <motion.div
        initial={
          prefersReducedMotion ? false : { opacity: 0, x: -24, scale: 0.96 }
        }
        animate={{ opacity: 1, x: 0, scale: 1 }}
        transition={getEntranceTransition(
          prefersReducedMotion,
          entrance.lookDuration,
          enterDelay,
        )}
        className="relative h-full w-full"
      >
        {/* Grounded runway floor contact shadow */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute -bottom-2 left-1/2 h-4 w-[66%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(22,21,19,0.2)_0%,transparent_72%)] transition-opacity duration-300",
            isActive ? "opacity-100" : "opacity-65",
          )}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (isActive) {
              onOpenCategory();
            } else {
              onSelect();
            }
          }}
          aria-label={
            isActive
              ? `Explore ${look.categoryName}`
              : `Bring ${look.categoryName} forward`
          }
          tabIndex={isVisibleOnStage ? 0 : -1}
          aria-hidden={!isVisibleOnStage}
          className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-end border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
        >
          <div
            className={cn(
              "relative h-full w-full overflow-hidden",
              look.imageFit === "cover"
                ? "rounded-xl border border-fg/12 bg-surface shadow-[0_24px_56px_rgba(22,21,19,0.12)]"
                : "bg-transparent",
              isActive && look.imageFit === "cover" && "border-fg/22",
            )}
          >
            <AppImage
              src={look.imageSrc}
              alt={look.imageAlt}
              fill
              sizes={RUNWAY_IMAGE_SIZES}
              priority={isInitiallyActive}
              className={cn(
                "transition-transform duration-700 ease-out",
                look.imageFit === "cover"
                  ? "object-cover object-top group-hover:scale-[1.03]"
                  : "object-contain object-bottom group-hover:scale-[1.03]",
              )}
            />
          </div>

          {/* Crisp dark white-text name badge — matches Men's Wear editorial tag style */}
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center whitespace-nowrap rounded-full border border-white/15 bg-fg/95 px-3 py-1 font-sans text-[10px] font-semibold tracking-[0.06em] text-white uppercase shadow-[0_8px_18px_rgba(22,21,19,0.22)]"
          >
            {look.categoryName}
          </span>
        </button>
      </motion.div>
    </motion.div>
  );
}

