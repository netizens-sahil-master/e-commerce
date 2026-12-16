# Data & Variant Contracts Specification

> **Rule:** Zero category conditionals (`if (category === "clothing")`). Every product category uses the exact same `Product`, `ProductOptionGroup`, `ProductVariant`, and `ProductAttribute` types.

---

## 1. Core Types (`src/entities/product/model/product.types.ts`)

```ts
export type Money = {
  amountMinor: number; // Integer minor units: 149900 = ₹1,499.00 or $1,499.00
  currency: string;    // ISO 4217: "INR", "USD", "AED", etc.
};

export type ProductMedia = {
  id: string;
  type: "image" | "video";
  src: string;
  alt: string;
  width?: number;
  height?: number;
  poster?: string;         // Required when type === "video"
  objectPosition?: string; // e.g. "center top"
};

export type ProductOptionValue = {
  id: string;
  label: string;           // e.g. "XL", "250 g", "1 kg", "Midnight Black", "256 GB"
  swatch?: string;         // Optional CSS color for visual swatches
};

export type ProductOptionGroup = {
  id: string;
  name: string;            // e.g. "Size", "Pack Size", "Colour", "Storage"
  displayType?: "pills" | "swatch" | "select";
  values: ProductOptionValue[];
};

export type ProductVariant = {
  id: string;
  sku: string;
  optionValueIds: Record<string, string>; // e.g. { size: "xl", colour: "black" }
  price?: Money;           // Optional override; falls back to product.basePrice
  compareAtPrice?: Money;
  mediaId?: string;        // Optional gallery jump when variant is selected
  available: boolean;
};

export type ProductAttribute = {
  group?: string;
  label: string;           // e.g. "Fabric", "Origin", "Heat Level", "Warranty"
  value: string;
};

export type ProductMotionPreset = "turn" | "pack-drop" | "precision" | "tilt";

export type Product = {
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
};
```

---

## 2. Multi-Category Examples (Same Codebase, Zero Branching)

### Example A: Clothing (2 Option Groups: `Size` + `Colour`)
- `optionGroups`:
  - `{ id: "size", name: "Size", displayType: "pills", values: [{ id: "m", label: "M" }, { id: "l", label: "L" }, { id: "xl", label: "XL" }] }`
  - `{ id: "colour", name: "Colour", displayType: "swatch", values: [{ id: "black", label: "Midnight Black", swatch: "#141414" }, { id: "sand", label: "Warm Sand", swatch: "#d6cbb9" }] }`
- `variants`: Each `{ size, colour }` pair has its own `sku`, `available`, and `mediaId` pointing to that colour's image.

### Example B: Spices / Masalas (1 Option Group: `Pack Size`)
- `optionGroups`:
  - `{ id: "pack-size", name: "Pack Size", displayType: "pills", values: [{ id: "100g", label: "100 g" }, { id: "250g", label: "250 g" }, { id: "500g", label: "500 g" }, { id: "1kg", label: "1 kg" }] }`
- `variants`: Each weight overrides `price` (e.g., `100 g` = `14900`, `1 kg` = `99900`) and optionally `mediaId` for the pouch size photo.
- `attributes`: `[{ label: "Origin", value: "Pampore, Kashmir" }, { label: "Heat Level", value: "Medium-High" }]`.

### Example C: Zero-Option Product (e.g., Ceramic Pour-Over Kettle / Coffee Table Book)
- `optionGroups`: `[]`
- `variants`: `[{ id: "default", sku: "KTL-001", optionValueIds: {}, available: true }]`
- Cart and checkout still receive `{ productId, variantId: "default", quantity }` — zero special cases.

---

## 3. Variant Selection & Price Resolution (`product.selectors.ts`)
- `getDefaultSelection(product)`: Picks the first `available` variant's `optionValueIds` (or `variants[0].optionValueIds` if all out of stock).
- `findMatchingVariant(product, selection)`: Finds the variant where every `groupId` in `optionGroups` matches `variant.optionValueIds[groupId] === selection[groupId]`.
- `resolveVariantPrice(product, variant)`: Returns `{ price: variant?.price ?? product.basePrice, compareAtPrice: variant?.compareAtPrice ?? product.compareAtPrice }`.
- `isOptionValueAvailable(product, selection, groupId, valueId)`: Checks whether at least one `available: true` variant exists matching `valueId` combined with the other currently selected options.

