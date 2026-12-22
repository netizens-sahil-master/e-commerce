"use client";

import { useMemo, useState } from "react";
import { Minus, Plus, Trash2 } from "lucide-react";
import type {
  ProductOptionGroup,
  ProductOptionValue,
} from "@/entities/product/model/product.types";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import type {
  HydratedCartProductGroup,
  HydratedCartVariantAllocation,
} from "@/features/cart/model/cart.types";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, IconButton, MediaFrame } from "@/shared/ui";

export interface CartProductGroupCardProps {
  group: HydratedCartProductGroup;
  onSetVariantQuantity: (variantId: string, quantity: number) => void;
  onRemoveProduct: () => void;
}

function getAvailableOptionValues(
  optionGroup: ProductOptionGroup,
  availableAllocations: HydratedCartVariantAllocation[],
): ProductOptionValue[] {
  const availableValueIds = new Set<string>();
  for (const allocation of availableAllocations) {
    const valueId = allocation.variant.optionValueIds[optionGroup.id];
    if (valueId) {
      availableValueIds.add(valueId);
    }
  }
  return optionGroup.values.filter((val) => availableValueIds.has(val.id));
}

function buildAllocationSummary(
  availableAllocations: HydratedCartVariantAllocation[],
  primaryGroup: ProductOptionGroup | undefined,
  middleGroups: ProductOptionGroup[],
  gridGroup: ProductOptionGroup | undefined,
): string | null {
  const active = availableAllocations.filter((a) => a.quantity > 0);
  if (active.length === 0) return null;

  if (!primaryGroup || !gridGroup) {
    return active
      .map((a) => `${a.variantLabel} (×${a.quantity})`)
      .join(" · ");
  }

  const byPrimary = new Map<string, string[]>();
  for (const allocation of active) {
    const primaryValId = allocation.variant.optionValueIds[primaryGroup.id];
    const primaryLabel =
      primaryGroup.values.find((v) => v.id === primaryValId)?.label ??
      primaryValId ??
      "";
    const middleLabels = middleGroups
      .map((mg) => {
        const valId = allocation.variant.optionValueIds[mg.id];
        return mg.values.find((v) => v.id === valId)?.label ?? valId;
      })
      .filter(Boolean);
    const gridValId = allocation.variant.optionValueIds[gridGroup.id];
    const gridLabel =
      gridGroup.values.find((v) => v.id === gridValId)?.label ??
      gridValId ??
      allocation.variantLabel;
    const detailLabel =
      middleLabels.length > 0
        ? `${middleLabels.join(" · ")} · ${gridLabel}`
        : gridLabel;

    const entries = byPrimary.get(primaryLabel) ?? [];
    entries.push(`${detailLabel}×${allocation.quantity}`);
    byPrimary.set(primaryLabel, entries);
  }

  return Array.from(byPrimary.entries())
    .map(([label, items]) => `${label} (${items.join(", ")})`)
    .join(" · ");
}

interface QuantityStepperProps {
  quantity: number;
  ariaLabelPrefix: string;
  compact?: boolean;
  disabled?: boolean;
  onChange: (nextQty: number) => void;
}

function QuantityStepper({
  quantity,
  ariaLabelPrefix,
  compact = false,
  disabled = false,
  onChange,
}: QuantityStepperProps) {
  const [draft, setDraft] = useState<string | null>(null);
  const displayValue = draft !== null ? draft : String(quantity);

  const handleInputChange = (rawValue: string) => {
    setDraft(rawValue);
    if (rawValue === "") return;
    const parsed = Number.parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) return;
    onChange(Math.max(0, parsed));
  };

  const handleBlur = () => {
    if (draft === "") {
      setDraft(null);
      return;
    }
    if (draft !== null) {
      const parsed = Number.parseInt(draft, 10);
      setDraft(null);
      if (!Number.isNaN(parsed) && Math.max(0, parsed) !== quantity) {
        onChange(Math.max(0, parsed));
      }
    }
  };

  return (
    <div className="inline-flex shrink-0 items-center rounded-pill border border-border-strong bg-surface-elevated">
      <IconButton
        disabled={disabled || quantity === 0}
        aria-label={`Decrease quantity for ${ariaLabelPrefix}`}
        onClick={() => {
          setDraft(null);
          onChange(Math.max(0, quantity - 1));
        }}
        className={compact ? "h-7 w-7" : "h-8 w-8"}
      >
        <Minus className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      </IconButton>
      <input
        type="number"
        min={0}
        disabled={disabled}
        inputMode="numeric"
        aria-label={`Quantity for ${ariaLabelPrefix}`}
        value={displayValue}
        onChange={(e) => handleInputChange(e.target.value)}
        onBlur={handleBlur}
        className={cn(
          "bg-transparent text-center font-mono text-xs font-medium text-fg tabular-nums outline-none disabled:cursor-not-allowed [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none",
          compact ? "w-7" : "w-9",
        )}
      />
      <IconButton
        disabled={disabled}
        aria-label={`Increase quantity for ${ariaLabelPrefix}`}
        onClick={() => {
          setDraft(null);
          onChange(quantity + 1);
        }}
        className={compact ? "h-7 w-7" : "h-8 w-8"}
      >
        <Plus className={compact ? "h-3 w-3" : "h-3.5 w-3.5"} aria-hidden="true" />
      </IconButton>
    </div>
  );
}

/**
 * Single cart entry per product:
 * - Minimum/single-variant product: compact single-row card with inline stepper.
 * - Multi-variant product: category-agnostic option tabs, toggles, and 4-column
 *   size/option quantity grid with unavailable variants hidden.
 * - Normal instant delete (no exit/layout animations).
 */
export function CartProductGroupCard({
  group,
  onSetVariantQuantity,
  onRemoveProduct,
}: CartProductGroupCardProps) {
  const thumb = getPrimaryImage(group.product);

  const availableAllocations = useMemo(
    () => group.variantAllocations.filter((a) => a.available),
    [group.variantAllocations],
  );

  const staleUnavailableAllocations = useMemo(
    () =>
      group.variantAllocations.filter((a) => !a.available && a.quantity > 0),
    [group.variantAllocations],
  );

  const isSingleVariant = availableAllocations.length <= 1;
  const singleAllocation =
    availableAllocations[0] ?? group.variantAllocations[0];

  // Partition option groups generically (never hardcoding category or option names)
  const { primaryGroup, middleGroups, gridGroup } = useMemo(() => {
    const groups = group.product.optionGroups;
    if (groups.length <= 1) {
      return {
        primaryGroup: undefined,
        middleGroups: [] as ProductOptionGroup[],
        gridGroup: groups[0],
      };
    }

    const swatchIdx = groups.findIndex(
      (g) =>
        g.displayType === "swatch" || g.values.some((v) => Boolean(v.swatch)),
    );
    const primaryIdx = swatchIdx >= 0 ? swatchIdx : 0;
    const primary = groups[primaryIdx];
    const remaining = groups.filter((_, idx) => idx !== primaryIdx);
    const last = remaining[remaining.length - 1];
    const middle = remaining.slice(0, -1);

    return {
      primaryGroup: primary,
      middleGroups: middle,
      gridGroup: last,
    };
  }, [group.product.optionGroups]);

  // Default active tab/toggle values to the first allocated variant in the cart
  const initialOptionState = useMemo(() => {
    const seed =
      availableAllocations.find((a) => a.quantity > 0) ??
      availableAllocations[0];
    return seed ? { ...seed.variant.optionValueIds } : {};
  }, [availableAllocations]);

  const [selectedFilters, setSelectedFilters] =
    useState<Record<string, string>>(initialOptionState);

  const primaryValues = useMemo(
    () =>
      primaryGroup
        ? getAvailableOptionValues(primaryGroup, availableAllocations)
        : [],
    [primaryGroup, availableAllocations],
  );

  const activePrimaryValueId = primaryGroup
    ? primaryValues.some((v) => v.id === selectedFilters[primaryGroup.id])
      ? selectedFilters[primaryGroup.id]
      : primaryValues[0]?.id
    : undefined;

  // Live allocated count per primary option tab (e.g. "Midnight Black · 3")
  const primaryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    if (!primaryGroup) return counts;
    for (const allocation of availableAllocations) {
      if (allocation.quantity <= 0) continue;
      const valId = allocation.variant.optionValueIds[primaryGroup.id];
      if (!valId) continue;
      counts.set(valId, (counts.get(valId) ?? 0) + allocation.quantity);
    }
    return counts;
  }, [primaryGroup, availableAllocations]);

  // Resolve allocations matching the currently active primary + middle option pills
  const activeGridAllocations = useMemo(() => {
    if (!gridGroup) return availableAllocations;

    const gridValues = getAvailableOptionValues(
      gridGroup,
      availableAllocations,
    );
    const gridOrder = new Map(gridValues.map((v, idx) => [v.id, idx]));

    return availableAllocations
      .filter((allocation) => {
        if (
          primaryGroup &&
          activePrimaryValueId &&
          allocation.variant.optionValueIds[primaryGroup.id] !==
            activePrimaryValueId
        ) {
          return false;
        }
        for (const mg of middleGroups) {
          const mgValues = getAvailableOptionValues(mg, availableAllocations);
          const activeMgVal = mgValues.some(
            (v) => v.id === selectedFilters[mg.id],
          )
            ? selectedFilters[mg.id]
            : mgValues[0]?.id;
          if (
            activeMgVal &&
            allocation.variant.optionValueIds[mg.id] !== activeMgVal
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) => {
        const idxA =
          gridOrder.get(a.variant.optionValueIds[gridGroup.id] ?? "") ?? 999;
        const idxB =
          gridOrder.get(b.variant.optionValueIds[gridGroup.id] ?? "") ?? 999;
        return idxA - idxB;
      });
  }, [
    availableAllocations,
    primaryGroup,
    activePrimaryValueId,
    middleGroups,
    gridGroup,
    selectedFilters,
  ]);

  const summaryText = useMemo(
    () =>
      buildAllocationSummary(
        availableAllocations,
        primaryGroup,
        middleGroups,
        gridGroup,
      ),
    [availableAllocations, primaryGroup, middleGroups, gridGroup],
  );

  // Compact single-row card for minimum / single-variant products
  if (isSingleVariant && singleAllocation) {
    return (
      <article className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-border bg-surface-elevated p-4 sm:flex-nowrap sm:p-5">
        <div className="flex min-w-0 items-center gap-3.5 sm:gap-4">
          <AppLink
            href={`/products/${group.product.slug}`}
            className="w-16 shrink-0 overflow-hidden rounded-md sm:w-[72px]"
          >
            <MediaFrame ratio="4/5">
              {thumb && (
                <AppImage
                  src={thumb.src}
                  alt={thumb.alt}
                  fill
                  sizes="(max-width: 640px) 64px, 72px"
                />
              )}
            </MediaFrame>
          </AppLink>

          <div className="min-w-0">
            <AppLink
              href={`/products/${group.product.slug}`}
              className="font-serif text-base leading-snug font-medium text-fg hover:underline sm:text-lg"
            >
              {group.product.name}
            </AppLink>
            {group.product.shortDescription && (
              <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                {group.product.shortDescription}
              </p>
            )}
            <p className="mt-1 font-mono text-[11px] text-fg-muted tabular-nums">
              {singleAllocation.variantLabel} ·{" "}
              {formatMoney(singleAllocation.unitPrice.amountMinor, {
                currency: singleAllocation.unitPrice.currency,
              })}{" "}
              each
            </p>
          </div>
        </div>

        <div className="flex w-full items-center justify-end gap-3 sm:w-auto sm:gap-4">
          <QuantityStepper
            quantity={singleAllocation.quantity}
            ariaLabelPrefix={group.product.name}
            disabled={!singleAllocation.available}
            onChange={(qty) =>
              onSetVariantQuantity(singleAllocation.variant.id, qty)
            }
          />
          <span className="min-w-[72px] text-right font-serif text-base font-medium text-fg tabular-nums sm:text-lg">
            {formatMoney(group.subtotalMinor, { currency: group.currency })}
          </span>
          <IconButton
            aria-label={`Remove ${group.product.name}`}
            onClick={onRemoveProduct}
            className="h-8 w-8 text-fg-muted hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </article>
    );
  }

  return (
    <article className="rounded-md border border-border bg-surface-elevated p-4 sm:p-5">
      {/* Header Row */}
      <div className="flex items-start justify-between gap-3 sm:gap-4">
        <div className="flex min-w-0 items-start gap-3.5 sm:gap-4">
          <AppLink
            href={`/products/${group.product.slug}`}
            className="w-16 shrink-0 overflow-hidden rounded-md sm:w-[72px]"
          >
            <MediaFrame ratio="4/5">
              {thumb && (
                <AppImage
                  src={thumb.src}
                  alt={thumb.alt}
                  fill
                  sizes="(max-width: 640px) 64px, 72px"
                />
              )}
            </MediaFrame>
          </AppLink>

          <div className="min-w-0 pt-0.5">
            <AppLink
              href={`/products/${group.product.slug}`}
              className="font-serif text-base leading-snug font-medium text-fg hover:underline sm:text-lg"
            >
              {group.product.name}
            </AppLink>
            {group.product.shortDescription && (
              <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                {group.product.shortDescription}
              </p>
            )}
            <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span className="inline-flex items-center rounded-pill bg-surface px-2.5 py-0.5 text-[11px] font-medium text-fg tabular-nums">
                Total: {group.totalQuantity}{" "}
                {group.totalQuantity === 1 ? "piece" : "pieces"}
              </span>
              {group.product.attributes.slice(0, 2).map((attr) => (
                <span
                  key={attr.label}
                  className="font-mono text-[10.5px] text-fg-muted"
                >
                  {attr.value}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 pt-0.5 sm:gap-3">
          <span className="font-serif text-base font-medium text-fg tabular-nums sm:text-lg">
            {formatMoney(group.subtotalMinor, { currency: group.currency })}
          </span>
          <IconButton
            aria-label={`Remove ${group.product.name}`}
            onClick={onRemoveProduct}
            className="h-8 w-8 text-fg-muted hover:text-danger"
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      {/* Divider + Dynamic Option Allocation Controls */}
      <div className="mt-4 space-y-3.5 border-t border-border/80 pt-4">
        {/* Row 1: Primary Option Pill Tabs (e.g. Colours) with Live Counts */}
        {primaryGroup && primaryValues.length > 0 && (
          <div>
            <p className="mb-2 text-[11px] font-medium text-fg-muted">
              {primaryGroup.name} ({primaryValues.length})
            </p>
            <div className="flex flex-wrap items-center gap-2">
              {primaryValues.map((val) => {
                const isActive = val.id === activePrimaryValueId;
                const count = primaryCounts.get(val.id) ?? 0;

                return (
                  <button
                    key={val.id}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() =>
                      setSelectedFilters((prev) => ({
                        ...prev,
                        [primaryGroup.id]: val.id,
                      }))
                    }
                    className={cn(
                      "inline-flex items-center gap-2 rounded-md border px-3.5 py-1.5 text-xs transition-colors",
                      isActive
                        ? "border-accent bg-accent font-medium text-accent-fg"
                        : "border-border bg-surface-elevated text-fg-muted hover:border-border-strong hover:text-fg",
                    )}
                  >
                    {val.swatch && (
                      <span
                        className="h-3 w-3 shrink-0 rounded-full border border-border-strong"
                        style={{ background: val.swatch }}
                        aria-hidden="true"
                      />
                    )}
                    <span>
                      {val.label}
                      {count > 0 ? ` · ${count}` : ""}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Row 2: Any Extra Middle Option Groups (e.g. Fit / Sleeve / Roast) */}
        {middleGroups.map((mg) => {
          const mgValues = getAvailableOptionValues(mg, availableAllocations);
          if (mgValues.length === 0) return null;
          const activeMgVal = mgValues.some(
            (v) => v.id === selectedFilters[mg.id],
          )
            ? selectedFilters[mg.id]
            : mgValues[0]?.id;

          return (
            <div key={mg.id}>
              <p className="mb-2 text-[11px] font-medium text-fg-muted">
                {mg.name}
              </p>
              <div className="flex flex-wrap items-center gap-2">
                {mgValues.map((val) => {
                  const isActive = val.id === activeMgVal;
                  return (
                    <button
                      key={val.id}
                      type="button"
                      aria-pressed={isActive}
                      onClick={() =>
                        setSelectedFilters((prev) => ({
                          ...prev,
                          [mg.id]: val.id,
                        }))
                      }
                      className={cn(
                        "rounded-md border px-3.5 py-1.5 text-xs font-medium transition-colors",
                        isActive
                          ? "border-accent bg-accent text-accent-fg"
                          : "border-border bg-surface-elevated text-fg-muted hover:border-border-strong hover:text-fg",
                      )}
                    >
                      {val.label}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}

        {/* Row 3: Clean 4-Column Quantity Grid (e.g. Size S–5XL or Pack Size) */}
        {gridGroup && activeGridAllocations.length > 0 && (
          <div>
            <p className="mb-2 text-[11px] font-medium text-fg-muted">
              {gridGroup.name}
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 md:grid-cols-4">
              {activeGridAllocations.map((allocation) => {
                const optionValueId =
                  allocation.variant.optionValueIds[gridGroup.id];
                const shortLabel =
                  gridGroup.values.find((v) => v.id === optionValueId)
                    ?.label ?? allocation.variantLabel;
                const isAllocated = allocation.quantity > 0;

                return (
                  <div
                    key={allocation.variant.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-md border px-3 py-2.5 transition-colors",
                      isAllocated
                        ? "border-border-strong bg-surface-elevated"
                        : "border-border bg-bg/40",
                    )}
                  >
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-fg">
                        {shortLabel}
                      </p>
                      <p className="font-mono text-[10px] text-fg-muted tabular-nums">
                        {formatMoney(allocation.unitPrice.amountMinor, {
                          currency: allocation.unitPrice.currency,
                        })}
                      </p>
                    </div>

                    <QuantityStepper
                      quantity={allocation.quantity}
                      ariaLabelPrefix={`${group.product.name} (${allocation.variantLabel})`}
                      compact
                      onChange={(qty) =>
                        onSetVariantQuantity(allocation.variant.id, qty)
                      }
                    />
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Stale Unavailable Variants Already in Bag (only if present in persisted state) */}
        {staleUnavailableAllocations.length > 0 && (
          <div className="space-y-1.5 rounded-md border border-border bg-bg/50 px-3 py-2">
            {staleUnavailableAllocations.map((allocation) => (
              <div
                key={allocation.variant.id}
                className="flex items-center justify-between gap-2 text-xs text-fg-muted"
              >
                <span className="truncate">
                  {allocation.variantLabel} (Unavailable · ×{allocation.quantity})
                </span>
                <button
                  type="button"
                  aria-label={`Remove unavailable ${group.product.name} (${allocation.variantLabel})`}
                  onClick={() => onSetVariantQuantity(allocation.variant.id, 0)}
                  className="shrink-0 text-[11px] font-medium text-danger underline-offset-4 hover:underline"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Bottom Selected Summary Line */}
        {summaryText && (
          <p className="pt-0.5 text-[11px] text-fg-muted">
            Selected: <span className="text-fg/80">{summaryText}</span>
          </p>
        )}
      </div>
    </article>
  );
}

