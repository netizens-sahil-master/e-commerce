"use client";

import { useRef, useState, type CSSProperties, type MouseEvent } from "react";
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
  imageClassName?: string;
  imageStyle?: CSSProperties;
}

const LOUPE_SIZE = 136;
const LOUPE_ZOOM = 1.65;

/**
 * Desktop pointer-follow circular macro loupe with accessible click/tap lightbox fallback.
 */
export function ImageMagnifier({
  src,
  alt,
  priority = false,
  className,
  imageClassName,
  imageStyle,
}: ImageMagnifierProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const hasFinePointer = useMediaQuery("(pointer: fine)");
  const [isHovered, setIsHovered] = useState(false);
  const [pointer, setPointer] = useState({ x: 0, y: 0, w: 0, h: 0 });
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
    setPointer({
      x: px,
      y: py,
      w: rect.width,
      h: rect.height,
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
            quality={95}
            sizes="(max-width: 1024px) 100vw, 720px"
            draggable={false}
            style={imageStyle}
            className={cn(
              "select-none transition-transform duration-500 ease-out",
              imageClassName,
            )}
          />
        </MediaFrame>

        {loupeEnabled && isHovered && pointer.w > 0 && pointer.h > 0 && (
          <motion.div
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.82 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.82 }}
            transition={{ duration: animationConfig.duration.fast }}
            style={{
              x: loupeX,
              y: loupeY,
              width: LOUPE_SIZE,
              height: LOUPE_SIZE,
            }}
            className="pointer-events-none absolute top-0 left-0 z-20 overflow-hidden rounded-pill border border-border-strong bg-bg shadow-2xl ring-2 ring-surface-elevated/85"
          >
            <div
              style={{
                position: "absolute",
                left: -(pointer.x * LOUPE_ZOOM - LOUPE_SIZE / 2),
                top: -(pointer.y * LOUPE_ZOOM - LOUPE_SIZE / 2),
                width: pointer.w * LOUPE_ZOOM,
                height: pointer.h * LOUPE_ZOOM,
              }}
            >
              <AppImage
                src={src}
                alt=""
                fill
                quality={95}
                sizes="900px"
                style={imageStyle}
                className={cn("object-cover", imageClassName)}
              />
            </div>
          </motion.div>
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
        className="w-fit max-w-[min(92vw,42rem)] overflow-hidden"
      >
        <div className="relative flex items-center justify-center overflow-hidden rounded-md bg-surface">
          <AppImage
            src={src}
            alt={alt}
            width={864}
            height={1152}
            quality={95}
            sizes="(max-width: 768px) 92vw, 640px"
            draggable={false}
            className="h-auto max-h-[75vh] w-auto max-w-full select-none object-contain"
          />
        </div>
      </Dialog>
    </>
  );
}
