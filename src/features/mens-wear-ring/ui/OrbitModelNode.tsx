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

          {/* Minimal Label under Background Categories */}
          {!isActive && (
            <motion.span
              initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={getEntranceTransition(
                prefersReducedMotion,
                entrance.labelDuration,
                enterDelay + entrance.labelOffset,
              )}
              className="pointer-events-none mt-2 whitespace-nowrap rounded-full border border-fg/14 bg-bg/90 px-2.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.14em] text-fg/80 uppercase backdrop-blur-xs"
            >
              {look.categoryName}
            </motion.span>
          )}
        </button>
      </motion.div>
    </motion.div>
  );
}

