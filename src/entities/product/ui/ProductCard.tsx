import type { ReactNode } from "react";
import type { Product } from "@/entities/product/model/product.types";
import {
  getDiscountPercentage,
  getPrimaryImage,
} from "@/entities/product/model/product.utils";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, MediaFrame } from "@/shared/ui";
import { ProductBadge } from "./ProductBadge";
import { ProductPrice } from "./ProductPrice";

export interface ProductCardProps {
  product: Product;
  actionSlot?: ReactNode;
  className?: string;
}

/**
 * Category-agnostic frameless studio product tile with upright framing,
 * smooth dual-image crossfade, inline option summary, and visible actionSlot.
 */
export function ProductCard({
  product,
  actionSlot,
  className,
}: ProductCardProps) {
  const primaryImage = getPrimaryImage(product);
  const secondaryImage = product.media.find(
    (item) => item.type === "image" && item.id !== primaryImage?.id,
  );
  const discount = getDiscountPercentage(
    product.basePrice,
    product.compareAtPrice,
  );
  const hasAvailableVariant = product.variants.some((v) => v.available);

  const swatchGroup = product.optionGroups.find(
    (group) => group.displayType === "swatch",
  );
  const primaryPillGroup = product.optionGroups.find(
    (group) => group.displayType !== "swatch",
  );

  return (
    <article className={cn("group flex h-full flex-col", className)}>
      <AppLink
        href={`/products/${product.slug}`}
        className="relative block overflow-hidden rounded-2xl bg-surface"
      >
        <MediaFrame ratio="4/5" className="bg-surface">
          {primaryImage && (
            <AppImage
              src={primaryImage.src}
              alt={primaryImage.alt}
              fill
              className={cn(
                "transition-transform duration-500 ease-out group-hover:scale-[1.02]",
                secondaryImage &&
                  "transition-[transform,opacity] duration-400 ease-out group-hover:opacity-0 group-focus-within:opacity-0",
              )}
            />
          )}
          {secondaryImage && (
            <AppImage
              src={secondaryImage.src}
              alt={secondaryImage.alt}
              fill
              className="opacity-0 transition-[transform,opacity] duration-400 ease-out group-hover:scale-[1.02] group-hover:opacity-100 group-focus-within:opacity-100"
            />
          )}
        </MediaFrame>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5">
          {!hasAvailableVariant && (
            <ProductBadge label="Sold Out" variant="danger" />
          )}
          {hasAvailableVariant && product.isNew && (
            <ProductBadge label="New" variant="accent" />
          )}
          {hasAvailableVariant && discount !== null && (
            <ProductBadge label={`-${discount}%`} variant="neutral" />
          )}
        </div>
      </AppLink>

      <div className="flex flex-1 flex-col justify-between gap-2.5 pt-3.5">
        <div>
          <div className="flex items-start justify-between gap-3">
            <AppLink
              href={`/products/${product.slug}`}
              className="block font-serif text-lg leading-snug font-medium text-fg underline-offset-4 hover:underline"
            >
              {product.name}
            </AppLink>
            <ProductPrice
              price={product.basePrice}
              compareAtPrice={product.compareAtPrice}
              className="shrink-0 pt-0.5"
            />
          </div>

          {product.shortDescription && (
            <p className="mt-1 line-clamp-1 text-xs text-fg-muted">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-0.5">
          <div className="flex items-center gap-2">
            {swatchGroup && (
              <div className="flex items-center gap-1.5" aria-hidden="true">
                {swatchGroup.values.slice(0, 4).map((val) => (
                  <span
                    key={val.id}
                    className="h-3 w-3 rounded-pill border border-black/15"
                    style={{ backgroundColor: val.swatch ?? "#ccc" }}
                  />
                ))}
              </div>
            )}
            {primaryPillGroup && (
              <span className="font-mono text-[11px] text-fg-muted">
                {primaryPillGroup.values.length} {primaryPillGroup.name.toLowerCase()}
              </span>
            )}
          </div>
          {actionSlot}
        </div>
      </div>
    </article>
  );
}
