"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Heart,
  Minus,
  Plus,
  RotateCw,
  Ruler,
  Search,
  ShoppingBag,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type {
  CategoryRailCollection,
  CategoryRailItem,
} from "@/data/categories/category-rail.data";
import {
  findMatchingVariant,
  getDefaultSelection,
  isOptionValueAvailable,
  resolveVariantPrice,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { useCartStore } from "@/features/cart/model/cart.store";
import { useWishlistStore } from "@/features/wishlist/model/wishlist.store";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import {
  animationConfig,
  HairlineRule,
  Reveal,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/shared/animations";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import {
  AppImage,
  Container,
  Grid,
  ImageMagnifier,
  MediaFrame,
} from "@/shared/ui";
import {
  FlyingHeartConstellation,
  type FlyingHeartData,
} from "./FlyingHeartConstellation";
import { FlyingWaveBag, type FlyingWaveBagData } from "./FlyingWaveBag";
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

/**
 * Vertical 3-number drum quantity spinner (minimum 1).
 * Shows prev, current, and next numbers vertically at once; clicking "-" at 1 removes from cart.
 */
function VerticalQuantitySpinner({
  quantity,
  onDecrement,
  onIncrement,
  onCommitQuantity,
  onRemove,
}: {
  quantity: number;
  onDecrement: () => void;
  onIncrement: () => void;
  onCommitQuantity: (nextQty: number) => void;
  onRemove: () => void;
}) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft !== null ? draft : String(quantity);

  const commitDraft = () => {
    if (draft === null) return;
    const parsed = Number.parseInt(draft, 10);
    setDraft(null);
    if (Number.isNaN(parsed) || parsed < 1) {
      return;
    }
    onCommitQuantity(parsed);
  };

  return (
    <div className="flex items-center gap-2.5">
      <div className="inline-flex h-11 flex-1 items-center justify-between rounded-pill border border-white/20 bg-white/[0.06] px-2">
        <button
          type="button"
          onClick={() => {
            setDraft(null);
            onDecrement();
          }}
          aria-label={
            quantity <= 1 ? "Remove item from bag" : "Decrease quantity"
          }
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white hover:text-neutral-950"
        >
          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          aria-label="Quantity in bag"
          value={displayValue}
          onFocus={(e) => {
            setDraft(String(quantity));
            e.currentTarget.select();
          }}
          onChange={(e) => {
            const digitsOnly = e.target.value.replace(/\D/g, "");
            setDraft(digitsOnly);
          }}
          onBlur={commitDraft}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.currentTarget.blur();
            } else if (e.key === "Escape") {
              setDraft(null);
              e.currentTarget.blur();
            }
          }}
          className="w-12 bg-transparent text-center font-mono text-sm font-semibold text-white tabular-nums outline-none selection:bg-white/25"
        />

        <button
          type="button"
          onClick={() => {
            setDraft(null);
            onIncrement();
          }}
          aria-label="Increase quantity"
          className="flex h-8 w-8 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white hover:text-neutral-950"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <button
        type="button"
        onClick={onRemove}
        aria-label="Remove from bag"
        className="inline-flex h-11 items-center gap-1.5 rounded-pill border border-white/20 bg-transparent px-4 font-mono text-[11px] font-medium uppercase tracking-[0.14em] text-white/80 transition-colors hover:border-white hover:text-white"
      >
        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Remove</span>
      </button>
    </div>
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
  const bagStageRef = useRef<HTMLDivElement>(null);
  const heartBtnRef = useRef<HTMLButtonElement>(null);

  const initialSelection = useMemo(() => {
    if (!product) return {};
    if (item.variantId) {
      const matched = product.variants.find((v) => v.id === item.variantId);
      if (matched) return matched.optionValueIds;
    }
    return getDefaultSelection(product);
  }, [product, item.variantId]);

  const cartItems = useCartStore((state) => state.items);
  const [selectedOptions, setSelectedOptions] =
    useState<Record<string, string>>(initialSelection);
  const [bagPhase, setBagPhase] = useState<BagAnimPhase>("idle");
  const [flyingBag, setFlyingBag] = useState<FlyingWaveBagData | null>(null);
  const [flyingHeart, setFlyingHeart] = useState<FlyingHeartData | null>(null);
  const [inspectMode, setInspectMode] = useState<"3d" | "magnifier">("3d");
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const hasHydrated = useHasHydrated();
  const wishlistIds = useWishlistStore((state) => state.productIds);
  const wishlistItemId = product?.id ?? item.id;
  const wishlisted = hasHydrated && wishlistIds.includes(wishlistItemId);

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

  const activeColorSrc = variantRealImage?.src ?? item.cutoutSrc;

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

  const cartLine = useMemo(() => {
    if (!product || !activeVariant) return undefined;
    return cartItems.find(
      (line) =>
        line.productId === product.id && line.variantId === activeVariant.id,
    );
  }, [cartItems, product, activeVariant]);

  const cartQuantity = cartLine?.quantity ?? 0;

  useEffect(() => {
    return () => {
      for (const id of timersRef.current) {
        window.clearTimeout(id);
      }
    };
  }, []);

  const handleAddToBag = () => {
    if (!product || !activeVariant || !activeVariant.available) return;
    if (cartQuantity > 0) return;

    useCartStore.getState().addItem(product.id, activeVariant.id, 1);

    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];

    setBagPhase("open");
    timersRef.current.push(
      window.setTimeout(() => setBagPhase("dropping"), 360),
      window.setTimeout(() => setBagPhase("added"), 1180),
      window.setTimeout(() => {
        const prefersReducedMotion = window.matchMedia(
          "(prefers-reduced-motion: reduce)",
        ).matches;
        const sourceEl = bagStageRef.current;
        const targetEl = document.querySelector<HTMLElement>(
          '[data-bag-target="true"]',
        );

        if (!prefersReducedMotion && sourceEl && targetEl) {
          const srcRect = sourceEl.getBoundingClientRect();
          const dstRect = targetEl.getBoundingClientRect();
          setFlyingBag({
            id: `${product.id}-${Date.now()}`,
            from: {
              x: srcRect.left + srcRect.width / 2,
              y: srcRect.top + srcRect.height / 2,
            },
            to: {
              x: dstRect.left + dstRect.width / 2,
              y: dstRect.top + dstRect.height / 2,
            },
          });
          setBagPhase("idle");
          return;
        }

        setBagPhase("idle");
        window.dispatchEvent(new CustomEvent("omni:bag-landed"));
      }, 1920),
    );
  };

  const handleIncrementQty = () => {
    if (!product || !activeVariant) return;
    useCartStore
      .getState()
      .updateQuantity(product.id, activeVariant.id, cartQuantity + 1);
  };

  const handleDecrementQty = () => {
    if (!product || !activeVariant) return;
    if (cartQuantity <= 1) {
      useCartStore.getState().removeItem(product.id, activeVariant.id);
    } else {
      useCartStore
        .getState()
        .updateQuantity(product.id, activeVariant.id, cartQuantity - 1);
    }
  };

  const handleRemoveFromBag = () => {
    if (!product || !activeVariant) return;
    useCartStore.getState().removeItem(product.id, activeVariant.id);
  };

  const specRows = product?.attributes ?? [];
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
                  variantKey={variantKey}
                  sizeScale={sizeScale}
                  glbSrc={item.glbSrc}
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
            <div className="w-full max-w-[590px] rounded-lg border border-white/12 bg-[#0a0a0a] p-6 text-white shadow-[0_32px_72px_rgba(0,0,0,0.34)] sm:p-8">
              {/* Top Eyebrow + Stock Badge + Close */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex flex-col gap-2">
                  <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
                    Quick Inspect · Piece {String(index + 1).padStart(2, "0")} ·{" "}
                    {collectionTitle}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em]",
                        activeVariant && !activeVariant.available
                          ? "border-amber-400/25 bg-amber-400/10 text-amber-300"
                          : "border-emerald-400/25 bg-emerald-400/10 text-emerald-400",
                      )}
                    >
                      <span
                        aria-hidden="true"
                        className={cn(
                          "h-1.5 w-1.5 rounded-full",
                          activeVariant && !activeVariant.available
                            ? "bg-amber-400"
                            : "bg-emerald-400",
                        )}
                      />
                      {activeVariant && !activeVariant.available
                        ? "Out of Stock"
                        : "In Stock"}
                    </span>
                    {item.badge && (
                      <span className="inline-flex items-center rounded-pill border border-white/15 bg-white/[0.06] px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white/80">
                        {item.badge}
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-pill border border-white/15 bg-white/[0.06] px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-white/85 transition-colors hover:bg-white hover:text-neutral-950"
                >
                  <span>Close</span>
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>

              {/* Title + Reviews + Price + SKU Row */}
              <div className="mt-4 flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <h2 className="font-sans text-2xl font-semibold tracking-tight text-white sm:text-[26px]">
                    {item.name}
                  </h2>
                  <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                    <p className="font-mono text-lg font-semibold text-white tabular-nums">
                      {formatMoney(
                        resolvedPrice?.price.amountMinor ?? item.priceMinor,
                        {
                          currency:
                            resolvedPrice?.price.currency ?? item.currency,
                        },
                      )}
                    </p>
                    {resolvedPrice?.compareAtPrice && (
                      <p className="font-mono text-xs text-white/45 line-through tabular-nums">
                        {formatMoney(resolvedPrice.compareAtPrice.amountMinor, {
                          currency: resolvedPrice.compareAtPrice.currency,
                        })}
                      </p>
                    )}
                    <span className="font-sans text-[11px] text-white/45">
                      Inclusive of all taxes
                    </span>
                  </div>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-1 pt-0.5">
                  {product?.rating != null && (
                    <span className="inline-flex items-center gap-1 font-sans text-xs font-medium text-white/95 tabular-nums">
                      <Star
                        className="h-3.5 w-3.5 fill-amber-400 text-amber-400"
                        aria-hidden="true"
                      />
                      <span>{product.rating.toFixed(1)}</span>
                      {product.reviewCount != null && (
                        <span className="text-white/50">
                          ({product.reviewCount} reviews)
                        </span>
                      )}
                    </span>
                  )}
                  {activeVariant && (
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-white/50">
                      SKU: {activeVariant.sku}
                    </p>
                  )}
                </div>
              </div>

              {/* Craft / Material Highlight Pills */}
              {(product?.craftNote ||
                (product?.tags && product.tags.length > 0)) && (
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  {product?.craftNote && (
                    <span className="inline-flex items-center gap-1.5 rounded-pill border border-white/12 bg-white/[0.06] px-2.5 py-0.5 font-sans text-[11px] text-white/85">
                      <Check
                        className="h-3 w-3 text-white/60"
                        aria-hidden="true"
                      />
                      {product.craftNote}
                    </span>
                  )}
                  {product?.tags.slice(0, 3).map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-pill border border-white/10 bg-white/[0.04] px-2.5 py-0.5 font-sans text-[11px] text-white/70 capitalize"
                    >
                      <Check
                        className="h-2.5 w-2.5 text-white/50"
                        aria-hidden="true"
                      />
                      {tag.replace(/-/g, " ")}
                    </span>
                  ))}
                </div>
              )}

              {/* Full Editorial Description */}
              <p className="mt-3.5 font-sans text-[13px] leading-relaxed text-white/72">
                {product?.description ??
                  product?.shortDescription ??
                  item.subtitle}
              </p>

              {/* Flexible Specification Grid (1-col for <=2 specs, 2-col for 3+ specs) */}
              {specRows.length > 0 && (
                <div
                  className={cn(
                    "mt-4 grid grid-cols-1 gap-x-6 border-t border-white/10",
                    specRows.length >= 3 && "sm:grid-cols-2",
                  )}
                >
                  {specRows.map((attr) => (
                    <div
                      key={`${attr.group ?? "spec"}-${attr.label}`}
                      className="flex items-baseline justify-between gap-3 border-b border-white/[0.08] py-2.5 text-xs"
                    >
                      <span className="shrink-0 font-sans text-[11px] text-white/45">
                        · {attr.label}
                      </span>
                      <span className="truncate font-sans text-[11.5px] font-medium text-white/95">
                        {attr.value}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {/* Category-Agnostic Variant Selector (pills, swatch, select) */}
              {product && product.optionGroups.length > 0 && (
                <div className="mt-4 space-y-3.5">
                  {product.optionGroups.map((group) => {
                    const selectedVal = group.values.find(
                      (v) => v.id === selectedOptions[group.id],
                    );
                    const isSwatchGroup =
                      group.displayType === "swatch" ||
                      group.values.some((v) => Boolean(v.swatch));
                    const isSelectGroup = group.displayType === "select";

                    return (
                      <div key={group.id}>
                        <div className="mb-2 flex items-center justify-between">
                          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/50">
                            {group.name}
                            {isSwatchGroup && selectedVal ? (
                              <span className="ml-1.5 font-sans text-xs font-medium normal-case tracking-normal text-white/90">
                                : {selectedVal.label}
                              </span>
                            ) : null}
                          </span>
                          {group.id === "size" && (
                            <button
                              type="button"
                              onClick={() => setSizeGuideOpen((prev) => !prev)}
                              className="inline-flex items-center gap-1 font-sans text-[11px] text-white/55 underline underline-offset-4 transition-colors hover:text-white"
                            >
                              <Ruler className="h-3 w-3" aria-hidden="true" />
                              <span>Size Guide</span>
                            </button>
                          )}
                        </div>

                        {isSelectGroup ? (
                          <select
                            aria-label={group.name}
                            value={selectedOptions[group.id] ?? ""}
                            onChange={(e) => {
                              const nextVal = e.target.value;
                              setSelectedOptions((prev) => ({
                                ...prev,
                                [group.id]: nextVal,
                              }));
                            }}
                            className="h-9 w-full rounded-md border border-white/15 bg-white/[0.06] px-3 font-mono text-xs text-white outline-none transition-colors focus:border-white"
                          >
                            {group.values.map((val) => {
                              const isAvail = isOptionValueAvailable(
                                product,
                                selectedOptions,
                                group.id,
                                val.id,
                              );
                              return (
                                <option
                                  key={val.id}
                                  value={val.id}
                                  disabled={!isAvail}
                                  className="bg-[#0a0a0a] text-white"
                                >
                                  {val.label}
                                  {!isAvail ? " (Unavailable)" : ""}
                                </option>
                              );
                            })}
                          </select>
                        ) : (
                          <div className="flex flex-wrap items-center gap-2">
                            {group.values.map((val) => {
                              const isSel =
                                selectedOptions[group.id] === val.id;
                              const isAvail = isOptionValueAvailable(
                                product,
                                selectedOptions,
                                group.id,
                                val.id,
                              );

                              if (isSwatchGroup && val.swatch) {
                                return (
                                  <button
                                    key={val.id}
                                    type="button"
                                    disabled={!isAvail}
                                    aria-label={`${group.name}: ${val.label}${
                                      !isAvail ? " (Unavailable)" : ""
                                    }`}
                                    aria-pressed={isSel}
                                    onClick={() => {
                                      setSelectedOptions((prev) => ({
                                        ...prev,
                                        [group.id]: val.id,
                                      }));
                                    }}
                                    className={cn(
                                      "relative h-7 w-7 rounded-full border border-white/25 transition-transform",
                                      isSel &&
                                        "scale-105 ring-2 ring-white ring-offset-2 ring-offset-[#0a0a0a]",
                                      !isAvail
                                        ? "cursor-not-allowed opacity-30"
                                        : !isSel &&
                                          "opacity-75 hover:opacity-100",
                                    )}
                                    style={{ background: val.swatch }}
                                  />
                                );
                              }

                              return (
                                <button
                                  key={val.id}
                                  type="button"
                                  disabled={!isAvail}
                                  aria-pressed={isSel}
                                  onClick={() => {
                                    setSelectedOptions((prev) => ({
                                      ...prev,
                                      [group.id]: val.id,
                                    }));
                                  }}
                                  className={cn(
                                    "inline-flex h-8 items-center gap-1.5 rounded-md border px-3 font-mono text-[11px] font-medium transition-all",
                                    isSel
                                      ? "border-white bg-white text-neutral-950 shadow-sm"
                                      : "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/45 hover:text-white",
                                    !isAvail &&
                                      "cursor-not-allowed opacity-35 line-through hover:border-white/15",
                                  )}
                                >
                                  <span>{val.label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                        {group.id === "size" && product.fitNote && (
                          <p className="mt-2 font-sans text-[11px] text-white/50">
                            {product.fitNote}
                          </p>
                        )}
                        {group.id === "size" && sizeGuideOpen && (
                          <p className="mt-1.5 rounded-md border border-white/10 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] text-white/75">
                            Chest (in): S 38 · M 40 · L 42 · XL 44 · XXL 46
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Primary Add to Bag / Quantity Spinner + Wishlist */}
              <div className="mt-5 flex items-center gap-2.5">
                <div className="min-w-0 flex-1">
                  {cartQuantity === 0 ? (
                    <button
                      type="button"
                      disabled={activeVariant ? !activeVariant.available : false}
                      onClick={handleAddToBag}
                      className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-pill bg-white px-6 font-mono text-xs font-semibold uppercase tracking-[0.16em] text-neutral-950 transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {activeVariant && !activeVariant.available
                          ? "Out of Stock"
                          : `Add to Bag — ${formatMoney(
                              resolvedPrice?.price.amountMinor ??
                                item.priceMinor,
                              {
                                currency:
                                  resolvedPrice?.price.currency ??
                                  item.currency,
                              },
                            )}`}
                      </span>
                    </button>
                  ) : (
                    <VerticalQuantitySpinner
                      quantity={cartQuantity}
                      onDecrement={handleDecrementQty}
                      onIncrement={handleIncrementQty}
                      onCommitQuantity={(nextQty) => {
                        if (!product || !activeVariant) return;
                        useCartStore
                          .getState()
                          .updateQuantity(
                            product.id,
                            activeVariant.id,
                            nextQty,
                          );
                      }}
                      onRemove={handleRemoveFromBag}
                    />
                  )}
                </div>

                <button
                  ref={heartBtnRef}
                  type="button"
                  aria-label={
                    wishlisted ? "Remove from favourites" : "Save to favourites"
                  }
                  aria-pressed={wishlisted}
                  onClick={() => {
                    const added = useWishlistStore
                      .getState()
                      .toggleItem(wishlistItemId);
                    if (!added) return;

                    const prefersReducedMotion = window.matchMedia(
                      "(prefers-reduced-motion: reduce)",
                    ).matches;
                    const sourceEl = heartBtnRef.current;
                    const targetEl = document.querySelector<HTMLElement>(
                      '[data-wishlist-target="true"]',
                    );

                    if (!prefersReducedMotion && sourceEl && targetEl) {
                      const srcRect = sourceEl.getBoundingClientRect();
                      const dstRect = targetEl.getBoundingClientRect();
                      setFlyingHeart({
                        id: `${wishlistItemId}-${Date.now()}`,
                        from: {
                          x: srcRect.left + srcRect.width / 2,
                          y: srcRect.top + srcRect.height / 2,
                        },
                        to: {
                          x: dstRect.left + dstRect.width / 2,
                          y: dstRect.top + dstRect.height / 2,
                        },
                      });
                      return;
                    }

                    window.dispatchEvent(
                      new CustomEvent("omni:wishlist-landed"),
                    );
                  }}
                  className={cn(
                    "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border transition-colors",
                    wishlisted
                      ? "border-rose-400/60 bg-rose-500/15 text-rose-400"
                      : "border-white/15 bg-white/[0.04] text-white/80 hover:border-white/45 hover:text-white",
                  )}
                >
                  <Heart
                    className={cn("h-4 w-4", wishlisted && "fill-current")}
                    aria-hidden="true"
                  />
                </button>
              </div>

              {/* Assurance Footer */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-x-4 gap-y-1.5 border-t border-white/10 pt-3.5 font-sans text-[11px] text-white/50">
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3 w-3 text-white/45" aria-hidden="true" />
                  Authentic Craft
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3 w-3 text-white/45" aria-hidden="true" />
                  Free Shipping &amp; Easy Exchanges
                </span>
                <span className="inline-flex items-center gap-1">
                  <Check className="h-3 w-3 text-white/45" aria-hidden="true" />
                  Secure Checkout
                </span>
              </div>
            </div>

            {/* 3D OMNI Shopping Bag (appears on Add to Bag, catches 3D garment, closes, & flows to Header Bag) */}
            <div
              ref={bagStageRef}
              className="mt-6 flex min-h-[250px] w-full items-center justify-center xl:absolute xl:top-1/2 xl:-right-44 xl:mt-0 xl:w-auto xl:-translate-y-1/2"
            >
              <Omni3DBagAnimation
                phase={bagPhase}
                productSrc={activeColorSrc}
              />
            </div>
          </div>
        </div>
      </Container>

      {flyingBag && (
        <FlyingWaveBag
          flight={flyingBag}
          onComplete={(id) => {
            setFlyingBag((current) => (current?.id === id ? null : current));
            window.dispatchEvent(new CustomEvent("omni:bag-landed"));
          }}
        />
      )}

      {flyingHeart && (
        <FlyingHeartConstellation
          flight={flyingHeart}
          onComplete={(id) => {
            setFlyingHeart((current) => (current?.id === id ? null : current));
            window.dispatchEvent(new CustomEvent("omni:wishlist-landed"));
          }}
        />
      )}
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
  const batchTimerRef = useRef<number | null>(null);

  const [batchSize, setBatchSize] = useState<5 | 10 | 15>(5);
  const [batchIndex, setBatchIndex] = useState(0);
  const [enterFrom, setEnterFrom] = useState<"right" | "left">("right");
  const [packingDirection, setPackingDirection] = useState<
    "next" | "prev" | null
  >(null);

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [flyingGarment, setFlyingGarment] =
    useState<FlyingGarmentState | null>(null);

  const allItems = collection.items;
  const totalBatches = Math.max(1, Math.ceil(allItems.length / batchSize));
  const safeBatchIndex = Math.min(batchIndex, totalBatches - 1);

  const items = useMemo(() => {
    const start = safeBatchIndex * batchSize;
    return allItems.slice(start, start + batchSize);
  }, [allItems, safeBatchIndex, batchSize]);

  useEffect(() => {
    return () => {
      if (batchTimerRef.current !== null) {
        window.clearTimeout(batchTimerRef.current);
      }
    };
  }, []);

  const triggerBatchTransition = (
    direction: "next" | "prev",
    nextPage: number,
    nextSize?: 5 | 10 | 15,
  ) => {
    if (packingDirection !== null) return;
    setSelectedIndex(null);
    setHoveredIndex(null);
    setFlyingGarment(null);
    setPackingDirection(direction);

    if (batchTimerRef.current !== null) {
      window.clearTimeout(batchTimerRef.current);
    }

    batchTimerRef.current = window.setTimeout(() => {
      if (nextSize !== undefined) {
        setBatchSize(nextSize);
      }
      setEnterFrom(direction === "next" ? "right" : "left");
      setBatchIndex(nextPage);
      setPackingDirection(null);
    }, 950);
  };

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
        <Container className="pt-8 pb-3 sm:pt-10 sm:pb-4">
          <div className="flex flex-col items-center justify-between gap-4 lg:flex-row lg:items-end">
            <div className="text-center lg:flex-1 lg:text-left">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.24em] text-fg-muted">
                {collection.eyebrow}
              </p>
              <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-fg sm:text-4xl">
                {collection.title}
              </h1>
              <p className="mx-auto mt-1.5 max-w-xl text-sm text-fg-muted lg:mx-0">
                {collection.description}
              </p>
            </div>

            {/* Side Batch Size Selector (10 / 20 / 30) & Prev/Next Batch Navigation */}
            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <div className="inline-flex items-center gap-1 rounded-pill border border-border-strong bg-surface-elevated/90 p-1 shadow-sm">
                <span className="px-2 font-mono text-[10px] uppercase tracking-wider text-fg-muted">
                  Show
                </span>
                {([5, 10, 15] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    disabled={packingDirection !== null}
                    onClick={() => {
                      if (size !== batchSize) {
                        triggerBatchTransition("next", 0, size);
                      }
                    }}
                    className={cn(
                      "rounded-pill px-2.5 py-1 font-mono text-[11px] font-medium transition-all",
                      batchSize === size
                        ? "bg-accent text-accent-fg shadow-sm"
                        : "text-fg-muted hover:text-fg",
                    )}
                  >
                    {size}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center gap-1 rounded-pill border border-border-strong bg-surface-elevated/90 p-1 shadow-sm">
                <button
                  type="button"
                  disabled={safeBatchIndex === 0 || packingDirection !== null}
                  onClick={() =>
                    triggerBatchTransition(
                      "prev",
                      Math.max(0, safeBatchIndex - 1),
                    )
                  }
                  aria-label="Previous batch"
                  className="inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-fg transition-colors hover:bg-surface disabled:pointer-events-none disabled:opacity-35"
                >
                  <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <span className="px-1.5 font-mono text-[10px] text-fg-muted tabular-nums">
                  {String(safeBatchIndex + 1).padStart(2, "0")}/
                  {String(totalBatches).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  disabled={
                    safeBatchIndex >= totalBatches - 1 ||
                    packingDirection !== null
                  }
                  onClick={() =>
                    triggerBatchTransition(
                      "next",
                      Math.min(totalBatches - 1, safeBatchIndex + 1),
                    )
                  }
                  aria-label="Next batch"
                  className="inline-flex items-center gap-1 rounded-pill px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider text-fg transition-colors hover:bg-surface disabled:pointer-events-none disabled:opacity-35"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </Container>

        <ThreeHangerRail
          items={items}
          selectedIndex={selectedIndex}
          hoveredIndex={hoveredIndex}
          enterFrom={enterFrom}
          packingDirection={packingDirection}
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
      {/* SECTION 3: Continue Exploring (Related Pieces) */}
      <ContinueExploringSection
        products={products
          .filter(
            (p) => !collection.items.some((item) => item.productSlug === p.slug),
          )
          .slice(0, 4)}
      />
    </div>
  );
}

/**
 * Editorial "Continue Exploring / Related pieces" showcase at the bottom of the Clothing page,
 * without any /products/[slug] navigation links.
 */
function ContinueExploringSection({ products }: { products: Product[] }) {
  if (products.length === 0) return null;

  return (
    <section
      aria-label="Continue exploring"
      className="mt-12 pt-10"
    >
      <Container>
        <HairlineRule className="mb-10" />
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <Reveal>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
                Continue Exploring
              </p>
            </Reveal>
            <TextReveal className="mt-2">
              <h2 className="font-serif text-2xl font-medium tracking-tight text-fg sm:text-3xl">
                Related pieces
              </h2>
            </TextReveal>
          </div>
        </div>

        <Stagger>
          <Grid cols={4}>
            {products.map((product) => {
              const images = product.media.filter((m) => m.type === "image");
              const primaryImage = images[0];
              const secondaryImage = images[1];
              const swatchGroup = product.optionGroups.find(
                (g) => g.displayType === "swatch",
              );

              return (
                <StaggerItem key={product.id}>
                  <article className="group flex h-full flex-col">
                    <div className="relative overflow-hidden rounded-2xl bg-surface">
                      <MediaFrame ratio="4/5" className="bg-surface">
                        {primaryImage && (
                          <AppImage
                            src={primaryImage.src}
                            alt={primaryImage.alt}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className={cn(
                              "object-cover transition-all duration-500 ease-out group-hover:scale-[1.03]",
                              secondaryImage && "group-hover:opacity-0",
                            )}
                          />
                        )}
                        {secondaryImage && (
                          <AppImage
                            src={secondaryImage.src}
                            alt={secondaryImage.alt}
                            fill
                            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            className="object-cover opacity-0 transition-all duration-500 ease-out group-hover:scale-[1.03] group-hover:opacity-100"
                          />
                        )}
                      </MediaFrame>

                      {product.isNew && (
                        <span className="absolute top-3 left-3 rounded-pill bg-neutral-950 px-2.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-white">
                          New
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-1 flex-col justify-between gap-1.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="truncate text-sm font-medium text-fg">
                          {product.name}
                        </h3>
                        <span className="shrink-0 font-mono text-xs font-medium text-fg tabular-nums">
                          {formatMoney(product.basePrice.amountMinor, {
                            currency: product.basePrice.currency,
                          })}
                        </span>
                      </div>

                      <p className="line-clamp-1 text-xs text-fg-muted">
                        {product.shortDescription}
                      </p>

                      {swatchGroup && swatchGroup.values.length > 0 && (
                        <div className="mt-1 flex items-center gap-1.5">
                          {swatchGroup.values.map((val) => (
                            <span
                              key={val.id}
                              title={val.label}
                              className="h-2.5 w-2.5 rounded-full border border-border-strong"
                              style={{
                                backgroundColor: val.swatch ?? "#262626",
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </article>
                </StaggerItem>
              );
            })}
          </Grid>
        </Stagger>
      </Container>
    </section>
  );
}
