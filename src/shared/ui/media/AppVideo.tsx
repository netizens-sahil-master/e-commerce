"use client";

import { useEffect, useRef, useState, type VideoHTMLAttributes } from "react";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "./AppImage";

export interface AppVideoProps
  extends Omit<VideoHTMLAttributes<HTMLVideoElement>, "poster"> {
  src: string;
  poster: string;
  alt: string;
  aboveFold?: boolean;
  onPlaybackError?: (error: unknown) => void;
}

/**
 * Media adapter for ambient product/campaign videos.
 * Uses preload="none" + IntersectionObserver below the fold, and renders
 * the static poster image when prefers-reduced-motion is enabled or playback fails.
 */
export function AppVideo({
  src,
  poster,
  alt,
  aboveFold = false,
  onPlaybackError,
  onError,
  className,
  muted = true,
  loop = true,
  playsInline = true,
  ...props
}: AppVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [hasPlaybackError, setHasPlaybackError] = useState(false);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || prefersReducedMotion || hasPlaybackError) {
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;

        if (entry.isIntersecting) {
          void video.play().catch((error: unknown) => {
            if (error instanceof DOMException && error.name === "AbortError") {
              return;
            }
            setHasPlaybackError(true);
            onPlaybackError?.(error);
          });
        } else {
          video.pause();
        }
      },
      { rootMargin: "120px 0px", threshold: 0.1 },
    );

    observer.observe(video);
    return () => observer.disconnect();
  }, [prefersReducedMotion, hasPlaybackError, onPlaybackError]);

  if (prefersReducedMotion || hasPlaybackError) {
    return (
      <AppImage
        src={poster}
        alt={alt}
        fill
        className={cn("h-full w-full object-cover", className)}
      />
    );
  }

  return (
    <video
      ref={videoRef}
      src={src}
      poster={poster}
      muted={muted}
      loop={loop}
      playsInline={playsInline}
      preload={aboveFold ? "metadata" : "none"}
      aria-label={alt}
      onError={(event) => {
        setHasPlaybackError(true);
        onError?.(event);
      }}
      className={cn("h-full w-full object-cover", className)}
      {...props}
    />
  );
}

