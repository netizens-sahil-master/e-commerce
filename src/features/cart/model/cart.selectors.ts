import { getProductById } from "@/data/products/product.repository";
import { resolveVariantPrice } from "@/entities/product/model/product.selectors";
import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import type { CartLineItem, HydratedCartLine } from "./cart.types";

function formatVariantLabel(
  product: Product,
  variant: ProductVariant,
): string {
  if (product.optionGroups.length === 0) {
    return "Standard";
  }

  return product.optionGroups
    .map((group) => {
      const valueId = variant.optionValueIds[group.id];
      const optionValue = group.values.find((val) => val.id === valueId);
      return optionValue?.label ?? valueId;
    })
    .filter(Boolean)
    .join(" · ");
}

/**
 * Joins raw persisted cart items with live catalog product & variant metadata.
 */
export function resolveCartLines(items: CartLineItem[]): HydratedCartLine[] {
  const lines: HydratedCartLine[] = [];

  for (const item of items) {
    const product = getProductById(item.productId);
    if (!product) continue;

    const variant = product.variants.find((v) => v.id === item.variantId);
    if (!variant) continue;

    const { price } = resolveVariantPrice(product, variant);
    lines.push({
      product,
      variant,
      quantity: item.quantity,
      variantLabel: formatVariantLabel(product, variant),
      unitPrice: price,
      lineTotalMinor: price.amountMinor * item.quantity,
    });
  }

  return lines;
}

export function getCartItemCount(items: CartLineItem[]): number {
  return items.reduce((sum, item) => sum + item.quantity, 0);
}

export function getCartSubtotalMinor(lines: HydratedCartLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotalMinor, 0);
}

