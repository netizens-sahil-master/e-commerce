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
    const kettle = getProductBySlug("ceramic-pourover-kettle")!;
    expect(kettle).toBeDefined();

    const defaultSelection = getDefaultSelection(kettle);
    expect(defaultSelection).toEqual({});

    const variant = findMatchingVariant(kettle, defaultSelection);
    expect(variant?.id).toBe("default");
    expect(variant?.available).toBe(true);

    const resolved = resolveVariantPrice(kettle, variant);
    expect(resolved.price.amountMinor).toBe(289900);
    expect(resolved.compareAtPrice?.amountMinor).toBe(329900);
    expect(getDiscountPercentage(resolved.price, resolved.compareAtPrice)).toBe(12);
  });
});

describe("product.selectors — 1-option product (pack sizes)", () => {
  it("resolves variant-specific price overrides and availability", () => {
    const chili = getProductBySlug("kashmiri-chili-masala")!;
    expect(chili).toBeDefined();

    const variant1kg = findMatchingVariant(chili, { "pack-size": "1kg" });
    expect(variant1kg?.sku).toBe("SPC-KSH-1KG");

    const resolved = resolveVariantPrice(chili, variant1kg);
    expect(resolved.price.amountMinor).toBe(179900);
    expect(resolved.compareAtPrice?.amountMinor).toBe(210000);

    expect(isOptionValueAvailable(chili, {}, "pack-size", "100g")).toBe(true);
    expect(isOptionValueAvailable(chili, {}, "pack-size", "500g")).toBe(false);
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

