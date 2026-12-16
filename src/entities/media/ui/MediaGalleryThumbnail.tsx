"use client";

import { Play } from "lucide-react";
import type { ProductMedia } from "@/entities/media/model/media.types";
import { cn } from "@/shared/lib/utils";
import { AppImage, MediaFrame } from "@/shared/ui";

export interface MediaGalleryThumbnailProps {
  media: ProductMedia;
  active: boolean;
  onSelect: () => void;
}

/**
 * Accessible thumbnail button for image and video media items.
 */
export function MediaGalleryThumbnail({
  media,
  active,
  onSelect,
}: MediaGalleryThumbnailProps) {
  const thumbSrc = media.type === "video" ? (media.poster ?? "") : media.src;

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`View ${media.alt}`}
      aria-pressed={active}
      className={cn(
        "relative w-16 shrink-0 overflow-hidden rounded-sm border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:w-20",
        active
          ? "border-accent ring-1 ring-accent"
          : "border-border opacity-75 hover:opacity-100",
      )}
    >
      <MediaFrame ratio="4/5">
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
    </button>
  );
}

