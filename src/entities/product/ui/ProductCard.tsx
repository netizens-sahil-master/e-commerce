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
 * Category-agnostic product card decoupled from cart/feature stores via actionSlot.
 */
export function ProductCard({
  product,
  actionSlot,
  className,
}: ProductCardProps) {
  const primaryImage = getPrimaryImage(product);
  const discount = getDiscountPercentage(
    product.basePrice,
    product.compareAtPrice,
  );
  const hasAvailableVariant = product.variants.some((v) => v.available);

  return (
    <article
      className={cn(
        "group flex flex-col rounded-md border border-border/60 bg-surface-elevated transition-colors hover:border-border-strong",
        className,
      )}
    >
      <AppLink
        href={`/products/${product.slug}`}
        className="relative block overflow-hidden rounded-t-md"
      >
        <MediaFrame ratio="4/5">
          {primaryImage && (
            <AppImage
              src={primaryImage.src}
              alt={primaryImage.alt}
              fill
              className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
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

      <div className="flex flex-1 flex-col justify-between gap-3 p-4">
        <div>
          <AppLink
            href={`/products/${product.slug}`}
            className="block font-serif text-lg leading-snug font-medium text-fg hover:underline"
          >
            {product.name}
          </AppLink>
          {product.shortDescription && (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fg-muted">
              {product.shortDescription}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <ProductPrice
            price={product.basePrice}
            compareAtPrice={product.compareAtPrice}
          />
          {actionSlot}
        </div>
      </div>
    </article>
  );
}

