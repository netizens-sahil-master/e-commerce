"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowUpRight, Check, RotateCw, Search, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  CategoryRailCollection,
  CategoryRailItem,
} from "@/data/categories/category-rail.data";
import {
  findMatchingVariant,
  getDefaultSelection,
  resolveVariantPrice,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { useCartStore } from "@/features/cart/model/cart.store";
import { animationConfig } from "@/shared/animations";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, Container, ImageMagnifier } from "@/shared/ui";
import { ThreeBagDrop, type BagAnimPhase } from "./ThreeBagDrop";
import { ThreeHangerRail } from "./ThreeHangerRail";
import { ThreeInspectModel } from "./ThreeInspectModel";

export interface CategoryRailExperienceProps {
  collection: CategoryRailCollection;
  products: Product[];
}

/**
 * Wrapper for the real Three.js 3D OMNI Shopping Bag + 3D Garment drop stage.
 */
function Omni3DBagAnimation({
  phase,
  productSrc,
}: {
  phase: BagAnimPhase;
  productSrc: string;
}) {
  return (
    <AnimatePresence>
      {phase !== "idle" && (
        <motion.div
          key="omni-3d-bag-stage"
          initial={{ opacity: 0, scale: 0.84, y: 18 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.86, y: 14 }}
          transition={{
            duration: 0.28,
            ease: animationConfig.ease.editorial,
          }}
          className="relative flex flex-col items-center justify-center"
        >
          <ThreeBagDrop phase={phase} productSrc={productSrc} />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

interface QuickInspectShowcaseProps {
  item: CategoryRailItem;
  index: number;
  collectionTitle: string;
  product?: Product;
  hideStageImage?: boolean;
  stageRef?: React.RefObject<HTMLDivElement | null>;
  onClose: () => void;
}

/**
 * Dedicated Quick-Inspect Section shown when clicking a garment on the 3D hanger rail:
 * - Left: Crisp product visual with thumbnail switcher & subtle 3D pointer tilt.
 * - Right: Dark #0a0a0a editorial Quick-Inspect card with specs, variants, and 3D OMNI Bag throw.
 */
function QuickInspectShowcase({
  item,
  index,
  collectionTitle,
  product,
  hideStageImage = false,
  stageRef,
  onClose,
}: QuickInspectShowcaseProps) {
  const timersRef = useRef<number[]>([]);

  const initialSelection = useMemo(() => {
    if (!product) return {};
    if (item.variantId) {
      const matched = product.variants.find((v) => v.id === item.variantId);
      if (matched) return matched.optionValueIds;
    }
    return getDefaultSelection(product);
  }, [product, item.variantId]);

  const [selectedOptions, setSelectedOptions] =
    useState<Record<string, string>>(initialSelection);
  const [bagPhase, setBagPhase] = useState<BagAnimPhase>("idle");
  const [added, setAdded] = useState(false);
  const [inspectMode, setInspectMode] = useState<"3d" | "magnifier">("3d");

  // Build gallery thumbnails from product image media + rail cutout
  const galleryImages = useMemo(() => {
    const imgs: { id: string; src: string; alt: string }[] = [
      { id: "rail-cutout", src: item.cutoutSrc, alt: item.alt },
    ];
    if (product) {
      for (const m of product.media) {
        if (m.type === "image" && m.src !== item.cutoutSrc) {
          imgs.push({ id: m.id, src: m.src, alt: m.alt });
        }
      }
    }
    return imgs.slice(0, 4);
  }, [item, product]);

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const activeVariant = useMemo(() => {
    if (!product) return undefined;
    return (
      findMatchingVariant(product, selectedOptions) ??
      (item.variantId
        ? product.variants.find((v) => v.id === item.variantId)
        : undefined) ??
      product.variants[0]
    );
  }, [product, selectedOptions, item.variantId]);

  // Resolve real studio image matching the currently selected colour/variant
  const variantRealImage = useMemo(() => {
    if (product && activeVariant?.mediaId) {
      const matchedMedia = product.media.find(
        (m) => m.id === activeVariant.mediaId && m.type === "image",
      );
      if (matchedMedia) {
        return {
          id: matchedMedia.id,
          src: matchedMedia.src,
          alt: matchedMedia.alt,
        };
      }
    }
    return galleryImages[activeImageIdx] ?? galleryImages[0];
  }, [product, activeVariant, galleryImages, activeImageIdx]);

  const activeColorSrc = useMemo(() => {
    if (selectedOptions.colour === "sand") {
      return "/media/studio/products/linen-overshirt/cutout-sand.webp";
    }
    if (selectedOptions.colour === "black") {
      return "/media/studio/products/linen-overshirt/cutout.webp";
    }
    return item.cutoutSrc;
  }, [selectedOptions.colour, item.cutoutSrc]);

  const sizeScale =
    selectedOptions.size === "m"
      ? 0.96
      : selectedOptions.size === "xl"
        ? 1.05
        : 1;

  const variantKey = `${activeVariant?.id ?? item.id}-${JSON.stringify(selectedOptions)}`;

  const resolvedPrice = product
    ? resolveVariantPrice(product, activeVariant)
    : undefined;

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const handleAddToBag = () => {
    if (!product || !activeVariant || !activeVariant.available) return;

    useCartStore.getState().addItem(product.id, activeVariant.id, 1);
    setAdded(true);

    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];

    setBagPhase("open");
    timersRef.current.push(
      window.setTimeout(() => setBagPhase("dropping"), 360),
      window.setTimeout(() => setBagPhase("added"), 1180),
      window.setTimeout(() => setBagPhase("idle"), 2550),
    );
  };

  const specRows = product?.attributes.slice(0, 3) ?? [];
  const currentMagnifierImage =
    activeImageIdx > 0
      ? (galleryImages[activeImageIdx] ?? variantRealImage)
      : variantRealImage;

  return (
    <motion.section
      key="quick-inspect-section"
      aria-label="Product quick inspect showcase"
      initial={{ opacity: 0, y: 28, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.98 }}
      transition={{
        type: "spring",
        stiffness: 210,
        damping: 26,
      }}
      className="relative w-full py-6 sm:py-10"
    >
      <Container>
        {/* Main Quick-Inspect Layout: 360° 3D / Real Fabric Magnifier | Dark Editorial Card | 3D OMNI Bag */}
        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left: Transparent 360° 3D Model OR Real Image Optical Magnifier */}
          <div className="flex flex-col items-center justify-center lg:col-span-6">
            <div
              ref={stageRef}
              className="relative flex h-[340px] w-[280px] items-center justify-center sm:h-[390px] sm:w-[330px] lg:h-[420px] lg:w-[360px]"
            >
              {hideStageImage ? null : inspectMode === "3d" ? (
                <ThreeInspectModel
                  colorSrc={activeColorSrc}
                  isGlb={Boolean(item.glbSrc)}
                  variantKey={variantKey}
                  sizeScale={sizeScale}
                />
              ) : (
                <motion.div
                  key="real-magnifier-view"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.22 }}
                  className="w-[260px] sm:w-[310px]"
                >
                  <ImageMagnifier
                    src={currentMagnifierImage.src}
                    alt={currentMagnifierImage.alt}
                    priority
                    className="bg-transparent"
                  />
                </motion.div>
              )}
            </div>

            {/* Studio floor shadow (no box/background around the 3D garment) */}
            <div
              aria-hidden="true"
              className="mt-1 h-3 w-44 rounded-full bg-neutral-950/12 blur-md sm:w-56"
            />

            {/* Magnifier Toggle & Real Image Thumbnails */}
            <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
              <button
                type="button"
                onClick={() =>
                  setInspectMode((prev) =>
                    prev === "3d" ? "magnifier" : "3d",
                  )
                }
                className={cn(
                  "inline-flex items-center gap-2 rounded-pill border px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-[0.14em] shadow-sm transition-all",
                  inspectMode === "magnifier"
                    ? "border-accent bg-accent text-accent-fg"
                    : "border-border-strong bg-surface-elevated text-fg hover:border-fg",
                )}
              >
                {inspectMode === "3d" ? (
                  <>
                    <Search className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Inspect Real Fabric</span>
                  </>
                ) : (
                  <>
                    <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Back to 360° 3D</span>
                  </>
                )}
              </button>

              {inspectMode === "magnifier" && galleryImages.length > 1 && (
                <div className="flex items-center gap-1.5 rounded-pill border border-border bg-surface-elevated/90 px-2 py-1 shadow-sm">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      aria-label={`View real photo ${idx + 1}`}
                      className={cn(
                        "relative h-8 w-8 overflow-hidden rounded-full border transition-all",
                        activeImageIdx === idx
                          ? "border-fg ring-1 ring-fg"
                          : "border-transparent opacity-65 hover:opacity-100",
                      )}
                    >
                      <AppImage
                        src={img.src}
                        alt={img.alt}
                        fill
                        sizes="32px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
              {inspectMode === "3d"
                ? "Drag to rotate 360° · Click magnifier for real fabric zoom"
                : "Hover photo to magnify fabric weave · Click zoom icon for full view"}
            </p>
          </div>

          {/* Right: Dark #0a0a0a Editorial Quick-Inspect Card */}
          <div className="relative flex flex-col items-center lg:col-span-6 lg:items-start">
            <div className="w-full max-w-[430px] rounded-2xl border border-white/10 bg-[#0a0a0a] p-6 text-white shadow-[0_28px_64px_rgba(0,0,0,0.28)] sm:p-7">
              <div className="flex items-start justify-between gap-4">
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/55">
                  Quick Inspect · Piece {String(index + 1).padStart(2, "0")} ·{" "}
                  {collectionTitle}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="shrink-0 rounded-pill border border-white/15 bg-white px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-neutral-950 transition-opacity hover:opacity-90"
                >
                  Close
                </button>
              </div>

              <h2 className="mt-3 font-sans text-2xl font-semibold tracking-tight text-white">
                {item.name}
              </h2>
              <p className="mt-1 font-mono text-base font-medium text-white/90 tabular-nums">
                {formatMoney(
                  resolvedPrice?.price.amountMinor ?? item.priceMinor,
                  {
                    currency: resolvedPrice?.price.currency ?? item.currency,
                  },
                )}
              </p>

              <p className="mt-3 text-xs leading-relaxed text-white/70">
                {product?.shortDescription ?? item.subtitle}
              </p>

              {/* Spec Rows */}
              {specRows.length > 0 && (
                <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
                  {specRows.map((attr) => (
                    <div
                      key={`${attr.group}-${attr.label}`}
                      className="flex items-center justify-between py-2.5 text-xs"
                    >
                      <span className="font-mono text-[11px] text-white/55">
                        {attr.label}
                      </span>
                      <span className="font-mono text-[11px] font-medium text-white">
                        {attr.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Quick Variant Selector */}
              {product && product.optionGroups.length > 0 && (
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  {product.optionGroups.map((group) => (
                    <div key={group.id} className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-white/50">
                        {group.name}:
                      </span>
                      {group.values.map((val) => {
                        const isSel = selectedOptions[group.id] === val.id;
                        return (
                          <button
                            key={val.id}
                            type="button"
                            onClick={() => {
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [group.id]: val.id,
                              }));
                              setAdded(false);
                            }}
                            className={cn(
                              "inline-flex h-6 items-center gap-1 rounded-pill border px-2 font-mono text-[10px] transition-all",
                              isSel
                                ? "border-white bg-white text-neutral-950"
                                : "border-white/20 bg-transparent text-white/80 hover:border-white/60",
                            )}
                          >
                            {val.swatch && (
                              <span
                                aria-hidden="true"
                                className="h-2 w-2 rounded-full border border-white/30"
                                style={{ backgroundColor: val.swatch }}
                              />
                            )}
                            <span>{val.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                </div>
              )}

              {/* Primary White Add-to-Bag + View Full Details */}
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  disabled={activeVariant ? !activeVariant.available : false}
                  onClick={handleAddToBag}
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-pill bg-white px-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-neutral-950 transition-opacity hover:opacity-90 disabled:opacity-40"
                >
                  {added ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Added to Bag</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Add to Bag</span>
                    </>
                  )}
                </button>

                <AppLink
                  href={`/products/${item.productSlug}`}
                  className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-pill border border-white/20 bg-transparent px-5 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white/90 transition-colors hover:border-white/60 hover:text-white"
                >
                  <span>View Full Details</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </AppLink>
              </div>
            </div>

            {/* 3D OMNI Shopping Bag (appears on Add to Bag, catches 3D garment, closes, & fades out) */}
            <div className="mt-6 flex min-h-[250px] w-full items-center justify-center xl:absolute xl:top-1/2 xl:-right-48 xl:mt-0 xl:w-auto xl:-translate-y-1/2">
              <Omni3DBagAnimation
                phase={bagPhase}
                productSrc={activeColorSrc}
              />
            </div>
          </div>
        </div>
      </Container>
    </motion.section>
  );
}

interface FlyingGarmentState {
  id: string;
  src: string;
  alt: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

/**
 * Interactive 3D Clothing Hanger Rail Experience:
 * Section 1 (Always visible): 3D Circular Hanger Rail (hover turns front, click selects).
 * Section 2 (Always below): Default "Select a garment" prompt, or Quick-Inspect Showcase
 * where a flying copy of the clicked garment slowly & smoothly travels from its exact hanger
 * position to Section 2's garment stage.
 */
export function CategoryRailExperience({
  collection,
  products,
}: CategoryRailExperienceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const inspectSectionRef = useRef<HTMLDivElement>(null);
  const stageTargetRef = useRef<HTMLDivElement>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [flyingGarment, setFlyingGarment] =
    useState<FlyingGarmentState | null>(null);

  const items = collection.items;

  const productBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of products) {
      map.set(product.slug, product);
    }
    return map;
  }, [products]);

  const stepSelection = useCallback(
    (delta: number) => {
      setSelectedIndex((prev) => {
        if (prev === null) return 0;
        return Math.max(0, Math.min(items.length - 1, prev + delta));
      });
      setFlyingGarment(null);
    },
    [items.length],
  );

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedIndex(null);
        setFlyingGarment(null);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        stepSelection(1);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        stepSelection(-1);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedIndex, stepSelection]);

  const handleSelectGarment = (
    index: number,
    origin?: { x: number; y: number },
  ) => {
    const clickedItem = items[index];
    const cRect = containerRef.current?.getBoundingClientRect();
    const startPoint =
      origin && cRect
        ? {
            x: origin.x - cRect.left,
            y: origin.y - cRect.top,
          }
        : {
            x: window.innerWidth / 2,
            y: 280,
          };

    setSelectedIndex(index);
    setHoveredIndex(null);

    // Measure exact container-relative destination after Section 2 mounts (scroll-independent!)
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        const curCRect = containerRef.current?.getBoundingClientRect();
        const sRect = stageTargetRef.current?.getBoundingClientRect();
        const targetPoint =
          curCRect && sRect
            ? {
                x: sRect.left - curCRect.left + sRect.width / 2,
                y: sRect.top - curCRect.top + sRect.height / 2,
              }
            : {
                x: window.innerWidth * 0.35,
                y: 820,
              };

        if (clickedItem) {
          setFlyingGarment({
            id: `${clickedItem.id}-${Date.now()}`,
            src: clickedItem.cutoutSrc,
            alt: clickedItem.alt,
            from: startPoint,
            to: targetPoint,
          });
        }

        window.setTimeout(() => {
          inspectSectionRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
        }, 120);
      });
    });
  };

  const selectedItem =
    selectedIndex !== null ? items[selectedIndex] : undefined;
  const hoveredItem =
    hoveredIndex !== null ? items[hoveredIndex] : undefined;

  return (
    <div
      ref={containerRef}
      className="relative min-h-[calc(100vh-4rem)] overflow-x-hidden bg-bg pb-20"
    >
      {/* SECTION 1: Always-Visible 3D Hanger Rail */}
      <section aria-label="Clothing hanger rail">
        <Container className="pt-8 pb-3 text-center sm:pt-10 sm:pb-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-fg-muted">
            {collection.eyebrow}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-fg sm:text-4xl">
            {collection.title}
          </h1>
          <p className="mx-auto mt-1.5 max-w-xl text-sm text-fg-muted">
            {collection.description}
          </p>
        </Container>

        <ThreeHangerRail
          items={items}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          onHoverChange={setHoveredIndex}
          onSelect={handleSelectGarment}
        />

        {/* Minimal Hovered Product Name & Price */}
        <Container className="mt-2 min-h-[64px] text-center">
          <AnimatePresence mode="wait">
            {hoveredItem ? (
              <motion.div
                key={`hover-${hoveredItem.id}`}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.16 }}
                className="mx-auto max-w-md"
              >
                <p className="text-base font-medium text-fg">
                  {hoveredItem.name}
                </p>
                <p className="mt-0.5 font-mono text-xs text-fg-muted tabular-nums">
                  {formatMoney(hoveredItem.priceMinor, {
                    currency: hoveredItem.currency,
                  })}{" "}
                  · Click to inspect below
                </p>
              </motion.div>
            ) : (
              <motion.p
                key="idle-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="pt-2 font-mono text-[10px] uppercase tracking-[0.22em] text-fg-muted"
              >
                Hover to preview front · Click any garment to bring it below
              </motion.p>
            )}
          </AnimatePresence>
        </Container>
      </section>

      {/* Container-Relative Flying Garment Copy (scroll-independent, always lands on exact stage center) */}
      <AnimatePresence>
        {flyingGarment && (
          <motion.div
            key={flyingGarment.id}
            initial={{
              x: flyingGarment.from.x - 155,
              y: flyingGarment.from.y - 185,
              scale: 0.72,
              rotate: -6,
              opacity: 0.95,
            }}
            animate={{
              x: [
                flyingGarment.from.x - 155,
                (flyingGarment.from.x + flyingGarment.to.x) / 2 - 155,
                flyingGarment.to.x - 155,
              ],
              y: [
                flyingGarment.from.y - 185,
                Math.min(flyingGarment.from.y, flyingGarment.to.y) - 90,
                flyingGarment.to.y - 185,
              ],
              scale: [0.72, 0.9, 1],
              rotate: [-6, 3, 0],
              opacity: 1,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: 1.2,
              times: [0, 0.45, 1],
              ease: [0.22, 1, 0.36, 1],
            }}
            onAnimationComplete={() => setFlyingGarment(null)}
            className="pointer-events-none absolute top-0 left-0 z-50 h-[370px] w-[310px]"
          >
            <AppImage
              src={flyingGarment.src}
              alt={flyingGarment.alt}
              fill
              sizes="310px"
              className="object-contain drop-shadow-[0_32px_48px_rgba(15,15,14,0.28)]"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECTION 2: Dedicated Quick-Inspect Section Below the Rail */}
      <div
        ref={inspectSectionRef}
        className="mt-6 border-t border-border/70 pt-6"
      >
        {selectedItem && selectedIndex !== null ? (
          <QuickInspectShowcase
            key={`inspect-${selectedItem.id}`}
            item={selectedItem}
            index={selectedIndex}
            collectionTitle={collection.title}
            product={productBySlug.get(selectedItem.productSlug)}
            hideStageImage={flyingGarment !== null}
            stageRef={stageTargetRef}
            onClose={() => {
              setSelectedIndex(null);
              setHoveredIndex(null);
              setFlyingGarment(null);
            }}
          />
        ) : (
          <motion.section
            key="inspect-empty-prompt"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="py-12 sm:py-16"
          >
            <Container>
              <div className="mx-auto max-w-2xl rounded-2xl border border-dashed border-border-strong/70 bg-surface/40 px-6 py-12 text-center">
                <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fg-muted">
                  Quick Inspect · Studio Stage
                </p>
                <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight text-fg">
                  Select a garment above to view details here
                </h2>
                <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-fg-muted sm:text-sm">
                  Hover any piece on the hanger rail to turn it forward, then
                  click to bring it down into this studio stage for full
                  inspection and bag drop.
                </p>
              </div>
            </Container>
          </motion.section>
        )}
      </div>
    </div>
  );
}
