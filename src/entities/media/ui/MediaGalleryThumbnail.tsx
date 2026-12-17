"use client";

import { Play } from "lucide-react";
import { motion } from "motion/react";
import type { ProductMedia } from "@/entities/media/model/media.types";
import { animationConfig } from "@/shared/animations";
import { cn } from "@/shared/lib/utils";
import { AppImage, MediaFrame } from "@/shared/ui";

export interface MediaGalleryThumbnailProps {
  media: ProductMedia;
  active: boolean;
  onSelect: () => void;
  layoutGroupId?: string;
}

/**
 * Accessible thumbnail button with shared Motion layoutId active frame.
 */
export function MediaGalleryThumbnail({
  media,
  active,
  onSelect,
  layoutGroupId = "active-gallery-thumb",
}: MediaGalleryThumbnailProps) {
  const thumbSrc = media.type === "video" ? (media.poster ?? "") : media.src;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`View ${media.alt}`}
      aria-pressed={active}
      className={cn(
        "relative w-16 shrink-0 overflow-hidden rounded-sm border transition-opacity focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-20",
        active
          ? "border-transparent opacity-100"
          : "border-border opacity-70 hover:opacity-100",
      )}
    >
      <MediaFrame ratio="4/5" className="bg-surface">
        {thumbSrc && (
          <AppImage src={thumbSrc} alt={media.alt} fill sizes="80px" />
        )}
        {media.type === "video" && (
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center bg-fg/25 text-fg-inverse"
          >
            <Play className="h-4 w-4 fill-current" />
          </span>
        )}
      </MediaFrame>

      {active && (
        <motion.span
          layoutId={layoutGroupId}
          transition={animationConfig.spring.pill}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10 rounded-sm ring-2 ring-accent ring-inset"
        />
      )}
    </button>
  );
}
