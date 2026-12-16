"use client";

import { Minus, Plus, Trash2 } from "lucide-react";
import { getProductMediaForVariant } from "@/entities/product/model/product.selectors";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import type { HydratedCartLine } from "@/features/cart/model/cart.types";
import { formatMoney } from "@/shared/lib/formatters";
import { AppImage, AppLink, IconButton, MediaFrame } from "@/shared/ui";

export interface CartLineRowProps {
  line: HydratedCartLine;
  onUpdateQuantity: (quantity: number) => void;
  onRemove: () => void;
  onNavigate?: () => void;
}

/**
 * Single variant-level line item inside CartDrawer.
 */
export function CartLineRow({
  line,
  onUpdateQuantity,
  onRemove,
  onNavigate,
}: CartLineRowProps) {
  const variantMedia = getProductMediaForVariant(line.product, line.variant);
  const fallbackImage = getPrimaryImage(line.product);
  const thumb =
    variantMedia?.type === "image" ? variantMedia : fallbackImage;

  return (
    <div className="flex gap-4 border-b border-border py-4">
      <AppLink
        href={`/products/${line.product.slug}`}
        onClick={onNavigate}
        className="w-20 shrink-0 overflow-hidden rounded-sm"
      >
        <MediaFrame ratio="4/5">
          {thumb && (
            <AppImage
              src={thumb.src}
              alt={thumb.alt}
              fill
              sizes="80px"
            />
          )}
        </MediaFrame>
      </AppLink>

      <div className="flex flex-1 flex-col justify-between gap-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <AppLink
              href={`/products/${line.product.slug}`}
              onClick={onNavigate}
              className="font-serif text-base leading-snug font-medium text-fg hover:underline"
            >
              {line.product.name}
            </AppLink>
            <p className="mt-0.5 text-xs text-fg-muted">{line.variantLabel}</p>
          </div>
          <IconButton
            aria-label={`Remove ${line.product.name} (${line.variantLabel})`}
            onClick={onRemove}
            className="h-8 w-8 text-fg-muted hover:text-danger"
          >
            <Trash2 className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="inline-flex items-center rounded-pill border border-border-strong">
            <IconButton
              aria-label={`Decrease quantity for ${line.product.name}`}
              onClick={() => onUpdateQuantity(line.quantity - 1)}
              className="h-8 w-8"
            >
              <Minus className="h-3.5 w-3.5" />
            </IconButton>
            <span className="min-w-6 text-center text-xs font-medium tabular-nums">
              {line.quantity}
            </span>
            <IconButton
              aria-label={`Increase quantity for ${line.product.name}`}
              onClick={() => onUpdateQuantity(line.quantity + 1)}
              className="h-8 w-8"
            >
              <Plus className="h-3.5 w-3.5" />
            </IconButton>
          </div>

          <span className="text-sm font-medium text-fg">
            {formatMoney(line.lineTotalMinor, {
              currency: line.unitPrice.currency,
            })}
          </span>
        </div>
      </div>
    </div>
  );
}

