---
name: storefront-catalog-and-variants
description: >-
  Category-agnostic catalog, dynamic option groups, variant matching, attributes, and money formatting. Use when working on products, variants, categories, or src/data/.
---

# Skill: Category-Agnostic Catalog & Variants

## Core Principle
The exact same codebase must support **Clothing** (`Size: S/M/L/XL`, `Colour`), **Spices/Masalas** (`Pack Size: 100 g / 250 g / 500 g / 1 kg`), **Electronics** (`Storage: 128 GB / 256 GB`), and **Zero-Option Products** with **zero `if (category === ...)` conditionals**.

## Data Contracts (`src/entities/product/model/product.types.ts`)
- `Money`: `{ amountMinor: number; currency: string }` (e.g., `149900` = ₹1,499.00). Always format via `formatMoney()` (`Intl.NumberFormat`).
- `ProductOptionValue`: `{ id: string; label: string; swatch?: string }`.
- `ProductOptionGroup`: `{ id: string; name: string; displayType?: "pills" | "swatch" | "select"; values: ProductOptionValue[] }`.
  - `"pills"` (default): Sizes (`XL`, `250 g`, `1 kg`).
  - `"swatch"`: Visual color swatches (`swatch` hex/CSS value).
  - `"select"`: Dropdown when a group has many options.
- `ProductVariant`: `{ id: string; sku: string; optionValueIds: Record<string, string>; price?: Money; compareAtPrice?: Money; mediaId?: string; available: boolean }`.
  - Falls back to `product.basePrice` / `product.compareAtPrice` if omitted.
  - Switches displayed gallery media when `mediaId` is set.
- `ProductAttribute`: `{ group?: string; label: string; value: string }` (e.g., `Fabric: 100% Linen`, `Origin: Pampore, Kashmir`, `Heat Level: Medium`, `Warranty: 2 Years`).

## Mandatory Rules
1. **Zero-Option Products:** Products with `optionGroups: []` MUST still have **1 default variant** with `optionValueIds: {}` so cart and checkout logic never branch.
2. **Variant Resolution (`product.selectors.ts`):**
   - Match selected `Record<groupId, valueId>` to a `ProductVariant`.
   - Disable or clearly mark unavailable option combinations; **never** allow adding an unavailable/invalid combination to cart.
   - Provide `resolveVariantPrice(product, variant)` and `isOptionValueAvailable(product, currentSelection, groupId, valueId)`.
3. **Repository Isolation (`src/data/products/product.repository.ts`):**
   - Features read catalog data through repository functions (`getAllProducts`, `getProductBySlug`, `getRelatedProducts`, `getProductsByCategory`), never importing raw arrays directly into UI components.
   - **API Migration Note:** Currently backed by static local demo arrays (`products.data.ts`, `categories.data.ts`). When integrating a live API/CMS, convert `product.repository.ts` functions to `async` (fetching + mapping + validating with Zod) and `await` them in Server Components (`HomePage`, `/products/[slug]/page.tsx`)—keeping `entities/` and UI components unchanged.

