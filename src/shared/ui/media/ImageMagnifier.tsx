"use client";

import { useRef, useState, type MouseEvent } from "react";
import { ZoomIn } from "lucide-react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { animationConfig } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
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

const LOUPE_SIZE = 132;
const LOUPE_ZOOM = 2.1;

/**
 * Desktop pointer-follow circular macro loupe with accessible click/tap lightbox fallback.
 */
export function ImageMagnifier({
  src,
  alt,
  priority = false,
  className,
}: ImageMagnifierProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const hasFinePointer = useMediaQuery("(pointer: fine)");
  const [isHovered, setIsHovered] = useState(false);
  const [percent, setPercent] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const loupeX = useSpring(rawX, animationConfig.spring.pill);
  const loupeY = useSpring(rawY, animationConfig.spring.pill);

  const loupeEnabled = !prefersReducedMotion && hasFinePointer;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!loupeEnabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const px = Math.min(Math.max(0, event.clientX - rect.left), rect.width);
    const py = Math.min(Math.max(0, event.clientY - rect.top), rect.height);

    rawX.set(px - LOUPE_SIZE / 2);
    rawY.set(py - LOUPE_SIZE / 2);
    setPercent({
      x: (px / rect.width) * 100,
      y: (py / rect.height) * 100,
    });
  };

  return (
    <>
      <div
        ref={containerRef}
        className={cn("group relative overflow-hidden rounded-lg bg-surface", className)}
        onMouseEnter={() => loupeEnabled && setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onMouseMove={handleMouseMove}
      >
        <MediaFrame ratio="4/5" className="rounded-2xl">
          <AppImage
            src={src}
            alt={alt}
            fill
            priority={priority}
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="transition-transform duration-500 ease-out group-hover:scale-[1.015]"
          />
        </MediaFrame>

        {loupeEnabled && isHovered && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.75 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.75 }}
            transition={{ duration: animationConfig.duration.fast }}
            style={{
              x: loupeX,
              y: loupeY,
              width: LOUPE_SIZE,
              height: LOUPE_SIZE,
              backgroundImage: `url("${src}")`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${LOUPE_ZOOM * 100}%`,
              backgroundPosition: `${percent.x}% ${percent.y}%`,
            }}
            className="pointer-events-none absolute top-0 left-0 z-20 rounded-pill border border-border-strong bg-surface shadow-2xl ring-2 ring-surface-elevated/80"
          />
        )}

        <IconButton
          aria-label={`Zoom image: ${alt}`}
          onClick={() => setLightboxOpen(true)}
          className="absolute right-3 bottom-3 z-20 bg-surface-elevated/90 shadow-sm backdrop-blur-sm hover:bg-surface-elevated"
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
        <MediaFrame ratio="4/5" className="rounded-md">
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
