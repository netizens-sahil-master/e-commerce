"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { WatchShowcaseMeta } from "@/data/products/watches-products.data";
import type { Product } from "@/entities/product/model/product.types";
import { ROUTES } from "@/shared/config/routes";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { BackButton, Container } from "@/shared/ui";
import { WatchBoxSkeleton } from "./WatchBoxSkeleton";

const BATCH_SIZE = 4;

const ThreeWatchDisplayBox = dynamic(
  () =>
    import("./ThreeWatchDisplayBox").then((mod) => mod.ThreeWatchDisplayBox),
  {
    ssr: false,
    loading: () => (
      <div className="relative h-[370px] w-full sm:h-[430px] lg:h-[490px]">
        <WatchBoxSkeleton slotCount={BATCH_SIZE} />
      </div>
    ),
  },
);

export interface WatchesTrayPageProps {
  products: Product[];
  metaList: WatchShowcaseMeta[];
  title?: string;
  subtitle?: string;
  backLabel?: string;
  backHoverLabel?: string;
  backFallbackHref?: string;
}

/**
 * Pure, Focused 3D Collector's Watch Display Box Page:
 * - No watch pre-selected by default (all 4 rest calmly in their cradles).
 * - < PREV  01/0N  NEXT > locked while unboxing or sliding to prevent spam/lag.
 * - Clean Header + 3D Watch Box only (details/cart workbench comes next).
 */
export function WatchesTrayPage({
  products,
  metaList,
  title = "Watches",
  subtitle = "Hand-finished chronographs, field steel & dress timepieces.",
  backLabel = "Watches // Collector Box",
  backHoverLabel = "Back to home",
  backFallbackHref = ROUTES.home,
}: WatchesTrayPageProps) {
  const prefersReducedMotion = useReducedMotion();

  const [batchIndex, setBatchIndex] = useState(0);
  const [batchDirection, setBatchDirection] = useState<"next" | "prev" | null>(
    null,
  );
  const [isAnimating, setIsAnimating] = useState(!prefersReducedMotion);
  const [activeId, setActiveId] = useState<string | null>(null);

  const allEntries = useMemo(() => {
    const metaByProductId = new Map<string, WatchShowcaseMeta>();
    for (const meta of metaList) metaByProductId.set(meta.productId, meta);
    return products
      .map((product) => ({
        product,
        meta: metaByProductId.get(product.id),
      }))
      .filter(
        (entry): entry is { product: Product; meta: WatchShowcaseMeta } =>
          Boolean(entry.meta),
      );
  }, [products, metaList]);

  const totalBatches = Math.max(1, Math.ceil(allEntries.length / BATCH_SIZE));
  const safeBatchIndex = Math.min(batchIndex, totalBatches - 1);

  const visibleEntries = useMemo(
    () =>
      allEntries.slice(
        safeBatchIndex * BATCH_SIZE,
        (safeBatchIndex + 1) * BATCH_SIZE,
      ),
    [allEntries, safeBatchIndex],
  );

  const isFirstBatch = safeBatchIndex <= 0;
  const isLastBatch = safeBatchIndex >= totalBatches - 1;

  const goBatch = useCallback(
    (dir: "next" | "prev") => {
      if (isAnimating) return;
      if (dir === "prev" && isFirstBatch) return;
      if (dir === "next" && isLastBatch) return;
      if (!prefersReducedMotion) {
        setIsAnimating(true);
      }
      setBatchDirection(dir);
      const next = dir === "next" ? safeBatchIndex + 1 : safeBatchIndex - 1;
      setBatchIndex(next);
      setActiveId(null);
    },
    [isAnimating, isFirstBatch, isLastBatch, prefersReducedMotion, safeBatchIndex],
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }
      if (e.key === "ArrowRight") goBatch("next");
      else if (e.key === "ArrowLeft") goBatch("prev");
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [goBatch]);

  if (visibleEntries.length === 0) return null;

  return (
    <section
      aria-label="3D Watch Collector Display Box"
      className="relative flex min-h-screen w-full flex-col overflow-x-clip bg-bg pt-22 pb-16 text-fg sm:pt-26"
    >
      {/* Top Header + < PREV  01/0N  NEXT > Pill (locked while animating) */}
      <Container>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <BackButton
              label={backLabel}
              hoverLabel={backHoverLabel}
              fallbackHref={backFallbackHref}
            />
            <h1 className="mt-1 font-serif text-4xl font-medium tracking-tight text-fg sm:text-5xl">
              {title}
            </h1>
            <p className="mt-1 text-xs text-fg-muted sm:text-sm">
              {subtitle}
            </p>
          </div>

          <div className="inline-flex w-fit items-center gap-2 rounded-pill border border-border-strong/60 bg-surface-elevated/85 px-2 py-1.5 shadow-2xs backdrop-blur-xs">
            <button
              type="button"
              disabled={isFirstBatch || isAnimating}
              onClick={() => goBatch("prev")}
              aria-label="Previous watch tray"
              className="inline-flex cursor-pointer items-center gap-1 rounded-pill px-2 py-1 font-mono text-[10px] font-medium tracking-[0.12em] text-fg-muted uppercase transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span>Prev</span>
            </button>
            <span className="font-mono text-[10.5px] font-medium tabular-nums text-fg">
              {String(safeBatchIndex + 1).padStart(2, "0")}/
              {String(totalBatches).padStart(2, "0")}
            </span>
            <button
              type="button"
              disabled={isLastBatch || isAnimating}
              onClick={() => goBatch("next")}
              aria-label="Next watch tray"
              className="inline-flex cursor-pointer items-center gap-1 rounded-pill px-2 py-1 font-mono text-[10px] font-medium tracking-[0.12em] text-fg-muted uppercase transition-colors hover:text-fg disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span>Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </Container>

      {/* Centerpiece: Full-Width Commanding 3D Watch Collector Box */}
      <div className="flex flex-1 items-center py-6">
        <ThreeWatchDisplayBox
          entries={visibleEntries}
          activeProductId={activeId}
          batchDirection={batchDirection}
          onAnimatingChange={setIsAnimating}
          onSelect={(id) =>
            setActiveId((prev) => (prev === id ? null : id))
          }
        />
      </div>
    </section>
  );
}
