"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useTransform, type MotionValue } from "motion/react";
import type { WomensWearCategoryLook } from "@/data/womens-wear/womens-wear.data";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";
import {
  DIAL_DRAG_PX_PER_STEP,
  DIAL_IMAGE_SIZES,
  DIAL_WHEEL_SNAP_DELAY_MS,
  DIAL_WHEEL_STEP_PX,
  DRAG_THRESHOLD_PX,
  getDialCyclicDelta,
  getDialOpacity,
  getDialRotateX,
  getDialScale,
  getDialX,
  getDialY,
  getDialZIndex,
  normalizeIndex,
  type DialGeometry,
} from "../model/runway";

export interface RunwayVerticalDialProps {
  looks: WomensWearCategoryLook[];
  activeIndex: number;
  total: number;
  progressTarget: MotionValue<number>;
  smoothProgress: MotionValue<number>;
  geometry: DialGeometry;
  prefersReducedMotion: boolean;
  onSelectIndex: (index: number) => void;
  onActiveChange: (index: number) => void;
  onOpenCategory: (href: string) => void;
}

interface VerticalDragSession {
  pointerId: number;
  startY: number;
  startProgress: number;
  hasDragged: boolean;
}

interface DialGarmentNodeProps {
  look: WomensWearCategoryLook;
  index: number;
  total: number;
  activeIndex: number;
  smoothProgress: MotionValue<number>;
  geometry: DialGeometry;
  prefersReducedMotion: boolean;
  onSelect: () => void;
  onOpenCategory: () => void;
}

function DialGarmentNode({
  look,
  index,
  total,
  activeIndex,
  smoothProgress,
  geometry,
  prefersReducedMotion,
  onSelect,
  onOpenCategory,
}: DialGarmentNodeProps) {
  const isActive = index === activeIndex;
  const slotDelta = Math.abs(getDialCyclicDelta(index, activeIndex, total));
  const isVisibleSlot = slotDelta <= 1.01;

  const x = useTransform(smoothProgress, (progress) =>
    getDialX(getDialCyclicDelta(index, progress, total), geometry),
  );
  const y = useTransform(smoothProgress, (progress) =>
    getDialY(getDialCyclicDelta(index, progress, total), geometry),
  );
  const rotateX = useTransform(smoothProgress, (progress) =>
    prefersReducedMotion
      ? 0
      : getDialRotateX(getDialCyclicDelta(index, progress, total), geometry),
  );
  const scale = useTransform(smoothProgress, (progress) =>
    getDialScale(getDialCyclicDelta(index, progress, total)),
  );
  const opacity = useTransform(smoothProgress, (progress) =>
    getDialOpacity(getDialCyclicDelta(index, progress, total)),
  );
  const zIndex = useTransform(smoothProgress, (progress) =>
    getDialZIndex(getDialCyclicDelta(index, progress, total)),
  );
  const pointerEvents = useTransform(smoothProgress, (progress) => {
    const abs = Math.abs(getDialCyclicDelta(index, progress, total));
    return abs <= 1.25 ? "auto" : "none";
  });

  return (
    <motion.div
      style={{
        x,
        y,
        rotateX,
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
        isVisibleSlot && "will-change-transform",
      )}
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
            : `Try ${look.categoryName}`
        }
        aria-pressed={isActive}
        tabIndex={isVisibleSlot ? 0 : -1}
        aria-hidden={!isVisibleSlot}
        className="group relative flex h-full w-full cursor-pointer items-center justify-center border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
      >
        {/* Soft grounded contact halo behind active garment only */}
        <span
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.92)_0%,transparent_72%)] transition-opacity duration-300",
            isActive ? "opacity-100" : "opacity-0",
          )}
        />

        <div className="relative h-full w-full">
          <AppImage
            src={look.garmentImageSrc ?? look.imageSrc}
            alt={look.garmentImageAlt ?? look.imageAlt}
            fill
            sizes={DIAL_IMAGE_SIZES}
            className={cn(
              "object-contain object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]",
              isActive && "drop-shadow-[0_14px_24px_rgba(22,21,19,0.16)]",
            )}
          />
        </div>
      </button>
    </motion.div>
  );
}

/**
 * Minimal borderless vertical circular dial showing strictly 3 floating garments
 * (Previous, Active, Next) synced directly to the horizontal runway spring.
 */
export function RunwayVerticalDial({
  looks,
  activeIndex,
  total,
  progressTarget,
  smoothProgress,
  geometry,
  prefersReducedMotion,
  onSelectIndex,
  onActiveChange,
  onOpenCategory,
}: RunwayVerticalDialProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<VerticalDragSession | null>(null);
  const didDragRef = useRef(false);
  const wheelSnapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Wheel rotation with debounced snap-to-slot (passive: false for clean page-scroll lock)
  useEffect(() => {
    const el = containerRef.current;
    if (!el || total === 0) return;

    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 2) return;
      e.preventDefault();

      const nextProgress = progressTarget.get() + e.deltaY / DIAL_WHEEL_STEP_PX;
      progressTarget.set(nextProgress);

      const snappedIdx = normalizeIndex(Math.round(nextProgress), total);
      onActiveChange(snappedIdx);

      if (wheelSnapTimerRef.current) {
        clearTimeout(wheelSnapTimerRef.current);
      }
      wheelSnapTimerRef.current = setTimeout(() => {
        wheelSnapTimerRef.current = null;
        const rounded = Math.round(progressTarget.get());
        progressTarget.set(rounded);
        onActiveChange(normalizeIndex(rounded, total));
      }, DIAL_WHEEL_SNAP_DELAY_MS);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (wheelSnapTimerRef.current) {
        clearTimeout(wheelSnapTimerRef.current);
        wheelSnapTimerRef.current = null;
      }
    };
  }, [onActiveChange, progressTarget, total]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (total === 0 || dragRef.current) return;
    if (wheelSnapTimerRef.current) {
      clearTimeout(wheelSnapTimerRef.current);
      wheelSnapTimerRef.current = null;
    }
    didDragRef.current = false;
    dragRef.current = {
      pointerId: e.pointerId,
      startY: e.clientY,
      startProgress: progressTarget.get(),
      hasDragged: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dy = e.clientY - drag.startY;

    if (!drag.hasDragged) {
      if (Math.abs(dy) <= DRAG_THRESHOLD_PX) return;
      drag.hasDragged = true;
      didDragRef.current = true;
      if (!e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.setPointerCapture(e.pointerId);
      }
      setIsDragging(true);
    }

    // Dragging UP (dy < 0) pulls the bottom "Next" garment upward into active center
    const nextProgress = drag.startProgress - dy / DIAL_DRAG_PX_PER_STEP;
    progressTarget.set(nextProgress);

    const snappedIdx = normalizeIndex(Math.round(nextProgress), total);
    onActiveChange(snappedIdx);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (drag.hasDragged) {
      const snappedProgress = Math.round(progressTarget.get());
      progressTarget.set(snappedProgress);
      onActiveChange(normalizeIndex(snappedProgress, total));
    }
    dragRef.current = null;
    setIsDragging(false);
  };

  const handleClickCapture = (e: React.MouseEvent<HTMLDivElement>) => {
    if (didDragRef.current && e.detail !== 0) {
      e.preventDefault();
      e.stopPropagation();
    }
    didDragRef.current = false;
  };

  return (
    <aside
      aria-label="Vertical garment selector dial"
      className="relative flex h-full w-full items-center justify-center"
    >
      {/* Borderless 3-slot circular watch dial stage */}
      <div
        ref={containerRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onClickCapture={handleClickCapture}
        style={{ perspective: "900px" }}
        className={cn(
          "relative h-full w-full overflow-hidden select-none touch-none",
          isDragging ? "cursor-grabbing" : "cursor-ns-resize",
        )}
      >
        {looks.map((look, index) => (
          <DialGarmentNode
            key={look.id}
            look={look}
            index={index}
            total={total}
            activeIndex={activeIndex}
            smoothProgress={smoothProgress}
            geometry={geometry}
            prefersReducedMotion={prefersReducedMotion}
            onSelect={() => onSelectIndex(index)}
            onOpenCategory={() => onOpenCategory(look.href)}
          />
        ))}
      </div>
    </aside>
  );
}
