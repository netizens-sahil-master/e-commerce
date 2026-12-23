"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { getProductMediaForVariant } from "@/entities/product/model/product.selectors";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import type { HydratedCartLine } from "@/features/cart/model/cart.types";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, IconButton, MediaFrame } from "@/shared/ui";

export interface CartLineRowProps {
  line: HydratedCartLine;
  onUpdateQuantity?: (quantity: number) => void;
  onRemove: () => void;
  onNavigate?: () => void;
  /** Renders a read-only summary row (quantity badge + unit price, no inline stepper). */
  readOnly?: boolean;
}

/**
 * Single variant-level line item used in both /cart summary (readOnly) and CartDrawer.
 */
export function CartLineRow({
  line,
  onUpdateQuantity,
  onRemove,
  onNavigate,
  readOnly = false,
}: CartLineRowProps) {
  const variantMedia = getProductMediaForVariant(line.product, line.variant);
  const fallbackImage = getPrimaryImage(line.product);
  const thumb =
    variantMedia?.type === "image" ? variantMedia : fallbackImage;
  const isUnavailable = !line.variant.available;

  return (
    <div
      className={cn(
        "flex gap-4",
        readOnly
          ? "rounded-lg border border-border bg-surface/55 p-4 transition-colors hover:border-border-strong sm:gap-5 sm:p-5"
          : "border-b border-border py-4",
      )}
    >
      <AppLink
        href={`/products/${line.product.slug}`}
        onClick={onNavigate}
        className={cn(
          "shrink-0 overflow-hidden rounded-sm",
          readOnly ? "w-20 sm:w-24" : "w-20",
        )}
      >
        <MediaFrame ratio="4/5">
          {thumb && (
            <AppImage
              src={thumb.src}
              alt={thumb.alt}
              fill
              sizes={readOnly ? "96px" : "80px"}
            />
          )}
        </MediaFrame>
      </AppLink>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <AppLink
              href={`/products/${line.product.slug}`}
              onClick={onNavigate}
              className="font-serif text-base leading-snug font-medium text-fg hover:underline"
            >
              {line.product.name}
            </AppLink>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-fg-muted">
              {line.swatch && (
                <span
                  className="h-3 w-3 shrink-0 rounded-full border border-border-strong"
                  style={{ background: line.swatch }}
                  aria-hidden="true"
                />
              )}
              <span>{line.variantLabel}</span>
              {isUnavailable && (
                <span className="rounded-sm bg-danger/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-danger uppercase">
                  Unavailable
                </span>
              )}
            </div>
            {readOnly && line.product.shortDescription && (
              <p className="mt-1 line-clamp-1 text-xs text-fg-muted/80">
                {line.product.shortDescription}
              </p>
            )}
          </div>
          <IconButton
            aria-label={`Remove ${line.product.name} (${line.variantLabel})`}
            onClick={onRemove}
            className="h-8 w-8 shrink-0 text-fg-muted hover:text-danger"
          >
            <Trash2 className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          {readOnly ? (
            <div className="flex items-center gap-2.5 text-xs text-fg-muted">
              <span className="inline-flex items-center rounded-pill border border-border bg-bg px-2.5 py-1 font-mono text-[11px] font-medium text-fg tabular-nums">
                Qty: {line.quantity}
              </span>
              <span className="font-mono tabular-nums">
                {formatMoney(line.unitPrice.amountMinor, {
                  currency: line.unitPrice.currency,
                })}{" "}
                each
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center rounded-pill border border-border-strong">
              <IconButton
                aria-label={`Decrease quantity for ${line.product.name}`}
                onClick={() => onUpdateQuantity?.(line.quantity - 1)}
                className="h-8 w-8"
              >
                <Minus className="h-3.5 w-3.5" />
              </IconButton>
              <span className="min-w-6 text-center text-xs font-medium tabular-nums">
                {line.quantity}
              </span>
              <IconButton
                aria-label={`Increase quantity for ${line.product.name}`}
                onClick={() => onUpdateQuantity?.(line.quantity + 1)}
                className="h-8 w-8"
              >
                <Plus className="h-3.5 w-3.5" />
              </IconButton>
            </div>
          )}

          <span
            className={cn(
              "font-medium text-fg tabular-nums",
              readOnly ? "font-serif text-base" : "text-sm",
            )}
          >
            {formatMoney(line.lineTotalMinor, {
              currency: line.unitPrice.currency,
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

