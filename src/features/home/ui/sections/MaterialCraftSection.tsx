"use client";

import { useRef, useState } from "react";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { MaterialCraftConfig } from "@/features/home/model/homepage.types";
import { animationConfig } from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink } from "@/shared/ui";

export interface MaterialCraftSectionProps {
  config: MaterialCraftConfig;
}

interface DepartmentCardItem {
  id: string;
  index: string;
  title: string;
  countLabel: string;
  href: string;
  image: {
    src: string;
    alt: string;
  };
}

const DEPARTMENT_CARDS: DepartmentCardItem[] = [
  {
    id: "electronics",
    index: "01 /",
    title: "ELECTRONICS",
    countLabel: "42 Items",
    href: "/#lookbook",
    image: {
      src: "/media/studio/banners/hero-studio-tech.webp",
      alt: "Modern dual-monitor creator desk setup with studio speaker and mechanical keyboard",
    },
  },
  {
    id: "masalas-pantry",
    index: "02 /",
    title: "MASALAS & PANTRY",
    countLabel: "28 Items",
    href: "/products/kashmiri-chili-masala",
    image: {
      src: "/media/studio/categories/pantry.webp",
      alt: "Single-origin whole spices and ceramic bowls on natural timber",
    },
  },
  {
    id: "furniture",
    index: "03 /",
    title: "FURNITURE",
    countLabel: "18 Items",
    href: "/#lookbook",
    image: {
      src: "/media/studio/banners/hero-furniture.webp",
      alt: "Bright Scandinavian living room with upholstered sofa, armchairs, and pale timber flooring",
    },
  },
  {
    id: "apparel",
    index: "04 /",
    title: "APPAREL",
    countLabel: "34 Items",
    href: "/products/linen-overshirt",
    image: {
      src: "/media/studio/categories/apparel.webp",
      alt: "European linen and merino knitwear on minimal garment rack",
    },
  },
  {
    id: "home-goods",
    index: "05 /",
    title: "HOME GOODS",
    countLabel: "22 Items",
    href: "/products/ceramic-pourover-kettle",
    image: {
      src: "/media/studio/categories/objects.webp",
      alt: "High-fired stoneware vessels and matte home objects",
    },
  },
];

/**
 * Editorial "EXPLORE CATEGORIES." Expandable Focus Carousel.
 * The focused category expands smoothly to take more space while adjacent cards compress.
 * Supports hover/focus expansion on desktop, arrow controls, and drag/swipe on touch devices.
 */
export function MaterialCraftSection({ config }: MaterialCraftSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const trackRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);

  const selectIndex = (nextIndex: number, scrollMobile = false) => {
    const clamped =
      ((nextIndex % DEPARTMENT_CARDS.length) + DEPARTMENT_CARDS.length) %
      DEPARTMENT_CARDS.length;
    setActiveIndex(clamped);

    if (scrollMobile && cardRefs.current[clamped]) {
      cardRefs.current[clamped]?.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "nearest",
        inline: "center",
      });
    }
  };

  const handleScroll = () => {
    const el = trackRef.current;
    if (!el) return;
    // Only sync from scroll position when the track is actually horizontally scrollable (< lg)
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 4) return;

    const ratio = Math.min(1, Math.max(0, el.scrollLeft / maxScroll));
    const approxIndex = Math.min(
      DEPARTMENT_CARDS.length - 1,
      Math.round(ratio * (DEPARTMENT_CARDS.length - 1)),
    );
    setActiveIndex(approxIndex);
  };

  const progressFraction = (activeIndex + 1) / DEPARTMENT_CARDS.length;
  const progressWidthPct = Math.round(progressFraction * 100);

  return (
    <section
      id={config.id}
      aria-label="Explore categories"
      className="overflow-x-clip border-t border-border/70 bg-bg py-14 sm:py-20"
    >
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* Header Row */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.5,
            ease: animationConfig.ease.editorial,
          }}
          className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between"
        >
          <h2 className="font-sans text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-4xl lg:text-5xl">
            EXPLORE CATEGORIES.
          </h2>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[11px] font-medium tabular-nums tracking-[0.16em] text-fg-muted">
              {String(activeIndex + 1).padStart(2, "0")} —{" "}
              {String(DEPARTMENT_CARDS.length).padStart(2, "0")}
            </span>

            {/* Top Hairline Progress */}
            <div className="hidden h-px w-24 overflow-hidden bg-border sm:block">
              <motion.div
                className="h-full bg-fg"
                initial={false}
                animate={{ width: `${progressWidthPct}%` }}
                transition={{
                  duration: prefersReducedMotion ? 0.1 : 0.45,
                  ease: animationConfig.ease.editorial,
                }}
              />
            </div>

            <div className="inline-flex items-center gap-1">
              <button
                type="button"
                aria-label="Previous category"
                onClick={() => selectIndex(activeIndex - 1, true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-fg-muted transition-colors hover:border-border hover:bg-surface hover:text-fg"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next category"
                onClick={() => selectIndex(activeIndex + 1, true)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-transparent text-fg-muted transition-colors hover:border-border hover:bg-surface hover:text-fg"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>

        {/* Expandable Focus Row (Desktop) / Swipeable Carousel (Mobile & Tablet) */}
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="mt-8 flex snap-x snap-mandatory gap-3.5 overflow-x-auto pb-2 [scrollbar-width:none] sm:gap-4 lg:overflow-visible lg:pb-0 [&::-webkit-scrollbar]:hidden"
        >
          {DEPARTMENT_CARDS.map((dept, index) => {
            const isActive = index === activeIndex;

            return (
              <motion.div
                key={dept.id}
                ref={(node) => {
                  cardRefs.current[index] = node;
                }}
                layout={!prefersReducedMotion}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={animationConfig.viewport}
                transition={{
                  layout: {
                    duration: prefersReducedMotion ? 0 : 0.65,
                    ease: animationConfig.ease.editorial,
                  },
                  opacity: {
                    duration: prefersReducedMotion ? 0.15 : 0.48,
                    delay: prefersReducedMotion ? 0 : index * 0.05,
                  },
                  y: {
                    duration: prefersReducedMotion ? 0.15 : 0.48,
                    delay: prefersReducedMotion ? 0 : index * 0.05,
                    ease: animationConfig.ease.editorial,
                  },
                }}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                className={cn(
                  "relative h-[380px] shrink-0 snap-center sm:h-[440px] lg:h-[480px] lg:shrink xl:h-[520px]",
                  isActive
                    ? "w-[82%] sm:w-[58%] lg:w-auto lg:flex-[2.45]"
                    : "w-[68%] sm:w-[42%] lg:w-auto lg:flex-1",
                )}
              >
                <AppLink
                  href={dept.href}
                  className="group relative block h-full w-full overflow-hidden rounded-2xl bg-surface shadow-sm"
                >
                  <AppImage
                    src={dept.image.src}
                    alt={dept.image.alt}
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
                          duration: prefersReducedMotion ? 0.1 : 0.28,
                          ease: animationConfig.ease.editorial,
                        }}
                        className="absolute bottom-4 left-4 right-4 max-w-[280px] rounded-xl border border-white/30 bg-white/80 px-4 py-3 text-[#141414] shadow-sm backdrop-blur-md sm:bottom-5 sm:left-5 sm:px-5 sm:py-3.5"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <h3 className="truncate font-sans text-sm font-extrabold uppercase tracking-tight sm:text-base">
                            {dept.index} {dept.title}
                          </h3>
                          <ArrowRight
                            className="h-4 w-4 shrink-0 transition-transform duration-300 group-hover:translate-x-1"
                            aria-hidden="true"
                          />
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] font-medium text-[#141414]/70">
                          {dept.countLabel}
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="inactive-label"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{
                          duration: prefersReducedMotion ? 0.1 : 0.22,
                        }}
                        className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-2 p-4 sm:p-5"
                      >
                        <h3 className="truncate font-sans text-xs font-bold uppercase tracking-tight text-white sm:text-sm">
                          {dept.index} {dept.title}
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
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.45,
            delay: prefersReducedMotion ? 0 : 0.18,
            ease: animationConfig.ease.editorial,
          }}
          className="mt-6"
        >
          <div className="flex items-center gap-3">
            <div className="h-[2px] flex-1 overflow-hidden bg-border/80">
              <motion.div
                className="h-full bg-fg"
                initial={false}
                animate={{ width: `${progressWidthPct}%` }}
                transition={{
                  duration: prefersReducedMotion ? 0.1 : 0.45,
                  ease: animationConfig.ease.editorial,
                }}
              />
            </div>

            <div className="flex items-center gap-1.5">
              {DEPARTMENT_CARDS.map((dept, index) => (
                <button
                  key={dept.id}
                  type="button"
                  aria-label={`Focus ${dept.title}`}
                  onClick={() => selectIndex(index, true)}
                  className={cn(
                    "h-1.5 rounded-full transition-all duration-300",
                    index === activeIndex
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
        </motion.div>
      </div>
    </section>
  );
}
