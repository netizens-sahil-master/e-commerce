"use client";

import { motion, useTransform, type MotionValue } from "motion/react";
import type { MensWearCategoryLook } from "@/data/mens-wear/mens-wear.data";
import { animationConfig } from "@/shared/animations";
import { AppImage } from "@/shared/ui";
import {
  ORBIT_IMAGE_SIZES,
  getEntranceTransition,
  getSignedTrackOffset,
  getTrackCardBlur,
  getTrackCardScale,
  getTrackCardX,
  getTrackCardY,
  getTrackCardZIndex,
} from "../model/orbit";

export interface OrbitModelNodeProps {
  look: MensWearCategoryLook;
  index: number;
  total: number;
  activeIndex: number;
  ringStep: number;
  isInitiallyActive: boolean;
  prefersReducedMotion: boolean;
  smoothPosition: MotionValue<number>;
  spacing: number;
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
  ringStep,
  isInitiallyActive,
  prefersReducedMotion,
  smoothPosition,
  spacing,
  cardWidth,
  cardHeight,
  onSelect,
  onOpenCategory,
}: OrbitModelNodeProps) {
  const isActive = index === activeIndex;
  const { entrance } = animationConfig.mensWearRing;
  const enterDelay = entrance.centerDelay + ringStep * entrance.ringStepStagger;

  const x = useTransform(smoothPosition, (pos) =>
    getTrackCardX(getSignedTrackOffset(index, pos, total), spacing),
  );
  const y = useTransform(smoothPosition, (pos) =>
    getTrackCardY(getSignedTrackOffset(index, pos, total)),
  );
  const scale = useTransform(smoothPosition, (pos) =>
    getTrackCardScale(getSignedTrackOffset(index, pos, total)),
  );
  const filter = useTransform(smoothPosition, (pos) =>
    prefersReducedMotion
      ? "none"
      : getTrackCardBlur(getSignedTrackOffset(index, pos, total)),
  );
  const zIndex = useTransform(smoothPosition, (pos) =>
    getTrackCardZIndex(getSignedTrackOffset(index, pos, total)),
  );

  return (
    <motion.div
      style={{
        x,
        y,
        scale,
        filter,
        zIndex,
        width: cardWidth,
        height: cardHeight,
        bottom: 64,
      }}
      className="absolute left-1/2 origin-bottom -translate-x-1/2 will-change-[transform,filter]"
    >
      <motion.div
        initial={
          prefersReducedMotion ? false : { opacity: 0, y: 20, scale: 0.94 }
        }
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={getEntranceTransition(
          prefersReducedMotion,
          entrance.itemDuration,
          enterDelay,
        )}
        className="relative h-full w-full"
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
          {/* Seamless Full-Body Studio Model (No box background, 100% solid person) */}
          <div className="relative h-full w-full overflow-hidden bg-transparent">
            <AppImage
              src={look.imageSrc}
              alt={look.imageAlt}
              fill
              sizes={ORBIT_IMAGE_SIZES}
              priority={isInitiallyActive}
              className="object-contain object-bottom drop-shadow-[0_14px_24px_rgba(20,20,18,0.10)] transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </div>

          {/* Ground Contact Shadow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 left-1/2 h-3.5 w-[52%] -translate-x-1/2 rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(20,20,18,0.20)_0%,transparent_72%)]"
          />
        </button>
      </motion.div>
    </motion.div>
  );
}
