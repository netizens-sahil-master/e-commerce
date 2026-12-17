"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, RotateCw } from "lucide-react";
import { motion, type PanInfo } from "motion/react";
import type { ProductMedia } from "@/entities/media/model/media.types";
import { MediaGalleryThumbnail } from "@/entities/media/ui/MediaGalleryThumbnail";
import type { ProductMotionPreset } from "@/entities/product/model/product.types";
import { animationConfig } from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { AppVideo, IconButton, ImageMagnifier, MediaFrame } from "@/shared/ui";

export interface ProductGalleryProps {
  media: ProductMedia[];
  activeMediaId: string;
  onSelectMedia: (mediaId: string) => void;
  motionPreset?: ProductMotionPreset;
}

const SWIPE_THRESHOLD_PX = 45;

/**
 * Interactive spatial product gallery with directional 3D-feel transitions,
 * touch swipe navigation, front/detail angle flip, and circular texture loupe.
 */
export function ProductGallery({
  media,
  activeMediaId,
  onSelectMedia,
}: ProductGalleryProps) {
  const prefersReducedMotion = useReducedMotion();
  const [direction, setDirection] = useState(1);

  const rawIndex = media.findIndex((item) => item.id === activeMediaId);
  const activeIndex = rawIndex >= 0 ? rawIndex : 0;
  const activeMedia = media[activeIndex] ?? media[0];

  const selectAtIndex = (nextIndex: number) => {
    if (media.length === 0) return;
    setDirection(nextIndex >= activeIndex ? 1 : -1);
    const wrapped = (nextIndex + media.length) % media.length;
    const nextItem = media[wrapped];
    if (nextItem) {
      onSelectMedia(nextItem.id);
    }
  };

  if (!activeMedia) {
    return null;
  }

  const imageItems = media.filter((item) => item.type === "image");
  const canFlipAngle = imageItems.length >= 2;
  const turnTarget = imageItems[1];
  const isTurnedView = Boolean(turnTarget && activeMedia.id === turnTarget.id);

  const handleToggleAngle = () => {
    if (!canFlipAngle || !turnTarget) return;
    setDirection(isTurnedView ? -1 : 1);
    const target = isTurnedView ? imageItems[0] : turnTarget;
    if (target) {
      onSelectMedia(target.id);
    }
  };

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (media.length <= 1 || prefersReducedMotion) return;
    if (info.offset.x < -SWIPE_THRESHOLD_PX || info.velocity.x < -300) {
      selectAtIndex(activeIndex + 1);
    } else if (info.offset.x > SWIPE_THRESHOLD_PX || info.velocity.x > 300) {
      selectAtIndex(activeIndex - 1);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="relative overflow-hidden rounded-2xl bg-surface">
        <motion.div
          key={activeMedia.id}
          drag={media.length > 1 && !prefersReducedMotion && activeMedia.type !== "video" ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.14}
          onDragEnd={handleDragEnd}
          initial={
            prefersReducedMotion
              ? { opacity: 0.3 }
              : {
                  opacity: 0.35,
                  x: direction * 16,
                  scale: 0.99,
                }
          }
          animate={{
            opacity: 1,
            x: 0,
            scale: 1,
          }}
          transition={{
            duration: animationConfig.duration.fast + 0.06,
            ease: animationConfig.ease.editorial,
          }}
        >
          {activeMedia.type === "video" ? (
            <MediaFrame ratio="4/5" className="rounded-lg">
              <AppVideo
                src={activeMedia.src}
                poster={activeMedia.poster ?? ""}
                alt={activeMedia.alt}
                aboveFold
              />
            </MediaFrame>
          ) : (
            <ImageMagnifier
              src={activeMedia.src}
              alt={activeMedia.alt}
              priority
            />
          )}
        </motion.div>

        {media.length > 1 && (
          <>
            <div className="pointer-events-none absolute inset-x-3 top-1/2 z-20 flex -translate-y-1/2 items-center justify-between">
              <IconButton
                aria-label="Previous product media"
                onClick={() => selectAtIndex(activeIndex - 1)}
                className="pointer-events-auto h-9 w-9 bg-surface-elevated/85 shadow-sm backdrop-blur-sm hover:bg-surface-elevated"
              >
                <ChevronLeft className="h-4 w-4" />
              </IconButton>
              <IconButton
                aria-label="Next product media"
                onClick={() => selectAtIndex(activeIndex + 1)}
                className="pointer-events-auto h-9 w-9 bg-surface-elevated/85 shadow-sm backdrop-blur-sm hover:bg-surface-elevated"
              >
                <ChevronRight className="h-4 w-4" />
              </IconButton>
            </div>

            <div className="pointer-events-none absolute bottom-3 left-3 z-20 flex items-center gap-2">
              <span className="rounded-pill bg-surface-elevated/90 px-3 py-1 font-mono text-[11px] font-medium text-fg tabular-nums shadow-sm backdrop-blur-sm">
                {String(activeIndex + 1).padStart(2, "0")} /{" "}
                {String(media.length).padStart(2, "0")}
              </span>

              {canFlipAngle && (
                <button
                  type="button"
                  onClick={handleToggleAngle}
                  className="pointer-events-auto inline-flex items-center gap-1.5 rounded-pill bg-accent/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-accent-fg shadow-sm backdrop-blur-sm transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <RotateCw className="h-3 w-3" aria-hidden="true" />
                  <span>{isTurnedView ? "Front" : "Turn"}</span>
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {media.length > 1 && (
        <div
          role="group"
          aria-label="Product media thumbnails"
          className="flex gap-2.5 overflow-x-auto pb-1"
        >
          {media.map((item, idx) => (
            <MediaGalleryThumbnail
              key={item.id}
              media={item}
              active={item.id === activeMedia.id}
              onSelect={() => {
                setDirection(idx >= activeIndex ? 1 : -1);
                onSelectMedia(item.id);
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
