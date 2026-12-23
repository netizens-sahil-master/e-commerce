import { describe, expect, it } from "vitest";
import { getProductBySlug } from "@/data/products/product.repository";
import {
  findMatchingVariant,
  getDefaultSelection,
  getProductMediaForVariant,
  isOptionValueAvailable,
  resolveVariantPrice,
} from "@/entities/product/model/product.selectors";
import {
  getDiscountPercentage,
  getPrimaryImage,
} from "@/entities/product/model/product.utils";

describe("product.selectors — 0-option product", () => {
  it("resolves default variant and base price cleanly", () => {
    const tote = getProductBySlug("canvas-tote")!;
    expect(tote).toBeDefined();

    const defaultSelection = getDefaultSelection(tote);
    expect(defaultSelection).toEqual({});

    const variant = findMatchingVariant(tote, defaultSelection);
    expect(variant?.id).toBe("default");
    expect(variant?.available).toBe(true);

    const resolved = resolveVariantPrice(tote, variant);
    expect(resolved.price.amountMinor).toBe(429900);
    expect(resolved.compareAtPrice?.amountMinor).toBe(499900);
    expect(getDiscountPercentage(resolved.price, resolved.compareAtPrice)).toBe(14);
  });
});

describe("product.selectors — 1-option product (colour)", () => {
  it("resolves variant media and availability", () => {
    const beanie = getProductBySlug("merino-knit-beanie")!;
    expect(beanie).toBeDefined();

    const charcoalVariant = findMatchingVariant(beanie, { colour: "charcoal" });
    expect(charcoalVariant?.sku).toBe("ACC-MRN-CHR");

    const media = getProductMediaForVariant(beanie, charcoalVariant);
    expect(media?.id).toBe("beanie-charcoal");

    expect(isOptionValueAvailable(beanie, {}, "colour", "olive")).toBe(true);
    expect(isOptionValueAvailable(beanie, {}, "colour", "charcoal")).toBe(true);
  });
});

describe("product.selectors — 2-option product (size + colour)", () => {
  it("checks cross-option availability and resolves variant media", () => {
    const overshirt = getProductBySlug("linen-overshirt")!;
    expect(overshirt).toBeDefined();

    expect(
      isOptionValueAvailable(overshirt, { colour: "sand" }, "size", "xl"),
    ).toBe(false);
    expect(
      isOptionValueAvailable(overshirt, { colour: "black" }, "size", "xl"),
    ).toBe(true);

    const sandLarge = findMatchingVariant(overshirt, {
      size: "l",
      colour: "sand",
    });
    expect(sandLarge?.available).toBe(true);

    const media = getProductMediaForVariant(overshirt, sandLarge);
    expect(media?.id).toBe("overshirt-sand");

    const primaryImage = getPrimaryImage(overshirt);
    expect(primaryImage?.type).toBe("image");
  });
});
