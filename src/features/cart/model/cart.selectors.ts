import { getProductRailHref } from "@/data/categories/category-rail.data";
import { getProductById } from "@/data/products/product.repository";
import { resolveVariantPrice } from "@/entities/product/model/product.selectors";
import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import type {
  CartLineItem,
  HydratedCartLine,
} from "./cart.types";
import { sanitizeInternalHref } from "./cart.utils";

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

function getVariantSwatch(
  product: Product,
  variant: ProductVariant,
): string | undefined {
  for (const group of product.optionGroups) {
    const valueId = variant.optionValueIds[group.id];
    const optionValue = group.values.find((val) => val.id === valueId);
    if (optionValue?.swatch) {
      return optionValue.swatch;
    }
  }
  return undefined;
}

function resolveCatalogCartItem(item: CartLineItem): {
  product: Product;
  variant: ProductVariant;
} | null {
  if (!Number.isFinite(item.quantity) || item.quantity <= 0) return null;
  const product = getProductById(item.productId);
  if (!product) return null;
  const variant = product.variants.find((v) => v.id === item.variantId);
  if (!variant) return null;
  return { product, variant };
}

function resolveCartLineHref(
  item: CartLineItem,
  product: Product,
): string {
  return (
    sanitizeInternalHref(item.sourceHref) ??
    getProductRailHref(product.slug, product.categoryId)
  );
}

/**
 * Joins raw persisted cart items with live catalog product & variant metadata.
 */
export function resolveCartLines(items: CartLineItem[]): HydratedCartLine[] {
  const lines: HydratedCartLine[] = [];

  for (const item of items) {
    const resolved = resolveCatalogCartItem(item);
    if (!resolved) continue;
    const { product, variant } = resolved;

    const { price } = resolveVariantPrice(product, variant);
    lines.push({
      product,
      variant,
      quantity: item.quantity,
      variantLabel: formatVariantLabel(product, variant),
      swatch: getVariantSwatch(product, variant),
      unitPrice: price,
      lineTotalMinor: price.amountMinor * item.quantity,
      href: resolveCartLineHref(item, product),
    });
  }

  return lines;
}

/**
 * Counts total pieces across valid catalog lines so the header bag badge
 * always matches the quantity displayed on /cart.
 */
export function getCartItemCount(items: CartLineItem[]): number {
  return items.reduce(
    (sum, item) => (resolveCatalogCartItem(item) ? sum + item.quantity : sum),
    0,
  );
}

export function getCartSubtotalMinor(lines: HydratedCartLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotalMinor, 0);
}
