"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CategoryRailItem } from "@/data/categories/category-rail.data";
import type { Product } from "@/entities/product/model/product.types";
import { cn } from "@/shared/lib/utils";
import { buildProductReviewsSummary } from "../model/product-reviews";

const REVIEWS_PER_PAGE = 4;
const CARD_FAN_ANGLES = [-5.5, 3.2, -3.6, 4.8] as const;

interface CardOriginOffset {
  x: number;
  y: number;
}

export interface CustomerReviewsShowcaseProps {
  item: CategoryRailItem;
  product?: Product;
  collectionTitle: string;
  eagerReveal?: boolean;
}

function offsetsEqual(a: CardOriginOffset[], b: CardOriginOffset[]): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) {
    if (Math.abs(a[i].x - b[i].x) > 0.5 || Math.abs(a[i].y - b[i].y) > 0.5) {
      return false;
    }
  }
  return true;
}

/**
 * Lazy scroll-gated wrapper:
 * Keeps review data computation, DOM cards, and Motion animations completely unmounted
 * until the user actually scrolls down to the Customer Reviews section.
 */
export function CustomerReviewsShowcase({
  item,
  product,
  collectionTitle,
  eagerReveal = false,
}: CustomerReviewsShowcaseProps) {
  const sentinelRef = useRef<HTMLElement>(null);
  const [hasEnteredView, setHasEnteredView] = useState(eagerReveal);

  useEffect(() => {
    if (hasEnteredView) return;
    const node = sentinelRef.current;
    if (!node) return;

    if (typeof IntersectionObserver === "undefined") {
      const raf = requestAnimationFrame(() => setHasEnteredView(true));
      return () => cancelAnimationFrame(raf);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setHasEnteredView(true);
          observer.disconnect();
        }
      },
      {
        rootMargin: "0px 0px -40px 0px",
        threshold: 0.01,
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasEnteredView]);

  if (!hasEnteredView) {
    return (
      <section
        ref={sentinelRef}
        aria-label="Customer reviews"
        className="mt-12 min-h-[260px] border-t border-border/70 pt-10"
      />
    );
  }

  return (
    <CustomerReviewsContent
      item={item}
      product={product}
      collectionTitle={collectionTitle}
    />
  );
}

/**
 * Choreographed Customer Reviews content (mounts only after scrolling into view):
 * 1. Section fades up smoothly.
 * 2. Left Rating Summary card arrives first (z-20 anchor deck) + GPU scaleX bars.
 * 3. 4 review cards deal straight out from behind the left card into their grid slots.
 * 4. Upper header/filters fade down and lower pagination bar fades up as cards settle.
 */
function CustomerReviewsContent({
  item,
  product,
  collectionTitle,
}: CustomerReviewsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const summarySlotRef = useRef<HTMLDivElement>(null);
  const cardSlotRefs = useRef<Array<HTMLDivElement | null>>([]);

  const [reviewStarFilter, setReviewStarFilter] = useState<number | null>(null);
  const [reviewPage, setReviewPage] = useState(0);
  const [dealGeneration, setDealGeneration] = useState(0);
  const [offsets, setOffsets] = useState<CardOriginOffset[]>([]);

  const reviewsSummary = useMemo(
    () => buildProductReviewsSummary(item, product),
    [item, product],
  );

  const filteredReviews = useMemo(() => {
    if (reviewStarFilter === null) return reviewsSummary.reviews;
    return reviewsSummary.reviews.filter((r) => r.rating === reviewStarFilter);
  }, [reviewsSummary.reviews, reviewStarFilter]);

  const totalReviewPages = Math.max(
    1,
    Math.ceil(filteredReviews.length / REVIEWS_PER_PAGE),
  );
  const safeReviewPage = Math.min(reviewPage, totalReviewPages - 1);

  const visibleReviews = useMemo(
    () =>
      filteredReviews.slice(
        safeReviewPage * REVIEWS_PER_PAGE,
        safeReviewPage * REVIEWS_PER_PAGE + REVIEWS_PER_PAGE,
      ),
    [filteredReviews, safeReviewPage],
  );

  const visibleCount = visibleReviews.length;

  // Measure static grid slot wrappers -> left summary card center (never depends on unstable arrays)
  const measureOffsets = useCallback(() => {
    const summaryEl = summarySlotRef.current;
    if (!summaryEl) return;

    const sRect = summaryEl.getBoundingClientRect();
    const originX = sRect.left + sRect.width / 2;
    const originY = sRect.top + sRect.height / 2;

    const nextOffsets: CardOriginOffset[] = [];
    for (let idx = 0; idx < visibleCount; idx++) {
      const slotEl = cardSlotRefs.current[idx];
      if (!slotEl) {
        nextOffsets.push({ x: -240, y: 0 });
        continue;
      }
      const r = slotEl.getBoundingClientRect();
      nextOffsets.push({
        x: originX - (r.left + r.width / 2),
        y: originY - (r.top + r.height / 2),
      });
    }

    setOffsets((prev) => (offsetsEqual(prev, nextOffsets) ? prev : nextOffsets));
  }, [visibleCount]);

  useLayoutEffect(() => {
    measureOffsets();
  }, [measureOffsets, reviewStarFilter, safeReviewPage, dealGeneration]);

  useEffect(() => {
    const handleResize = () => measureOffsets();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [measureOffsets]);

  const isFirstDeal = dealGeneration === 0;
  const shouldReveal = Boolean(prefersReducedMotion) || offsets.length > 0;
  const cardBaseDelay = isFirstDeal ? 0.42 : 0.04;
  const cardStagger = isFirstDeal ? 0.095 : 0.055;
  const barsDelay = isFirstDeal ? 0.22 : 0.04;
  const headerDelay = isFirstDeal ? 0.92 : 0;
  const paginationDelay = isFirstDeal ? 0.98 : 0;

  const handleFilterChange = (nextFilter: number | null) => {
    if (nextFilter === reviewStarFilter) return;
    setReviewStarFilter(nextFilter);
    setReviewPage(0);
    setDealGeneration((g) => g + 1);
  };

  const handlePageChange = (nextPage: number) => {
    const clamped = Math.max(0, Math.min(totalReviewPages - 1, nextPage));
    if (clamped === safeReviewPage) return;
    setReviewPage(clamped);
    setDealGeneration((g) => g + 1);
  };

  return (
    <motion.section
      aria-label="Customer reviews"
      initial={prefersReducedMotion ? false : { opacity: 0, y: 28 }}
      animate={shouldReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 28 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className="mt-12 overflow-x-clip border-t border-border/70 pt-10"
    >
      {/* Upper Header & Star Filter Pills — fades down after cards arrive */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: -16 }}
        animate={shouldReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: -16 }}
        transition={{
          duration: 0.5,
          delay: prefersReducedMotion ? 0 : headerDelay,
          ease: [0.22, 1, 0.36, 1],
        }}
        className="mb-6 flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-fg-muted">
            Customer Reviews · Verified Feedback
          </p>
          <h2 className="mt-1.5 font-serif text-2xl font-medium tracking-tight text-fg sm:text-3xl">
            What buyers are saying
          </h2>
        </div>

        {/* Star Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleFilterChange(null)}
            className={cn(
              "rounded-pill border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors",
              reviewStarFilter === null
                ? "border-fg bg-fg text-bg"
                : "border-border/80 bg-surface-elevated text-fg-muted hover:border-fg hover:text-fg",
            )}
          >
            All ({reviewsSummary.reviews.length})
          </button>
          {([5, 4, 3] as const).map((stars) => {
            const count = reviewsSummary.reviews.filter(
              (r) => r.rating === stars,
            ).length;
            if (count === 0) return null;
            return (
              <button
                key={stars}
                type="button"
                onClick={() => handleFilterChange(stars)}
                className={cn(
                  "rounded-pill border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors",
                  reviewStarFilter === stars
                    ? "border-fg bg-fg text-bg"
                    : "border-border/80 bg-surface-elevated text-fg-muted hover:border-fg hover:text-fg",
                )}
              >
                {stars}★ ({count})
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Rating Summary & 5★–1★ Breakdown Card (z-20 anchor deck) */}
        <div ref={summarySlotRef} className="relative z-20 lg:col-span-5">
          <motion.div
            initial={
              prefersReducedMotion
                ? false
                : { opacity: 0, y: 24, scale: 0.95 }
            }
            animate={
              shouldReveal
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0, y: 24, scale: 0.95 }
            }
            transition={{
              type: "spring",
              stiffness: 210,
              damping: 26,
              delay: prefersReducedMotion ? 0 : 0.1,
            }}
            className="rounded-2xl border border-border/80 bg-surface-elevated p-6 shadow-[0_18px_48px_rgba(15,15,14,0.06)] sm:p-7"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center rounded-pill border border-border/80 bg-surface px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-fg-muted">
                {collectionTitle}
              </span>
              <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                Verified Reviews
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 className="font-mono text-sm font-semibold uppercase tracking-[0.06em] text-fg">
                  {item.name}
                </h3>
                <p className="mt-0.5 font-mono text-[10.5px] uppercase tracking-[0.16em] text-fg-muted tabular-nums">
                  {reviewsSummary.totalRatings} Total Ratings
                </p>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-pill border border-border/80 bg-surface px-3 py-1">
                <div className="flex items-center gap-0.5" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className={cn(
                        "h-3 w-3",
                        star <= Math.round(reviewsSummary.averageRating)
                          ? "fill-neutral-950 text-neutral-950"
                          : "text-border-strong",
                      )}
                    />
                  ))}
                </div>
                <span className="font-mono text-xs font-semibold text-fg tabular-nums">
                  {reviewsSummary.averageRating.toFixed(1)} / 5
                </span>
              </div>
            </div>

            {/* 5★ to 1★ Rating Distribution Bars (GPU transform scaleX) */}
            <div className="mt-5 space-y-2.5 border-t border-border/70 pt-4">
              {reviewsSummary.breakdown.map((row, rowIdx) => (
                <div
                  key={row.stars}
                  className="grid grid-cols-[28px_1fr_42px] items-center gap-3"
                >
                  <span className="font-mono text-[11px] font-medium text-fg tabular-nums">
                    {row.stars}★
                  </span>
                  <div className="h-2 overflow-hidden rounded-full bg-surface">
                    <motion.div
                      key={`${row.stars}-${reviewStarFilter ?? "all"}`}
                      initial={prefersReducedMotion ? false : { scaleX: 0 }}
                      animate={
                        shouldReveal
                          ? {
                              scaleX: 1,
                              opacity:
                                reviewStarFilter === null ||
                                reviewStarFilter === row.stars
                                  ? 1
                                  : 0.28,
                            }
                          : { scaleX: 0 }
                      }
                      transition={{
                        scaleX: {
                          duration: 0.85,
                          delay: prefersReducedMotion
                            ? 0
                            : barsDelay + rowIdx * 0.09,
                          ease: [0.16, 1, 0.3, 1],
                        },
                        opacity: { duration: 0.28 },
                      }}
                      style={{
                        width: `${row.percentage}%`,
                        transformOrigin: "left center",
                      }}
                      className="h-full rounded-full bg-neutral-950 will-change-transform"
                    />
                  </div>
                  <span className="text-right font-mono text-[11px] text-fg-muted tabular-nums">
                    {row.percentage}%
                  </span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Right: 4 Review Cards dealing straight out from behind the left Summary Card */}
        <div className="relative z-10 flex flex-col gap-4 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {visibleReviews.map((rev, idx) => {
              const origin = offsets[idx] ?? { x: -240, y: 0 };
              const fanAngle = CARD_FAN_ANGLES[idx % CARD_FAN_ANGLES.length];

              return (
                <div
                  key={`${dealGeneration}-${rev.id}`}
                  ref={(el) => {
                    cardSlotRefs.current[idx] = el;
                  }}
                  className="h-full"
                >
                  <motion.article
                    initial={
                      prefersReducedMotion
                        ? false
                        : {
                            x: origin.x,
                            y: origin.y,
                            scale: 0.42,
                            rotate: fanAngle,
                            opacity: 0,
                          }
                    }
                    animate={
                      shouldReveal
                        ? {
                            x: 0,
                            y: 0,
                            scale: 1,
                            rotate: 0,
                            opacity: 1,
                          }
                        : {
                            x: origin.x,
                            y: origin.y,
                            scale: 0.42,
                            rotate: fanAngle,
                            opacity: 0,
                          }
                    }
                    transition={{
                      type: "spring",
                      stiffness: isFirstDeal ? 165 : 220,
                      damping: isFirstDeal ? 21 : 24,
                      mass: 0.9,
                      delay: prefersReducedMotion
                        ? 0
                        : cardBaseDelay + idx * cardStagger,
                    }}
                    className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-surface-elevated/95 p-5 shadow-[0_12px_32px_rgba(15,15,14,0.04)] will-change-transform"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <div
                          className="flex items-center gap-0.5"
                          aria-label={`${rev.rating} out of 5 stars`}
                        >
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star
                              key={star}
                              className={cn(
                                "h-3 w-3",
                                star <= rev.rating
                                  ? "fill-neutral-950 text-neutral-950"
                                  : "text-border-strong",
                              )}
                              aria-hidden="true"
                            />
                          ))}
                        </div>
                        {rev.purchasedVariant && (
                          <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-fg-muted">
                            {rev.purchasedVariant}
                          </span>
                        )}
                      </div>

                      <p className="mt-3 text-[13px] leading-relaxed text-fg">
                        &ldquo;{rev.quote}&rdquo;
                      </p>
                    </div>

                    <div className="mt-4 flex items-center gap-2.5 border-t border-border/60 pt-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-neutral-950 font-mono text-[10px] font-semibold text-white">
                        {rev.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-fg">
                          {rev.reviewerName}
                        </p>
                        <p className="truncate font-mono text-[9.5px] uppercase tracking-[0.12em] text-fg-muted">
                          {rev.location} ·{" "}
                          {rev.verified ? "Verified Buyer" : "Customer"}
                        </p>
                      </div>
                    </div>
                  </motion.article>
                </div>
              );
            })}
          </div>

          {/* Lower Review Pagination Bar — fades up after cards arrive */}
          {totalReviewPages > 1 && (
            <motion.div
              initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
              animate={
                shouldReveal ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
              }
              transition={{
                duration: 0.48,
                delay: prefersReducedMotion ? 0 : paginationDelay,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center justify-between rounded-xl border border-border/70 bg-surface-elevated/60 px-4 py-2.5"
            >
              <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-fg-muted tabular-nums">
                Showing {safeReviewPage * REVIEWS_PER_PAGE + 1}–
                {Math.min(
                  (safeReviewPage + 1) * REVIEWS_PER_PAGE,
                  filteredReviews.length,
                )}{" "}
                of {filteredReviews.length} reviews
              </span>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safeReviewPage === 0}
                  onClick={() => handlePageChange(safeReviewPage - 1)}
                  aria-label="Previous reviews page"
                  className="inline-flex h-7 items-center gap-1 rounded-pill border border-border/80 bg-bg px-2.5 font-mono text-[10px] uppercase tracking-wider text-fg transition-colors hover:border-fg disabled:pointer-events-none disabled:opacity-35"
                >
                  <ChevronLeft className="h-3 w-3" aria-hidden="true" />
                  <span>Prev</span>
                </button>
                <span className="px-1.5 font-mono text-[10.5px] text-fg-muted tabular-nums">
                  {String(safeReviewPage + 1).padStart(2, "0")}/
                  {String(totalReviewPages).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  disabled={safeReviewPage >= totalReviewPages - 1}
                  onClick={() => handlePageChange(safeReviewPage + 1)}
                  aria-label="Next reviews page"
                  className="inline-flex h-7 items-center gap-1 rounded-pill border border-border/80 bg-bg px-2.5 font-mono text-[10px] uppercase tracking-wider text-fg transition-colors hover:border-fg disabled:pointer-events-none disabled:opacity-35"
                >
                  <span>Next</span>
                  <ChevronRight className="h-3 w-3" aria-hidden="true" />
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </motion.section>
  );
}
