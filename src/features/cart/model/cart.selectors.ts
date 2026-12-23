import { getProductById } from "@/data/products/product.repository";
import { resolveVariantPrice } from "@/entities/product/model/product.selectors";
import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import type {
  CartLineItem,
  HydratedCartLine,
  HydratedCartProductGroup,
  HydratedCartVariantAllocation,
} from "./cart.types";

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
    });
  }

  return lines;
}

/**
 * Groups cart items into one entry per product, exposing every available variant
 * with its current quantity so users can allocate quantities inline on /cart.
 */
export function resolveCartProductGroups(
  items: CartLineItem[],
): HydratedCartProductGroup[] {
  const orderedProductIds: string[] = [];
  const qtyByProductAndVariant = new Map<string, Map<string, number>>();

  for (const item of items) {
    if (item.quantity <= 0) continue;
    let variantMap = qtyByProductAndVariant.get(item.productId);
    if (!variantMap) {
      variantMap = new Map<string, number>();
      qtyByProductAndVariant.set(item.productId, variantMap);
      orderedProductIds.push(item.productId);
    }
    variantMap.set(
      item.variantId,
      (variantMap.get(item.variantId) ?? 0) + item.quantity,
    );
  }

  const groups: HydratedCartProductGroup[] = [];

  for (const productId of orderedProductIds) {
    const product = getProductById(productId);
    const variantMap = qtyByProductAndVariant.get(productId);
    if (!product || !variantMap) continue;

    let totalQuantity = 0;
    let subtotalMinor = 0;
    const variantAllocations: HydratedCartVariantAllocation[] = [];

    for (const variant of product.variants) {
      const quantity = variantMap.get(variant.id) ?? 0;
      const { price } = resolveVariantPrice(product, variant);
      const lineTotalMinor = price.amountMinor * quantity;
      totalQuantity += quantity;
      subtotalMinor += lineTotalMinor;

      variantAllocations.push({
        variant,
        variantLabel: formatVariantLabel(product, variant),
        swatch: getVariantSwatch(product, variant),
        unitPrice: price,
        quantity,
        lineTotalMinor,
        available: variant.available,
      });
    }

    if (totalQuantity <= 0) continue;

    groups.push({
      product,
      totalQuantity,
      subtotalMinor,
      currency:
        variantAllocations[0]?.unitPrice.currency ?? product.basePrice.currency,
      variantAllocations,
    });
  }

  return groups;
}

export function getProductCartQuantity(
  items: CartLineItem[],
  productId: string | undefined,
): number {
  if (!productId) return 0;
  return items.reduce(
    (sum, item) => (item.productId === productId ? sum + item.quantity : sum),
    0,
  );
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

export function getCartProductCount(items: CartLineItem[]): number {
  const productIds = new Set<string>();
  for (const item of items) {
    if (item.quantity > 0) {
      productIds.add(item.productId);
    }
  }
  return productIds.size;
}

export function getCartSubtotalMinor(lines: HydratedCartLine[]): number {
  return lines.reduce((sum, line) => sum + line.lineTotalMinor, 0);
}

export function getCartGroupsSubtotalMinor(
  groups: HydratedCartProductGroup[],
): number {
  return groups.reduce((sum, group) => sum + group.subtotalMinor, 0);
}
