import type { Money, Product } from "@/entities/product/model/product.types";

export interface ProductSizeOption {
  id: string;
  label: string;
}

export interface StudioProductSeed {
  id: string;
  slug: string;
  skuPrefix: string;
  name: string;
  shortDescription: string;
  description: string;
  tags: string[];
  priceMinor: number;
  compareAtPriceMinor?: number;
  imageSrc: string;
  imageAlt: string;
  colorId: string;
  colorLabel: string;
  colorSwatch: string;
  craftNote: string;
  fitNote: string;
  fabric: string;
  detailLabel: string;
  detailValue: string;
  isNew?: boolean;
  rating: number;
  reviewCount: number;
  /** Optional per-product sizing override (e.g. trousers, sarees, footwear, kids). */
  sizes?: ProductSizeOption[];
  /** Optional per-product media dimension overrides when an image differs from defaults. */
  mediaWidth?: number;
  mediaHeight?: number;
  /** Optional per-product care note override. */
  careNote?: string;
}

export interface StudioProductBuilderDefaults {
  categoryId: string;
  currency?: Money["currency"];
  defaultSizes: ProductSizeOption[];
  mediaWidth: number;
  mediaHeight: number;
  careNote: string;
}

/**
 * Reusable factory for creating category-agnostic studio garment products.
 * Adding a new department (e.g. kids-wear, bags, watches, footwear) only needs
 * a new defaults config — zero duplicated Product mapping code.
 */
export function createStudioProductBuilder(
  defaults: StudioProductBuilderDefaults,
) {
  const currency: Money["currency"] = defaults.currency ?? "INR";

  return function buildStudioProduct(seed: StudioProductSeed): Product {
    const sizes = seed.sizes ?? defaults.defaultSizes;
    const mediaId = `${seed.slug}-main`;

    return {
      id: seed.id,
      slug: seed.slug,
      name: seed.name,
      shortDescription: seed.shortDescription,
      description: seed.description,
      categoryId: defaults.categoryId,
      tags: seed.tags,
      basePrice: { amountMinor: seed.priceMinor, currency },
      ...(seed.compareAtPriceMinor !== undefined
        ? {
            compareAtPrice: {
              amountMinor: seed.compareAtPriceMinor,
              currency,
            },
          }
        : {}),
      motionPreset: "turn",
      ...(seed.isNew ? { isNew: true } : {}),
      rating: seed.rating,
      reviewCount: seed.reviewCount,
      craftNote: seed.craftNote,
      fitNote: seed.fitNote,
      media: [
        {
          id: mediaId,
          type: "image",
          src: seed.imageSrc,
          alt: seed.imageAlt,
          width: seed.mediaWidth ?? defaults.mediaWidth,
          height: seed.mediaHeight ?? defaults.mediaHeight,
        },
      ],
      optionGroups: [
        {
          id: "size",
          name: "Size",
          displayType: "pills",
          values: sizes,
        },
        {
          id: "color",
          name: "Color",
          displayType: "swatch",
          values: [
            {
              id: seed.colorId,
              label: seed.colorLabel,
              swatch: seed.colorSwatch,
            },
          ],
        },
      ],
      variants: sizes.map((size) => ({
        id: `${seed.slug}-${size.id}`,
        sku: `${seed.skuPrefix}-${size.label.toUpperCase().replace(/\s+/g, "")}`,
        optionValueIds: { size: size.id, color: seed.colorId },
        mediaId,
        available: true,
      })),
      attributes: [
        { group: "Material", label: "Fabric", value: seed.fabric },
        { group: "Craft", label: seed.detailLabel, value: seed.detailValue },
        {
          group: "Care",
          label: "Care",
          value: seed.careNote ?? defaults.careNote,
        },
      ],
    };
  };
}

