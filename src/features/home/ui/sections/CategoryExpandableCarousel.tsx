"use client";

import { useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { EditorialLook } from "@/data/looks/looks.data";
import { animationConfig } from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink } from "@/shared/ui";

export interface CategoryExpandableCarouselProps {
  categories: EditorialLook[];
}

interface CarouselProgressBarProps {
  progressScale: number;
  prefersReducedMotion: boolean;
  className?: string;
}

function CarouselProgressBar({
  progressScale,
  prefersReducedMotion,
  className,
}: CarouselProgressBarProps) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div
        className="h-full w-full origin-left bg-fg"
        initial={false}
        animate={{ scaleX: progressScale }}
        transition={{
          duration: prefersReducedMotion
            ? animationConfig.categoryCarousel.reducedDuration
            : animationConfig.categoryCarousel.revealDuration,
          ease: animationConfig.ease.editorial,
        }}
      />
    </div>
  );
}

/**
 * Editorial Expandable Focus Carousel for categories:
 * The focused category expands smoothly on desktop while adjacent cards compress.
 * Supports hover/focus expansion, arrow controls, dot indicators, and touch swipe.
 */
export function CategoryExpandableCarousel({
  categories,
}: CategoryExpandableCarouselProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const isUserScrollingRef = useRef(false);
  const [activeIndex, setActiveIndex] = useState(0);

  if (categories.length === 0) {
    return null;
  }

  const safeActiveIndex = Math.min(activeIndex, categories.length - 1);

  const selectIndex = (nextIndex: number, scrollMobile = false) => {
    const clamped =
      ((nextIndex % categories.length) + categories.length) % categories.length;
    setActiveIndex(clamped);

    if (scrollMobile && cardRefs.current[clamped]) {
      isUserScrollingRef.current = false;
      cardRefs.current[clamped]?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  };

  const handleScroll = () => {
    if (!isUserScrollingRef.current) return;
    const el = trackRef.current;
    if (!el) return;
    // Only sync from scroll position when the track is horizontally scrollable (< lg)
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) return;

    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    const approxIndex = Math.min(
      categories.length - 1,
      Math.round(ratio * (categories.length - 1)),
    );
    setActiveIndex(approxIndex);
  };

  const markUserScrolling = () => {
    isUserScrollingRef.current = true;
  };

  const progressScale = (safeActiveIndex + 1) / categories.length;
  const { categoryCarousel } = animationConfig;

  return (
    <div className="w-full">
      {/* Compact Counter, Progress Hairline & Prev/Next Controls */}
      <div className="flex items-center justify-end gap-4">
        <span className="font-mono text-[11px] font-medium tabular-nums tracking-[0.16em] text-fg-muted">
          {String(safeActiveIndex + 1).padStart(2, "0")} —{" "}
          {String(categories.length).padStart(2, "0")}
        </span>

        <CarouselProgressBar
          progressScale={progressScale}
          prefersReducedMotion={prefersReducedMotion}
          className="hidden h-px w-24 bg-border sm:block"
        />

        <div className="inline-flex items-center gap-1">
          <button
            type="button"
            aria-label="Previous category"
            onClick={() => selectIndex(safeActiveIndex - 1, true)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-fg-muted transition-colors hover:border-border hover:bg-surface hover:text-fg"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next category"
            onClick={() => selectIndex(safeActiveIndex + 1, true)}
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-fg-muted transition-colors hover:border-border hover:bg-surface hover:text-fg"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Expandable Focus Row (Desktop) / Swipeable Carousel (Mobile & Tablet) */}
      <div
        ref={trackRef}
        onScroll={handleScroll}
        onTouchStart={markUserScrolling}
        onPointerDown={markUserScrolling}
        onWheel={markUserScrolling}
        role="region"
        aria-label="Expandable categories carousel"
        className="mt-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-4 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
      >
        {categories.map((category, index) => {
          const isActive = index === safeActiveIndex;
          const indexPrefix = `${String(index + 1).padStart(2, "0")} /`;

          return (
            <motion.div
              key={category.id}
              ref={(node) => {
                cardRefs.current[index] = node;
              }}
              layout={!prefersReducedMotion}
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
              }
              animate={{ opacity: 1, y: 0 }}
              transition={{
                layout: {
                  duration: prefersReducedMotion
                    ? 0
                    : categoryCarousel.layoutDuration,
                  ease: animationConfig.ease.editorial,
                },
                opacity: {
                  duration: prefersReducedMotion
                    ? categoryCarousel.reducedDuration
                    : categoryCarousel.revealDuration,
                  delay: prefersReducedMotion
                    ? 0
                    : index * categoryCarousel.staggerStep,
                },
                y: {
                  duration: prefersReducedMotion
                    ? categoryCarousel.reducedDuration
                    : categoryCarousel.revealDuration,
                  delay: prefersReducedMotion
                    ? 0
                    : index * categoryCarousel.staggerStep,
                  ease: animationConfig.ease.editorial,
                },
              }}
              onMouseEnter={() => setActiveIndex(index)}
              onFocus={() => setActiveIndex(index)}
              className={cn(
                "relative h-[380px] min-w-0 shrink-0 snap-center sm:h-[440px] lg:h-[480px] lg:shrink xl:h-[520px]",
                isActive
                  ? "w-[82%] sm:w-[58%] lg:w-auto lg:flex-[2.2] xl:flex-[2.45]"
                  : "w-[68%] sm:w-[42%] lg:w-auto lg:flex-1",
              )}
            >
              <AppLink
                href={category.href}
                className="group relative block h-full w-full overflow-hidden rounded-2xl bg-surface shadow-sm"
              >
                <AppImage
                  src={category.image.src}
                  alt={category.image.alt}
                  fill
                  sizes={
                    isActive
                      ? "(min-width: 1024px) 42vw, (min-width: 640px) 58vw, 82vw"
                      : "(min-width: 1024px) 18vw, (min-width: 640px) 42vw, 68vw"
                  }
                  className={cn(
                    "object-cover transition-transform duration-700 ease-out",
                    isActive
                      ? "scale-[1.02] group-hover:scale-[1.05]"
                      : "scale-100 group-hover:scale-[1.04]",
                  )}
                />

                {/* Bottom Gradient Scrim */}
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute inset-0 transition-opacity duration-500",
                    isActive
                      ? "bg-gradient-to-t from-black/45 via-black/10 to-transparent"
                      : "bg-gradient-to-t from-black/75 via-black/20 to-transparent",
                  )}
                />

                {/* Card Bottom Metadata */}
                <AnimatePresence mode="wait" initial={false}>
                  {isActive ? (
                    <motion.div
                      key="active-badge"
                      initial={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 10 }
                      }
                      animate={{ opacity: 1, y: 0 }}
                      exit={
                        prefersReducedMotion
                          ? { opacity: 0 }
                          : { opacity: 0, y: 6 }
                      }
                      transition={{
                        duration: prefersReducedMotion
                          ? categoryCarousel.reducedDuration
                          : categoryCarousel.activeBadgeDuration,
                        ease: animationConfig.ease.editorial,
                      }}
                      className="absolute right-4 bottom-4 left-4 max-w-[290px] rounded-xl border border-white/30 bg-white/80 px-4 py-3 text-[#141414] shadow-sm backdrop-blur-md sm:bottom-5 sm:left-5 sm:px-5 sm:py-3.5"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <h3 className="truncate font-sans text-sm font-extrabold uppercase tracking-tight sm:text-base">
                          {indexPrefix} {category.title}
                        </h3>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-0.5 line-clamp-1 font-mono text-[11px] font-medium text-[#141414]/70">
                        {category.tagline}
                      </p>
                    </motion.div>
                  ) : (
                    <motion.div
                      key="inactive-label"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{
                        duration: prefersReducedMotion
                          ? categoryCarousel.reducedDuration
                          : categoryCarousel.labelDuration,
                      }}
                      className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4 sm:p-5"
                    >
                      <h3 className="truncate font-sans text-xs font-bold uppercase tracking-tight text-white sm:text-sm">
                        {indexPrefix} {category.title}
                      </h3>
                      <ArrowRight
                        className="h-3.5 w-3.5 shrink-0 text-white/90 transition-transform duration-300 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </AppLink>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom Progress Indicator + Interactive Dots + Drag Hint */}
      <div className="mt-6">
        <div className="flex items-center gap-3">
          <CarouselProgressBar
            progressScale={progressScale}
            prefersReducedMotion={prefersReducedMotion}
            className="h-[2px] flex-1 bg-border/80"
          />

          <div className="flex items-center gap-1.5">
            {categories.map((category, index) => (
              <button
                key={category.id}
                type="button"
                aria-label={`Focus ${category.title}`}
                aria-pressed={index === safeActiveIndex}
                onClick={() => selectIndex(index, true)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  index === safeActiveIndex
                    ? "w-4 bg-fg"
                    : "w-1.5 bg-border hover:bg-fg-muted",
                )}
              />
            ))}
          </div>
        </div>

        <p className="mt-3 inline-flex items-center gap-2 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-fg-muted">
          <span>DRAG, HOVER OR SWIPE TO EXPLORE</span>
          <ArrowRight className="h-3 w-3" aria-hidden="true" />
        </p>
      </div>
    </div>
  );
}

