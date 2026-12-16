"use client";

import { AnimatePresence, motion } from "motion/react";
import type { ProductMedia } from "@/entities/media/model/media.types";
import { MediaGalleryThumbnail } from "@/entities/media/ui/MediaGalleryThumbnail";
import { animationConfig } from "@/shared/animations";
import { AppVideo, ImageMagnifier, MediaFrame } from "@/shared/ui";

export interface ProductGalleryProps {
  media: ProductMedia[];
  activeMediaId: string;
  onSelectMedia: (mediaId: string) => void;
}

/**
 * Interactive product media gallery supporting crossfade transitions,
 * images (with magnifier/lightbox), and ambient videos.
 */
export function ProductGallery({
  media,
  activeMediaId,
  onSelectMedia,
}: ProductGalleryProps) {
  const activeMedia =
    media.find((item) => item.id === activeMediaId) ?? media[0];

  if (!activeMedia) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeMedia.id}
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.99 }}
          transition={{
            duration: animationConfig.duration.fast,
            ease: animationConfig.ease.editorial,
          }}
        >
          {activeMedia.type === "video" ? (
            <MediaFrame ratio="4/5" className="rounded-md">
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
      </AnimatePresence>

      {media.length > 1 && (
        <div
          role="group"
          aria-label="Product media thumbnails"
          className="flex gap-2.5 overflow-x-auto pb-1"
        >
          {media.map((item) => (
            <MediaGalleryThumbnail
              key={item.id}
              media={item}
              active={item.id === activeMedia.id}
              onSelect={() => onSelectMedia(item.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

