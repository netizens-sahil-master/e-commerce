"use client";

import { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  ShoppingBag,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { productsData } from "@/data/products/products.data";
import {
  findMatchingVariant,
  getDefaultSelection,
  resolveVariantPrice,
} from "@/entities/product/model/product.selectors";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import { ROUTES } from "@/shared/config/routes";
import { useCartStore } from "@/features/cart/model/cart.store";
import type { HeroSectionConfig } from "@/features/home/model/homepage.types";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { normalizeIndex } from "@/shared/lib/carousel";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink } from "@/shared/ui";

export interface HeroSectionProps {
  config: HeroSectionConfig;
}

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  sceneTitle: string;
  productSlugs: string[];
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: "slide-01",
    src: "/media/studio/banners/hero-slide-01.webp",
    alt: "Tailored camel wool coat in sunlit concrete architectural courtyard",
    sceneTitle: "Tailored Outerwear & Apparel — Shop the Scene",
    productSlugs: ["linen-overshirt", "canvas-tote"],
  },
  {
    id: "slide-02",
    src: "/media/studio/banners/hero-slide-03.webp",
    alt: "Close-up of tailored camel wool coat lapel and horn button on warm timber table",
    sceneTitle: "Tailored Wool Coats & Details — Shop the Scene",
    productSlugs: ["woolen-jacket", "linen-overshirt"],
  },
  {
    id: "slide-03",
    src: "/media/studio/banners/hero-slide-02.webp",
    alt: "Man in tailored brown wool overcoat and knit sweater carrying a leather weekender bag on a city street",
    sceneTitle: "City Tailoring & Travel Carry — Shop the Scene",
    productSlugs: ["multi-color-shirt", "canvas-tote"],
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
  const addedSlugTimerRef = useRef<number | null>(null);
  const [stepCount, setStepCount] = useState(0);
  const [lastDirection, setLastDirection] = useState<1 | -1>(1);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isTabVisible, setIsTabVisible] = useState(true);
  const [isHeroInView, setIsHeroInView] = useState(true);
  const [sceneModalOpen, setSceneModalOpen] = useState(false);
  const [addedSlug, setAddedSlug] = useState<string | null>(null);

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
    if (!el || !isLgDesktop || sceneModalOpen) return;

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
  }, [isLgDesktop, prefersReducedMotion, sceneModalOpen]);

  const totalSlides = HERO_SLIDES.length;
  const activeSlideIndex = normalizeIndex(stepCount, totalSlides);
  const activeSlide = HERO_SLIDES[activeSlideIndex] ?? HERO_SLIDES[0]!;

  const canAutoAdvance =
    isPlaying &&
    !prefersReducedMotion &&
    !sceneModalOpen &&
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

  const sceneProducts = productsData.filter((p) =>
    activeSlide.productSlugs.includes(p.slug),
  );

  useEffect(() => {
    return () => {
      if (addedSlugTimerRef.current !== null) {
        window.clearTimeout(addedSlugTimerRef.current);
        addedSlugTimerRef.current = null;
      }
    };
  }, []);

  const handleQuickAddSceneProduct = (slug: string) => {
    const product = productsData.find((p) => p.slug === slug);
    if (!product) return;
    const sel = getDefaultSelection(product);
    const variant = findMatchingVariant(product, sel) ?? product.variants[0];
    if (!variant || !variant.available) return;
    useCartStore.getState().addItem(product.id, variant.id, 1, ROUTES.home);
    setAddedSlug(slug);
    if (addedSlugTimerRef.current !== null) {
      window.clearTimeout(addedSlugTimerRef.current);
    }
    addedSlugTimerRef.current = window.setTimeout(() => {
      setAddedSlug((curr) => (curr === slug ? null : curr));
      addedSlugTimerRef.current = null;
    }, 1500);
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
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex items-end justify-between gap-4 px-4 pb-5 sm:px-8 sm:pb-7">
        {/* Bottom-Left Floating Pill: Now Playing / Shop the Scene */}
        <button
          type="button"
          onClick={() => setSceneModalOpen(true)}
          className="pointer-events-auto group flex max-w-[290px] items-center gap-3 rounded-2xl border border-white/25 bg-white/15 p-2 pr-4 text-left text-white shadow-[0_8px_32px_rgba(0,0,0,0.2)] backdrop-blur-md transition-all duration-300 hover:bg-white/22 sm:max-w-sm"
        >
          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-white/20">
            <AppImage
              src={activeSlide.src}
              alt={activeSlide.alt}
              fill
              sizes="48px"
              draggable={false}
              className="pointer-events-none select-none object-cover transition-transform duration-500 group-hover:scale-105 [-webkit-touch-callout:none] [-webkit-user-drag:none]"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[10px] font-medium tracking-wide text-white/75">
              Now playing:
            </p>
            <p className="truncate text-xs font-medium text-white">
              {activeSlide.sceneTitle}
            </p>
          </div>
        </button>

        {/* Bottom-Center Indicator: SCROLL TO DISCOVER */}
        <a
          href="#lookbook"
          className="pointer-events-auto hidden flex-col items-center gap-2 text-white/90 transition-opacity hover:text-white lg:flex"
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

      {/* Quick-Shop the Scene Modal */}
      <AnimatePresence>
        {sceneModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-4 backdrop-blur-sm sm:items-center"
            onClick={() => setSceneModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12, scale: 0.98 }}
              transition={{ duration: 0.3, ease: HERO_EASE }}
              onClick={(e) => e.stopPropagation()}
              role="dialog"
              aria-modal="true"
              aria-label="Shop the scene"
              className="w-full max-w-lg overflow-hidden rounded-2xl border border-border bg-bg p-5 text-fg shadow-2xl"
            >
              <div className="flex items-start justify-between gap-4 border-b border-border pb-4">
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
                    Scene {String(activeSlideIndex + 1).padStart(2, "0")} · Featured Pieces
                  </p>
                  <h2 className="mt-1 font-serif text-xl font-medium text-fg">
                    {activeSlide.sceneTitle.replace(" — Shop the Scene", "")}
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Close shop the scene"
                  onClick={() => setSceneModalOpen(false)}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-border text-fg-muted hover:text-fg"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3">
                {sceneProducts.map((product) => {
                  const img = getPrimaryImage(product);
                  const defVariant =
                    findMatchingVariant(product, getDefaultSelection(product)) ??
                    product.variants[0];
                  const price = resolveVariantPrice(product, defVariant);
                  const isAdded = addedSlug === product.slug;

                  return (
                    <div
                      key={product.id}
                      className="flex items-center gap-4 rounded-xl border border-border/80 bg-surface p-3"
                    >
                      <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-bg">
                        {img && (
                          <AppImage
                            src={img.src}
                            alt={img.alt}
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <AppLink
                          href={`/products/${product.slug}`}
                          onClick={() => setSceneModalOpen(false)}
                          className="inline-flex items-center gap-1 font-serif text-base font-medium text-fg hover:underline"
                        >
                          <span className="truncate">{product.name}</span>
                          <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
                        </AppLink>
                        <p className="mt-0.5 font-mono text-xs text-fg-muted tabular-nums">
                          {formatMoney(price.price.amountMinor, {
                            currency: price.price.currency,
                          })}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleQuickAddSceneProduct(product.slug)}
                        className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-accent px-3.5 py-2 text-xs font-medium text-accent-fg transition-opacity hover:opacity-90"
                      >
                        {isAdded ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
