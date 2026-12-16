import type {
  Money,
  Product,
  ProductMedia,
  ProductVariant,
} from "./product.types";

export type VariantSelection = Record<string, string>;

export interface ResolvedVariantPrice {
  price: Money;
  compareAtPrice?: Money;
}

/**
 * Picks the first available variant's optionValueIds,
 * falling back to the first variant if all are out of stock.
 */
export function getDefaultSelection(product: Product): VariantSelection {
  const preferredVariant =
    product.variants.find((variant) => variant.available) ??
    product.variants[0];

  if (!preferredVariant) {
    return {};
  }

  return { ...preferredVariant.optionValueIds };
}

/**
 * Matches a complete option selection to a ProductVariant.
 * Supports 0-option products (optionGroups: []) cleanly.
 */
export function findMatchingVariant(
  product: Product,
  selection: VariantSelection,
): ProductVariant | undefined {
  if (product.optionGroups.length === 0) {
    return product.variants[0];
  }

  const hasAllOptionsSelected = product.optionGroups.every(
    (group) => Boolean(selection[group.id]),
  );
  if (!hasAllOptionsSelected) {
    return undefined;
  }

  return product.variants.find((variant) =>
    product.optionGroups.every(
      (group) => variant.optionValueIds[group.id] === selection[group.id],
    ),
  );
}

/**
 * Resolves effective price and compareAtPrice for a variant with product fallback.
 */
export function resolveVariantPrice(
  product: Product,
  variant?: ProductVariant,
): ResolvedVariantPrice {
  return {
    price: variant?.price ?? product.basePrice,
    compareAtPrice: variant?.compareAtPrice ?? product.compareAtPrice,
  };
}

/**
 * Checks if selecting `valueId` for `groupId` yields at least one available variant
 * given the other currently selected option values.
 */
export function isOptionValueAvailable(
  product: Product,
  currentSelection: VariantSelection,
  groupId: string,
  valueId: string,
): boolean {
  const candidateSelection: VariantSelection = {
    ...currentSelection,
    [groupId]: valueId,
  };

  return product.variants.some((variant) => {
    if (!variant.available) return false;

    return Object.entries(candidateSelection).every(([key, selectedValue]) => {
      if (!selectedValue) return true;
      return variant.optionValueIds[key] === selectedValue;
    });
  });
}

/**
 * Returns the media item associated with a variant, or the product's first media item.
 */
export function getProductMediaForVariant(
  product: Product,
  variant?: ProductVariant,
): ProductMedia | undefined {
  if (variant?.mediaId) {
    const matched = product.media.find((item) => item.id === variant.mediaId);
    if (matched) return matched;
  }
  return product.media[0];
}

