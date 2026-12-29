"use client";

import { Trash2 } from "lucide-react";
import { getProductMediaForVariant } from "@/entities/product/model/product.selectors";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import type { HydratedCartLine } from "@/features/cart/model/cart.types";
import { formatMoney } from "@/shared/lib/formatters";
import { AppImage, AppLink, IconButton, MediaFrame } from "@/shared/ui";

export interface CartLineRowProps {
  line: HydratedCartLine;
  onRemove: () => void;
}

/**
 * Read-only variant-level summary card displayed on the /cart page.
 */
export function CartLineRow({ line, onRemove }: CartLineRowProps) {
  const variantMedia = getProductMediaForVariant(line.product, line.variant);
  const fallbackImage = getPrimaryImage(line.product);
  const thumb =
    variantMedia?.type === "image" ? variantMedia : fallbackImage;
  const isUnavailable = !line.variant.available;

  return (
    <div className="flex gap-4 rounded-lg border border-border bg-surface/55 p-4 transition-colors hover:border-border-strong sm:gap-5 sm:p-5">
      <AppLink
        href={line.href}
        tabIndex={-1}
        aria-hidden="true"
        className="group w-20 shrink-0 overflow-hidden rounded-sm sm:w-24"
      >
        <MediaFrame ratio="4/5">
          {thumb && (
            <AppImage
              src={thumb.src}
              alt={thumb.alt}
              fill
              sizes="96px"
              className="transition-transform duration-300 ease-out group-hover:scale-[1.04]"
            />
          )}
        </MediaFrame>
      </AppLink>

      <div className="flex min-w-0 flex-1 flex-col justify-between gap-2.5">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-serif text-base leading-snug font-medium text-fg">
              <AppLink
                href={line.href}
                className="underline-offset-4 transition-colors hover:text-fg-muted hover:underline focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2"
              >
                {line.product.name}
              </AppLink>
            </h3>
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
            {line.product.shortDescription && (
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

          <span className="font-serif text-base font-medium text-fg tabular-nums">
            {formatMoney(line.lineTotalMinor, {
              currency: line.unitPrice.currency,
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

