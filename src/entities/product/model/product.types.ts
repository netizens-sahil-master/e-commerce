import type { Money } from "@/shared/types/common.types";
import type { ProductMedia } from "@/entities/media/model/media.types";

export type { Money, ProductMedia };

export type OptionDisplayType = "pills" | "swatch" | "select";

export type ProductMotionPreset = "turn" | "pack-drop" | "precision" | "tilt";

export interface ProductOptionValue {
  id: string;
  label: string;
  /** Optional CSS color for visual swatches */
  swatch?: string;
}

export interface ProductOptionGroup {
  id: string;
  name: string;
  displayType?: OptionDisplayType;
  values: ProductOptionValue[];
}

export interface ProductVariant {
  id: string;
  sku: string;
  optionValueIds: Record<string, string>;
  /** Optional price override; falls back to product.basePrice */
  price?: Money;
  compareAtPrice?: Money;
  /** Optional gallery media ID jump when variant is selected */
  mediaId?: string;
  available: boolean;
}

export interface ProductAttribute {
  group?: string;
  label: string;
  value: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  shortDescription?: string;
  description: string;
  categoryId: string;
  tags: string[];
  basePrice: Money;
  compareAtPrice?: Money;
  media: ProductMedia[];
  optionGroups: ProductOptionGroup[];
  variants: ProductVariant[];
  attributes: ProductAttribute[];
  motionPreset?: ProductMotionPreset;
  featured?: boolean;
  isNew?: boolean;
  rating?: number;
  reviewCount?: number;
  craftNote?: string;
  fitNote?: string;
}

