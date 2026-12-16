"use client";

import { useState, type MouseEvent } from "react";
import { ZoomIn } from "lucide-react";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { Dialog } from "@/shared/ui/primitives/Dialog";
import { IconButton } from "@/shared/ui/primitives/IconButton";
import { AppImage } from "./AppImage";
import { MediaFrame } from "./MediaFrame";

export interface ImageMagnifierProps {
  src: string;
  alt: string;
  priority?: boolean;
  className?: string;
}

/**
 * Desktop pointer-follow zoom with accessible click/tap lightbox fallback.
 */
export function ImageMagnifier({
  src,
  alt,
  priority = false,
  className,
}: ImageMagnifierProps) {
  const prefersReducedMotion = useReducedMotion();
  const [isHovered, setIsHovered] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (prefersReducedMotion) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const x = Math.min(
      100,
      Math.max(0, ((event.clientX - rect.left) / rect.width) * 100),
    );
    const y = Math.min(
      100,
      Math.max(0, ((event.clientY - rect.top) / rect.height) * 100),
    );
    setOrigin({ x, y });
  };

  return (
    <>
      <div
        className={cn("group relative overflow-hidden", className)}
        onMouseEnter={() => !prefersReducedMotion && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseMove={handleMouseMove}
      >
        <MediaFrame ratio="4/5" className="rounded-md">
          <AppImage
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 50vw"
            style={{
              transformOrigin: `${origin.x}% ${origin.y}%`,
              transform: isHovered ? "scale(1.65)" : "scale(1)",
            }}
            className="transition-transform duration-200 ease-out"
          />
        </MediaFrame>

        <IconButton
          aria-label={`Zoom image: ${alt}`}
          onClick={() => setLightboxOpen(true)}
          className="absolute right-3 bottom-3 bg-surface-elevated/90 shadow-sm backdrop-blur-sm hover:bg-surface-elevated"
        >
          <ZoomIn className="h-4 w-4" />
        </IconButton>
      </div>

      <Dialog
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={alt}
        className="max-w-2xl"
      >
        <MediaFrame ratio="4/5" className="rounded-sm">
          <AppImage
            src={src}
            alt={alt}
            fill
            sizes="(max-width: 768px) 95vw, 640px"
          />
        </MediaFrame>
      </Dialog>
    </>
  );
}

