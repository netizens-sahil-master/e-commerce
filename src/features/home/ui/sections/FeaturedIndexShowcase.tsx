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
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import {
  animationConfig,
  HairlineRule,
  MagneticInteraction,
} from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, MediaFrame } from "@/shared/ui";

export interface FeaturedIndexShowcaseProps {
  products: Product[];
}

/**
 * Interactive editorial stage + Curated Index list.
 * Hovering or focusing any index row glides the layoutId highlight and morphs
 * the upright signature stage with scroll-linked depth and swatch previewing.
 */
export function FeaturedIndexShowcase({
  products,
}: FeaturedIndexShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isStageHovered, setIsStageHovered] = useState(false);
  const [selectedMediaIdByProduct, setSelectedMediaIdByProduct] = useState<
    Record<string, string>
  >({});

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

  const activeProduct = products[activeIndex] ?? products[0]!;
  const primaryImage = getPrimaryImage(activeProduct);
  const secondaryImage = activeProduct.media.find(
    (m) => m.type === "image" && m.id !== primaryImage?.id,
  );
  const overrideMediaId = selectedMediaIdByProduct[activeProduct.id];
  const overrideImage = overrideMediaId
    ? activeProduct.media.find(
        (m) => m.id === overrideMediaId && m.type === "image",
      )
    : undefined;

  const displayImage =
    overrideImage ??
    (isStageHovered && secondaryImage ? secondaryImage : primaryImage);

  const swatchGroup = activeProduct.optionGroups.find(
    (group) => group.displayType === "swatch",
  );

  return (
    <div
      ref={stageContainerRef}
      className="mt-14 grid items-start gap-8 border-t border-border/80 pt-10 lg:grid-cols-12 lg:gap-12"
    >
      {/* Mobile Quick-Switch Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 lg:hidden">
        {products.map((product, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={product.id}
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
                {product.name.split(" ")[0]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Left: Live Upright Signature Stage */}
      <div className="lg:sticky lg:top-24 lg:col-span-5">
        <div
          onMouseEnter={() => setIsStageHovered(true)}
          onMouseLeave={() => setIsStageHovered(false)}
          className="group relative"
        >
          <AppLink href={`/products/${activeProduct.slug}`} className="block">
            <MediaFrame
              ratio="4/5"
              className="relative overflow-hidden rounded-2xl bg-surface"
            >
              <motion.div
                style={{ y: stageParallaxY }}
                className="relative h-full w-full scale-[1.05]"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {displayImage && (
                    <motion.div
                      key={`${activeProduct.id}-${displayImage.id}`}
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
                        duration: prefersReducedMotion ? 0.15 : 0.42,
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
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Top Editorial Index Overlay */}
              <div className="pointer-events-none absolute inset-x-4 top-4 flex items-center justify-between">
                <span className="rounded-pill bg-bg/85 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.2em] text-fg backdrop-blur-sm">
                  {String(activeIndex + 1).padStart(2, "0")} /{" "}
                  {String(products.length).padStart(2, "0")}
                </span>
                {activeProduct.isNew && (
                  <span className="rounded-pill bg-accent/90 px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-accent-fg backdrop-blur-sm">
                    New
                  </span>
                )}
              </div>

              {/* Bottom-Right Floating Inspect Pill */}
              <div className="pointer-events-none absolute bottom-4 right-4 hidden sm:block">
                <MagneticInteraction strength={0.18}>
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-accent/92 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-accent-fg shadow-md backdrop-blur-sm transition-transform duration-300 group-hover:-translate-y-0.5">
                    Inspect Piece
                    <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </span>
                </MagneticInteraction>
              </div>
            </MediaFrame>
          </AppLink>

          {/* Animated Stage Caption + Swatch Preview */}
          <div className="mt-4 flex items-start justify-between gap-4">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeProduct.id}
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
                  Signature Piece
                </p>
                <AppLink
                  href={`/products/${activeProduct.slug}`}
                  className="mt-1 block font-serif text-2xl font-medium text-fg underline-offset-4 hover:underline"
                >
                  {activeProduct.name}
                </AppLink>
                {activeProduct.shortDescription && (
                  <p className="mt-1 line-clamp-1 text-xs text-fg-muted">
                    {activeProduct.shortDescription}
                  </p>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="shrink-0 text-right">
              <AnimatePresence mode="wait" initial={false}>
                <motion.span
                  key={activeProduct.id}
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
                  {formatMoney(activeProduct.basePrice.amountMinor, {
                    currency: activeProduct.basePrice.currency,
                  })}
                </motion.span>
              </AnimatePresence>

              {swatchGroup && swatchGroup.values.length > 0 && (
                <div className="mt-2 flex items-center justify-end gap-1.5">
                  {swatchGroup.values.map((val) => {
                    const matchedMediaId = activeProduct.variants.find(
                      (v) =>
                        v.optionValueIds[swatchGroup.id] === val.id &&
                        Boolean(v.mediaId),
                    )?.mediaId;
                    const isSelectedSwatch =
                      Boolean(matchedMediaId) &&
                      selectedMediaIdByProduct[activeProduct.id] ===
                        matchedMediaId;
                    return (
                      <button
                        key={val.id}
                        type="button"
                        aria-label={`Preview ${activeProduct.name} in ${val.label}`}
                        onMouseEnter={() => {
                          if (matchedMediaId) {
                            setSelectedMediaIdByProduct((prev) => ({
                              ...prev,
                              [activeProduct.id]: matchedMediaId,
                            }));
                          }
                        }}
                        onClick={() => {
                          if (matchedMediaId) {
                            setSelectedMediaIdByProduct((prev) => ({
                              ...prev,
                              [activeProduct.id]: matchedMediaId,
                            }));
                          }
                        }}
                        className={cn(
                          "h-4 w-4 rounded-full border transition-transform hover:scale-110",
                          isSelectedSwatch
                            ? "border-accent ring-2 ring-accent/35 ring-offset-1 ring-offset-bg"
                            : "border-border",
                        )}
                        style={{
                          backgroundColor: val.swatch ?? "#1c1b18",
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Right: Interactive Curated Index */}
      <div className="lg:col-span-7">
        <div className="mb-3 flex items-center justify-between gap-4">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">
            Curated Index
          </p>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted/75 lg:inline">
            Hover to preview · Click to open
          </span>
        </div>
        <HairlineRule className="mb-2" />

        <div className="divide-y divide-border/80 border-b border-border/80">
          {products.map((product, index) => {
            const thumb = getPrimaryImage(product);
            const isActive = index === activeIndex;

            return (
              <motion.div
                key={product.id}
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
                    className="pointer-events-none absolute bottom-3 left-0 top-3 w-0.5 rounded-full bg-accent"
                  />
                )}

                <AppLink
                  href={`/products/${product.slug}`}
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
                    {thumb && (
                      <AppImage
                        src={thumb.src}
                        alt={thumb.alt}
                        fill
                        sizes="64px"
                        className={cn(
                          "transition-transform duration-500 ease-out",
                          isActive ? "scale-[1.05]" : "group-hover:scale-[1.03]",
                        )}
                      />
                    )}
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
                      {product.name}
                    </h3>
                    {product.shortDescription && (
                      <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                        {product.shortDescription}
                      </p>
                    )}
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="font-mono text-sm font-medium text-fg tabular-nums">
                      {formatMoney(product.basePrice.amountMinor, {
                        currency: product.basePrice.currency,
                      })}
                    </p>
                    <p
                      className={cn(
                        "mt-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider transition-all duration-300",
                        isActive
                          ? "translate-x-0.5 text-fg font-medium"
                          : "text-fg-muted group-hover:text-fg",
                      )}
                    >
                      {isActive ? "Inspect" : "Select"}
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
