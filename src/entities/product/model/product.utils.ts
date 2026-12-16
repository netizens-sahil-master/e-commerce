import type { Money, Product, ProductMedia } from "./product.types";

/**
 * Returns the first image media item for card/metadata thumbnails,
 * falling back to the first media item if only video exists.
 */
export function getPrimaryImage(product: Product): ProductMedia | undefined {
  return (
    product.media.find((item) => item.type === "image") ?? product.media[0]
  );
}

/**
 * Computes integer discount percentage when compareAtPrice exceeds price.
 */
export function getDiscountPercentage(
  price: Money,
  compareAtPrice?: Money,
): number | null {
  if (!compareAtPrice || compareAtPrice.amountMinor <= price.amountMinor) {
    return null;
  }

  return Math.round(
    ((compareAtPrice.amountMinor - price.amountMinor) /
      compareAtPrice.amountMinor) *
      100,
  );
}

