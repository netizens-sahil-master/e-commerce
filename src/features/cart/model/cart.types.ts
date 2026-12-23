import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import type { Money } from "@/shared/types/common.types";

export interface CartLineItem {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface HydratedCartLine {
  product: Product;
  variant: ProductVariant;
  quantity: number;
  variantLabel: string;
  swatch?: string;
  unitPrice: Money;
  lineTotalMinor: number;
}
