"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Star } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { CategoryRailItem } from "@/data/categories/category-rail.data";
import type { Product } from "@/entities/product/model/product.types";
import { cn } from "@/shared/lib/utils";
import { StarRating } from "@/shared/ui";
import { buildProductReviewsSummary } from "../model/product-reviews";

const REVIEWS_PER_PAGE = 4;
const REVIEW_FILTER_STARS = [5, 4, 3] as const;
const EDITORIAL_EASE = [0.22, 1, 0.36, 1] as const;

export interface CustomerReviewsShowcaseProps {
  item: CategoryRailItem;
  product?: Product;
  collectionTitle: string;
  eagerReveal?: boolean;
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
  const isRevealed = hasEnteredView || eagerReveal;

  useEffect(() => {
    if (isRevealed) return;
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
        rootMargin: "0px 0px -100px 0px",
        threshold: 0.12,
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [isRevealed]);

  if (!isRevealed) {
    return (
      <section
        ref={sentinelRef}
        aria-label="Customer reviews"
        className="mt-16 min-h-[320px] border-t border-border/70 pt-12 sm:mt-24"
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
 * 1. Section & header fade up calmly in place.
 * 2. Left Rating Summary card rises smoothly + GPU scaleX distribution bars fill in.
 * 3. Each review card fades up gently from its own position with an unhurried stagger.
 * 4. Pagination bar settles in softly below.
 */
function CustomerReviewsContent({
  item,
  product,
  collectionTitle,
}: CustomerReviewsShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();

  const [reviewStarFilter, setReviewStarFilter] = useState<number | null>(null);
  const [reviewPage, setReviewPage] = useState(0);
  const [dealGeneration, setDealGeneration] = useState(0);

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

  const isFirstReveal = dealGeneration === 0;
  const cardDuration = isFirstReveal ? 0.85 : 0.6;
  const cardBaseDelay = isFirstReveal ? 0.2 : 0.04;
  const cardStagger = isFirstReveal ? 0.14 : 0.08;
  const barsDelay = isFirstReveal ? 0.26 : 0.06;
  const headerDelay = isFirstReveal ? 0.06 : 0;
  const paginationDelay = isFirstReveal ? 0.72 : 0.28;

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
      initial={prefersReducedMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, ease: EDITORIAL_EASE }}
      className="mt-16 overflow-x-clip border-t border-border/70 pt-12 sm:mt-24"
    >
      {/* Upper Header & Star Filter Pills — calm in-place fade up */}
      <motion.div
        initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: 0.7,
          delay: prefersReducedMotion ? 0 : headerDelay,
          ease: EDITORIAL_EASE,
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
          {REVIEW_FILTER_STARS.map((stars) => {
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
                  "inline-flex items-center gap-1 rounded-pill border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-[0.12em] transition-colors",
                  reviewStarFilter === stars
                    ? "border-fg bg-fg text-bg"
                    : "border-border/80 bg-surface-elevated text-fg-muted hover:border-fg hover:text-fg",
                )}
              >
                <span>{stars}</span>
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                <span>({count})</span>
              </button>
            );
          })}
        </div>
      </motion.div>

      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-8">
        {/* Left: Rating Summary & 5★–1★ Breakdown Card (matches 2x2 grid height naturally) */}
        <div className="lg:col-span-5">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.85,
              delay: prefersReducedMotion ? 0 : 0.12,
              ease: EDITORIAL_EASE,
            }}
            className="flex h-full flex-col justify-between gap-5 rounded-2xl border border-border/80 bg-surface-elevated p-6 shadow-[0_18px_48px_rgba(15,15,14,0.06)] sm:p-7"
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center rounded-pill border border-border/80 bg-surface px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] text-fg-muted">
                  {collectionTitle}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                  {reviewsSummary.totalRatings} Ratings
                </span>
              </div>

              <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
                <div className="min-w-0">
                  <h3 className="truncate font-mono text-sm font-semibold uppercase tracking-[0.06em] text-fg">
                    {item.name}
                  </h3>
                  <StarRating
                    rating={reviewsSummary.averageRating}
                    size="md"
                    decorative
                    className="mt-2"
                  />
                </div>

                <div className="flex items-baseline gap-1">
                  <span className="font-serif text-4xl font-medium leading-none tracking-tight text-fg tabular-nums">
                    {reviewsSummary.averageRating.toFixed(1)}
                  </span>
                  <span className="font-mono text-xs text-fg-muted tabular-nums">
                    / 5
                  </span>
                </div>
              </div>

              {/* 5★ to 1★ Rating Distribution Bars (GPU transform scaleX) */}
              <div className="mt-6 space-y-4 border-t border-border/70 pt-6">
                {reviewsSummary.breakdown.map((row, rowIdx) => (
                  <div
                    key={row.stars}
                    className="grid grid-cols-[34px_1fr_38px] items-center gap-3"
                  >
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-fg tabular-nums">
                      <span>{row.stars}</span>
                      <Star
                        className="h-3 w-3 fill-neutral-950 text-neutral-950"
                        aria-hidden="true"
                      />
                    </span>
                    <div className="h-2 overflow-hidden rounded-full bg-surface">
                      <motion.div
                        key={`${row.stars}-${reviewStarFilter ?? "all"}`}
                        initial={prefersReducedMotion ? false : { scaleX: 0 }}
                        animate={{
                          scaleX: 1,
                          opacity:
                            reviewStarFilter === null ||
                            reviewStarFilter === row.stars
                              ? 1
                              : 0.28,
                        }}
                        transition={{
                          scaleX: {
                            duration: 0.95,
                            delay: prefersReducedMotion
                              ? 0
                              : barsDelay + rowIdx * 0.08,
                            ease: EDITORIAL_EASE,
                          },
                          opacity: { duration: 0.35 },
                        }}
                        style={{
                          width: `${row.percentage}%`,
                          transformOrigin: "left center",
                        }}
                        className="h-full rounded-full bg-neutral-950"
                      />
                    </div>
                    <span className="text-right font-mono text-[11px] text-fg-muted tabular-nums">
                      {row.percentage}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: 2x2 Review cards fade up calmly from their own grid positions */}
        <div className="grid grid-cols-1 content-start gap-4 sm:grid-cols-2 lg:col-span-7">
          {visibleReviews.map((rev, idx) => (
            <motion.article
              key={`${dealGeneration}-${rev.id}`}
              initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: cardDuration,
                delay: prefersReducedMotion
                  ? 0
                  : cardBaseDelay + idx * cardStagger,
                ease: EDITORIAL_EASE,
              }}
              className="flex h-full flex-col justify-between rounded-2xl border border-border/80 bg-surface-elevated/95 p-5 shadow-[0_12px_32px_rgba(15,15,14,0.04)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <StarRating rating={rev.rating} size="sm" />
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
                    {rev.location}
                  </p>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>

      {/* Lower Review Pagination Bar — aligns cleanly under the right review grid */}
      {totalReviewPages > 1 && (
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 lg:gap-8">
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.75,
              delay: prefersReducedMotion ? 0 : paginationDelay,
              ease: EDITORIAL_EASE,
            }}
            className="flex items-center justify-between rounded-xl border border-border/70 bg-surface-elevated/60 px-4 py-2.5 lg:col-span-7 lg:col-start-6"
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
        </div>
      )}
    </motion.section>
  );
}
