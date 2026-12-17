"use client";

import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import {
  AnimatePresence,
  motion,
  useScroll,
  useTransform,
} from "motion/react";
import type { Product } from "@/entities/product/model/product.types";
import {
  animationConfig,
  HairlineRule,
  MagneticInteraction,
} from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, MediaFrame } from "@/shared/ui";

export interface FeaturedIndexShowcaseProps {
  products: Product[];
}

interface CraftChapter {
  id: string;
  tag: string;
  title: string;
  summary: string;
  origin: string;
  spec: string;
  href: string;
  image: {
    src: string;
    alt: string;
  };
  secondaryImage?: {
    src: string;
    alt: string;
  };
}

const CRAFT_CHAPTERS: CraftChapter[] = [
  {
    id: "craft-flax",
    tag: "Apparel · Provenance",
    title: "European Flax Linen",
    summary:
      "Heavyweight 220 GSM Normandy flax garment-washed for lived-in drape and finished with natural corozo nut buttons.",
    origin: "Normandy, FR",
    spec: "220 GSM",
    href: "/products/linen-overshirt",
    image: {
      src: "/media/studio/products/linen-overshirt/detail.webp",
      alt: "Close-up of 220 GSM European flax linen weave and corozo button",
    },
    secondaryImage: {
      src: "/media/studio/categories/apparel.webp",
      alt: "Breathable natural-fiber linen apparel archive",
    },
  },
  {
    id: "craft-pampore",
    tag: "Pantry · Harvest",
    title: "Cold-Milled Pampore Chili",
    summary:
      "Sun-dried heirloom Kashmiri pods stone-ground in small batches at low temperature to preserve deep crimson aromatics.",
    origin: "Pampore, IN",
    spec: "1,500 SHU",
    href: "/products/kashmiri-chili-masala",
    image: {
      src: "/media/studio/products/kashmiri-chili-masala/poster.webp",
      alt: "Cold-milled single-origin Kashmiri chili texture",
    },
    secondaryImage: {
      src: "/media/studio/categories/pantry.webp",
      alt: "Single-origin pantry spices in airtight glass and kraft",
    },
  },
  {
    id: "craft-stoneware",
    tag: "Objects · Kiln",
    title: "High-Fired Matte Stoneware",
    summary:
      "Wheel-thrown iron-rich clay fired to 1,260°C for natural heat retention, paired with a precision spout and walnut lid.",
    origin: "1,260°C Kiln",
    spec: "650 ml",
    href: "/products/ceramic-pourover-kettle",
    image: {
      src: "/media/studio/products/ceramic-pourover-kettle/angle.webp",
      alt: "Stoneware pour-over kettle spout and walnut lid detail",
    },
    secondaryImage: {
      src: "/media/studio/categories/objects.webp",
      alt: "Minimalist stoneware and pour-over home objects",
    },
  },
  {
    id: "craft-canvas-walnut",
    tag: "Carry & Table · Hardware",
    title: "Dry-Waxed Canvas & Walnut",
    summary:
      "18 oz water-repellent Japanese cotton canvas with espresso bridle leather alongside lathe-turned American walnut.",
    origin: "18 oz · Solid Wood",
    spec: "Small Batch",
    href: "/products/canvas-tote",
    image: {
      src: "/media/studio/categories/objects.webp",
      alt: "Tactile studio objects and natural materials",
    },
    secondaryImage: {
      src: "/media/studio/products/walnut-pepper-mill/angle.webp",
      alt: "Turned walnut and brushed brass spice mill detail",
    },
  },
];

/**
 * Interactive Craft & Provenance Index + Signature Stage.
 * Preserves the exact Curated Index layout while focusing on materials,
 * origin, and craft stories rather than repeating orbital product cards.
 */
export function FeaturedIndexShowcase({
  products,
}: FeaturedIndexShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isStageHovered, setIsStageHovered] = useState(false);

  const { scrollYProgress } = useScroll({
    target: stageContainerRef,
    offset: ["start end", "end start"],
  });
  const stageParallaxY = useTransform(
    scrollYProgress,
    [0, 1],
    prefersReducedMotion ? [0, 0] : [-14, 14],
  );

  if (products.length === 0) return null;

  const activeChapter = CRAFT_CHAPTERS[activeIndex] ?? CRAFT_CHAPTERS[0]!;
  const displayImage =
    isStageHovered && activeChapter.secondaryImage
      ? activeChapter.secondaryImage
      : activeChapter.image;

  return (
    <div
      ref={stageContainerRef}
      className="mt-6 grid items-start gap-8 border-t border-border/80 pt-10 lg:grid-cols-12 lg:gap-12"
    >
      {/* Mobile Quick-Switch Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
        {CRAFT_CHAPTERS.map((chapter, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={chapter.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={cn(
                "relative shrink-0 rounded-pill px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors",
                isActive ? "text-accent-fg" : "bg-surface text-fg-muted",
              )}
            >
              {isActive && (
                <motion.span
                  layoutId="featured-mobile-pill"
                  transition={animationConfig.spring.pill}
                  className="absolute inset-0 rounded-pill bg-accent"
                />
              )}
              <span className="relative z-10">
                {String(index + 1).padStart(2, "0")} ·{" "}
                {chapter.title.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Left: Live Upright Material & Craft Stage */}
      <div className="lg:sticky lg:top-24 lg:col-span-5">
        <div
          onMouseEnter={() => setIsStageHovered(true)}
          onMouseLeave={() => setIsStageHovered(false)}
          className="group relative"
        >
          <AppLink href={activeChapter.href} className="block">
            <MediaFrame
              ratio="4/5"
              className="relative overflow-hidden rounded-2xl bg-surface"
            >
              <motion.div
                style={{ y: stageParallaxY }}
                className="relative h-full w-full scale-[1.05]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={`${activeChapter.id}-${displayImage.src}`}
                    initial={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: 14, scale: 1.03 }
                    }
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={
                      prefersReducedMotion
                        ? { opacity: 0 }
                        : { opacity: 0, y: -10, scale: 0.985 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.25 : 0.72,
                      ease: animationConfig.ease.editorial,
                    }}
                    className="relative h-full w-full"
                  >
                    <AppImage
                      src={displayImage.src}
                      alt={displayImage.alt}
                      fill
                      sizes="(max-width: 1024px) 100vw, 40vw"
                      className="transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </motion.div>
                </AnimatePresence>
              </motion.div>

              {/* Top Editorial Index Overlay */}
              <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
                <span className="rounded-pill bg-bg/85 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-fg backdrop-blur-sm">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(CRAFT_CHAPTERS.length).padStart(2, "0")}
                </span>
                <span className="rounded-pill bg-accent/90 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent-fg backdrop-blur-sm">
                  {activeChapter.origin}
                </span>
              </div>

              {/* Bottom-Right Floating Explore Pill */}
              <div className="pointer-events-none absolute right-4 bottom-4 hidden sm:block">
                <MagneticInteraction strength={0.18}>
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent/92 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-accent-fg shadow-md backdrop-blur-sm transition-transform duration-300 group-hover:-translate-y-0.5">
                    Explore Craft
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </MagneticInteraction>
              </div>
            </MediaFrame>
          </AppLink>

          {/* Animated Stage Caption */}
          <div className="mt-4 flex items-start justify-between gap-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeChapter.id}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
                }
                transition={{
                  duration: 0.28,
                  ease: animationConfig.ease.editorial,
                }}
                className="min-w-0 flex-1"
              >
                <p className="font-mono text-[11px] uppercase tracking-widest text-fg-muted">
                  {activeChapter.tag}
                </p>
                <AppLink
                  href={activeChapter.href}
                  className="mt-1 block font-serif text-2xl font-medium text-fg underline-offset-4 hover:underline"
                >
                  {activeChapter.title}
                </AppLink>
                <p className="mt-1 line-clamp-2 text-xs text-fg-muted">
                  {activeChapter.summary}
                </p>
              </motion.div>
            </AnimatePresence>

            <div className="shrink-0 text-right">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeChapter.id}
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                  }
                  animate={{ opacity: 1, y: 0 }}
                  exit={
                    prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, y: -6 }
                  }
                  transition={{ duration: 0.22 }}
                  className="inline-block font-mono text-sm font-medium text-fg tabular-nums"
                >
                  {activeChapter.spec}
                </motion.span>
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Interactive Craft & Provenance Index */}
      <div className="lg:col-span-7">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">
            Craft & Provenance Index
          </p>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted/75 lg:inline">
            Hover to read · Click to explore piece
          </span>
        </div>
        <HairlineRule className="mb-2" />

        <div className="divide-y divide-border/80 border-b border-border/80">
          {CRAFT_CHAPTERS.map((chapter, index) => {
            const isActive = index === activeIndex;

            return (
              <motion.div
                key={chapter.id}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={animationConfig.viewport}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.45,
                  delay: prefersReducedMotion ? 0 : index * 0.06,
                  ease: animationConfig.ease.editorial,
                }}
                onMouseEnter={() => setActiveIndex(index)}
                onFocus={() => setActiveIndex(index)}
                className="relative"
              >
                {isActive && (
                  <motion.div
                    layoutId="curated-index-active-bg"
                    transition={animationConfig.spring.pill}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl bg-surface/90"
                  />
                )}
                {isActive && (
                  <motion.div
                    layoutId="curated-index-active-bar"
                    transition={animationConfig.spring.pill}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 bottom-3 left-0 w-0.5 rounded-full bg-accent"
                  />
                )}

                <AppLink
                  href={chapter.href}
                  className="group relative z-10 flex items-center gap-3.5 px-3 py-4 sm:gap-6 sm:px-5 sm:py-5"
                >
                  <span
                    className={cn(
                      "w-6 shrink-0 font-mono text-xs tabular-nums transition-colors duration-200",
                      isActive ? "font-semibold text-fg" : "text-fg-muted",
                    )}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>

                  <div
                    className={cn(
                      "relative h-20 w-16 shrink-0 overflow-hidden rounded-xl bg-surface transition-all duration-300",
                      isActive
                        ? "ring-1 ring-accent/35 shadow-sm"
                        : "opacity-85 group-hover:opacity-100",
                    )}
                  >
                    <AppImage
                      src={chapter.image.src}
                      alt={chapter.image.alt}
                      fill
                      sizes="64px"
                      className={cn(
                        "transition-transform duration-500 ease-out",
                        isActive ? "scale-[1.05]" : "group-hover:scale-[1.03]",
                      )}
                    />
                  </div>

                  <div className="min-w-0 flex-1">
                    <h3
                      className={cn(
                        "truncate font-serif text-lg font-medium transition-transform duration-300 sm:text-xl",
                        isActive
                          ? "translate-x-1 text-fg"
                          : "text-fg/85 group-hover:text-fg",
                      )}
                    >
                      {chapter.title}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                      {chapter.summary}
                    </p>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-medium text-fg tabular-nums">
                      {chapter.spec}
                    </p>
                    <p
                      className={cn(
                        "mt-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider transition-all duration-300",
                        isActive
                          ? "translate-x-0.5 font-medium text-fg"
                          : "text-fg-muted group-hover:text-fg",
                      )}
                    >
                      {isActive ? "Explore" : "Read"}
                      <span
                        aria-hidden="true"
                        className={cn(
                          "inline-block transition-transform duration-300",
                          isActive ? "translate-x-1" : "group-hover:translate-x-0.5",
                        )}
                      >
                        →
                      </span>
                    </p>
                  </div>
                </AppLink>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
