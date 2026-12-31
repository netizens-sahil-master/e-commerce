"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { HeroSectionConfig } from "@/features/home/model/homepage.types";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { normalizeIndex } from "@/shared/lib/carousel";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";

export interface HeroSectionProps {
  config: HeroSectionConfig;
}

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-01",
    src: "/media/studio/banners/hero-slide-01.webp",
    alt: "Tailored camel wool coat in sunlit concrete architectural courtyard",
  },
  {
    id: "slide-02",
    src: "/media/studio/banners/hero-slide-03.webp",
    alt: "Close-up of tailored camel wool coat lapel and horn button on warm timber table",
  },
  {
    id: "slide-03",
    src: "/media/studio/banners/hero-slide-02.webp",
    alt: "Man in tailored brown wool overcoat and knit sweater carrying a leather weekender bag on a city street",
  },
];

const HERO_EASE = [0.22, 1, 0.36, 1] as const;

/**
 * Full-viewport 10% - 80% - 10% infinite split carousel Hero Section.
 */
export function HeroSection({ config }: HeroSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const isLgDesktop = useMediaQuery("(min-width: 1024px)");
  const sectionRef = useRef<HTMLElement>(null);
  const snapLockRef = useRef(false);
  const snapLockTimerRef = useRef<number | null>(null);
  const [stepCount, setStepCount] = useState(0);
  const [lastDirection, setLastDirection] = useState<1 | -1>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isHeroInView, setIsHeroInView] = useState(true);

  // Track tab visibility so background tabs never pile up carousel ticks or freeze mid-transition
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsTabVisible(!document.hidden);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  // Track viewport visibility so offscreen hero never animates or runs timers
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        setIsHeroInView(entries[0]?.isIntersecting ?? true);
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || !isLgDesktop) return;

    const handleWheel = (event: WheelEvent) => {
      if (snapLockRef.current) {
        event.preventDefault();
        return;
      }
      if (event.deltaY > 24) {
        event.preventDefault();
        snapLockRef.current = true;
        document.getElementById("lookbook")?.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start",
        });
        if (snapLockTimerRef.current !== null) {
          window.clearTimeout(snapLockTimerRef.current);
        }
        snapLockTimerRef.current = window.setTimeout(() => {
          snapLockRef.current = false;
          snapLockTimerRef.current = null;
        }, 850);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
      if (snapLockTimerRef.current !== null) {
        window.clearTimeout(snapLockTimerRef.current);
        snapLockTimerRef.current = null;
      }
      snapLockRef.current = false;
    };
  }, [isLgDesktop, prefersReducedMotion]);

  const totalSlides = HERO_SLIDES.length;
  const activeSlideIndex = normalizeIndex(stepCount, totalSlides);
  const activeSlide = HERO_SLIDES[activeSlideIndex] ?? HERO_SLIDES[0]!;

  const canAutoAdvance =
    isPlaying &&
    !prefersReducedMotion &&
    isTabVisible &&
    isHeroInView;

  useEffect(() => {
    if (!canAutoAdvance) return;
    const timer = window.setInterval(() => {
      setLastDirection(1);
      setStepCount((prev) => prev + 1);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [canAutoAdvance]);

  const goPrev = () => {
    setLastDirection(-1);
    setStepCount((prev) => prev - 1);
  };
  const goNext = () => {
    setLastDirection(1);
    setStepCount((prev) => prev + 1);
  };

  const peekWidth = isDesktop ? 10 : 5;
  const centerWidth = isDesktop ? 80 : 90;

  // GPU-only translateX percentages relative to each slide's own width (`centerWidth`)
  const getSlideXPercent = (offset: number): string => {
    if (offset === 0) {
      return `${(peekWidth / centerWidth) * 100}%`;
    }
    if (offset === -1) {
      return `${((peekWidth - centerWidth) / centerWidth) * 100}%`;
    }
    return `${((peekWidth + centerWidth) / centerWidth) * 100}%`;
  };

  // Relative offset in {-1, 0, +1} for any of the 3 permanently mounted slides
  const getCircularOffset = (slideIdx: number): number => {
    let diff = (slideIdx - activeSlideIndex) % totalSlides;
    if (diff > 1) diff -= totalSlides;
    if (diff < -1) diff += totalSlides;
    return diff;
  };

  return (
    <section
      ref={sectionRef}
      id={config.id}
      aria-label="Featured editorial showcase"
      className="relative h-[calc(100svh-2rem)] min-h-[580px] w-full overflow-hidden bg-[#0a0a0a]"
    >
      {/* Infinite 10% - 80% - 10% Carousel Track (3 persistent slides, GPU transform only) */}
      <div
        className="relative h-full w-full select-none"
        onContextMenu={(e) => e.preventDefault()}
        onDragStart={(e) => e.preventDefault()}
      >
        {HERO_SLIDES.map((slide, slideIdx) => {
          const offset = getCircularOffset(slideIdx);
          const isCenter = offset === 0;
          const isLeftPeek = offset === -1;
          const isRightPeek = offset === 1;
          // Slide wrapping around behind the center jumps immediately without crossing the viewport
          const isWrapping =
            stepCount !== 0 &&
            ((lastDirection === 1 && isRightPeek) ||
              (lastDirection === -1 && isLeftPeek));

          return (
            <motion.div
              key={slide.id}
              initial={false}
              animate={{
                x: getSlideXPercent(offset),
              }}
              transition={
                isWrapping || prefersReducedMotion
                  ? { duration: 0 }
                  : {
                      duration: 0.95,
                      ease: HERO_EASE,
                    }
              }
              style={{
                width: `${centerWidth}%`,
                zIndex: isCenter ? 10 : isWrapping ? 2 : 5,
              }}
              onClick={
                isLeftPeek ? goPrev : isRightPeek ? goNext : undefined
              }
              className={cn(
                "absolute top-0 bottom-0 left-0 overflow-hidden",
                (isLeftPeek || isRightPeek) && "cursor-pointer",
              )}
            >
              <motion.div
                initial={false}
                animate={{
                  scale: isCenter
                    ? canAutoAdvance
                      ? [1.06, 1.0]
                      : 1.0
                    : 1.06,
                }}
                transition={{
                  duration: isCenter ? 1.15 : 0.95,
                  ease: HERO_EASE,
                }}
                className="relative h-full w-full"
              >
                <AppImage
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={slideIdx === 0}
                  loading="eager"
                  sizes={isCenter ? "80vw" : "15vw"}
                  draggable={false}
                  className="pointer-events-none select-none object-cover [-webkit-touch-callout:none] [-webkit-user-drag:none]"
                />
              </motion.div>

              {/* Subtle Dark Tint on Side Peek Panels & Readability Scrim on Center */}
              <div
                aria-hidden="true"
                className={cn(
                  "pointer-events-none absolute inset-0 transition-opacity duration-700",
                  isCenter
                    ? "bg-gradient-to-r from-black/65 via-black/30 to-transparent"
                    : "bg-black/40 hover:bg-black/25",
                )}
              />
            </motion.div>
          );
        })}
      </div>

      {/* Minimal Hero Content Overlay (Left-aligned over left-center area) */}
      <div className="pointer-events-none absolute inset-0 z-20 flex flex-col justify-center px-6 sm:px-12 md:px-[12.5%]">
        <div className="max-w-xl">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeSlide.id}
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -12 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.2 : 0.65,
                ease: HERO_EASE,
              }}
            >
              <h1 className="font-sans text-4xl leading-[0.94] font-extrabold uppercase tracking-[-0.025em] text-white drop-shadow-[0_4px_24px_rgba(0,0,0,0.3)] sm:text-6xl lg:text-7xl xl:text-[5.25rem]">
                THE EVERYDAY
                <br />
                ESSENTIALS.
              </h1>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-white/90 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)] sm:text-base">
                Curated clothing, tailored essentials, footwear, timepieces, and
                everyday carry for modern wardrobes.
              </p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Controls Bar */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-end gap-4 px-4 pb-5 sm:px-8 sm:pb-7">
        {/* Bottom-Center Indicator: SCROLL TO DISCOVER */}
        <a
          href="#lookbook"
          className="pointer-events-auto hidden flex-col items-center gap-2 text-white/90 transition-opacity hover:text-white lg:absolute lg:bottom-7 lg:left-1/2 lg:flex lg:-translate-x-1/2"
        >
          <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium uppercase tracking-[0.22em]">
            SCROLL TO DISCOVER
            <ArrowDown className="h-3 w-3" aria-hidden="true" />
          </span>
          <span className="relative -mb-7 block h-9 w-px overflow-hidden bg-white/30">
            <motion.span
              animate={
                canAutoAdvance
                  ? { y: ["-100%", "100%"] }
                  : { y: "0%" }
              }
              transition={{
                repeat: Infinity,
                duration: 1.8,
                ease: "easeInOut",
              }}
              className="block h-1/2 w-full bg-white"
            />
          </span>
        </a>

        {/* Bottom-Right Carousel Control Pill */}
        <div className="pointer-events-auto flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-3 py-1.5 text-white shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-md sm:gap-3 sm:px-4 sm:py-2">
          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            className="inline-flex items-center gap-1.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-white/90 transition-colors hover:text-white"
          >
            {isPlaying ? (
              <>
                <Pause className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">PAUSE MOTION</span>
              </>
            ) : (
              <>
                <Play className="h-3 w-3" aria-hidden="true" />
                <span className="hidden sm:inline">PLAY MOTION</span>
              </>
            )}
          </button>

          <span aria-hidden="true" className="h-3.5 w-px bg-white/25" />

          <span className="font-mono text-[11px] font-medium tabular-nums text-white/95">
            {String(activeSlideIndex + 1).padStart(2, "0")} /{" "}
            {String(totalSlides).padStart(2, "0")}
          </span>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={goPrev}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/20 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next slide"
              onClick={goNext}
              className="inline-flex h-7 w-7 items-center justify-center rounded-full text-white/85 transition-colors hover:bg-white/20 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
