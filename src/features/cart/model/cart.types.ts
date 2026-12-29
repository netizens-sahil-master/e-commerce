import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import type { Money } from "@/shared/types/common.types";

export interface CartLineItem {
  productId: string;
  variantId: string;
  quantity: number;
  /** Internal storefront route where this line was last added (e.g. /womens-wear/sarees). */
  sourceHref?: string;
}

export interface HydratedCartLine {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  variantLabel: string;
  swatch?: string;
  unitPrice: Money;
  lineTotalMinor: number;
  /** Destination route when clicking this item in the bag to return to its collection page. */
  href: string;
}
