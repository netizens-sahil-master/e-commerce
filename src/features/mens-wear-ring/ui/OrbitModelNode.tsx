"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { MensWearCategoryLook } from "@/data/mens-wear/mens-wear.data";
import { animationConfig } from "@/shared/animations";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";
import {
  ORBIT_IMAGE_SIZES,
  getEntranceTransition,
  getOrbitNodeScale,
  getOrbitNodeX,
  getOrbitNodeY,
  getOrbitNodeZIndex,
} from "../model/orbit";

export interface OrbitModelNodeProps {
  look: MensWearCategoryLook;
  index: number;
  total: number;
  activeIndex: number;
  isInitiallyActive: boolean;
  ringStep: number;
  prefersReducedMotion: boolean;
  smoothRotationDeg: MotionValue<number>;
  radiusX: number;
  radiusY: number;
  cardWidth: number;
  cardHeight: number;
  onSelect: () => void;
  onOpenCategory: () => void;
}

export function OrbitModelNode({
  look,
  index,
  total,
  activeIndex,
  isInitiallyActive,
  ringStep,
  prefersReducedMotion,
  smoothRotationDeg,
  radiusX,
  radiusY,
  cardWidth,
  cardHeight,
  onSelect,
  onOpenCategory,
}: OrbitModelNodeProps) {
  const stepDeg = 360 / total;
  // Base angle placed so index 0 sits at 90deg (6 o'clock front foreground),
  // with index + 1 on the right (45deg) and index - 1 on the left (135deg).
  const baseAngleDeg = 90 - index * stepDeg;
  const isActive = index === activeIndex;
  const { entrance } = animationConfig.mensWearRing;
  const enterDelay = entrance.centerDelay + ringStep * entrance.ringStepStagger;

  const x = useTransform(smoothRotationDeg, (rot) =>
    getOrbitNodeX(baseAngleDeg + rot, radiusX),
  );
  const y = useTransform(smoothRotationDeg, (rot) =>
    getOrbitNodeY(baseAngleDeg + rot, radiusY),
  );
  const scale = useTransform(smoothRotationDeg, (rot) =>
    getOrbitNodeScale(baseAngleDeg + rot),
  );
  const zIndex = useTransform(smoothRotationDeg, (rot) =>
    getOrbitNodeZIndex(baseAngleDeg + rot),
  );

  return (
    <motion.div
      style={{
        x,
        y,
        scale,
        zIndex,
        width: cardWidth,
        height: cardHeight,
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      {/* Inner wrapper animates radial entrance without altering orbital positions */}
      <motion.div
        initial={
          prefersReducedMotion ? false : { opacity: 0, y: 28, scale: 0.88 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={getEntranceTransition(
          prefersReducedMotion,
          entrance.itemDuration,
          enterDelay,
        )}
        className="h-full w-full"
      >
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
              : `Bring ${look.categoryName} to front`
          }
          className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-end border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
        >
          {/* Category Visual Frame */}
          <div
            className={cn(
              "relative h-full w-full overflow-hidden",
              look.imageFit === "cover"
                ? "rounded-xl border border-fg/12 bg-surface"
                : "bg-transparent",
              isActive && look.imageFit === "cover" && "border-fg/25",
            )}
          >
            <AppImage
              src={look.imageSrc}
              alt={look.imageAlt}
              fill
              sizes={ORBIT_IMAGE_SIZES}
              priority={isInitiallyActive}
              className={cn(
                "transition-transform duration-700 ease-out",
                look.imageFit === "cover"
                  ? "object-cover object-top group-hover:scale-[1.03]"
                  : "object-contain object-bottom group-hover:scale-[1.03]",
              )}
            />
          </div>

          {/* Editorial Atelier Tag — always visible with crisp white typography */}
          {!isActive && (
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 left-1/2 z-10 inline-flex -translate-x-1/2 items-center gap-2 whitespace-nowrap rounded-full border border-white/15 bg-fg/95 px-3.5 py-1.5 font-sans text-[11px] font-semibold tracking-[0.06em] text-white uppercase shadow-[0_10px_24px_rgba(22,21,19,0.24)] backdrop-blur-sm"
            >
              <span className="text-[10px] font-medium text-white/80 tabular-nums">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="h-3 w-px bg-white/35" />
              <span>{look.categoryName}</span>
            </span>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}

