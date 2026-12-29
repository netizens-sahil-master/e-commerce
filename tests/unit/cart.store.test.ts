import { beforeEach, describe, expect, it } from "vitest";
import {
  getCartItemCount,
  getCartSubtotalMinor,
  resolveCartLines,
} from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import { sanitizeInternalHref } from "@/features/cart/model/cart.utils";

describe("cart.store & cart.selectors", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [] });
  });

  it("maintains variant-level uniqueness and accumulates quantities per variant", () => {
    const store = useCartStore.getState();
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 2);
    store.addItem("prod-linen-overshirt", "overshirt-l-black", 1);
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 1);

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(getCartItemCount(items)).toBe(4);

    const lines = resolveCartLines(items);
    expect(lines).toHaveLength(2);
    // 4 * 349900 = 1399600
    expect(getCartSubtotalMinor(lines)).toBe(1399600);
  });

  it("updates quantity and removes items cleanly", () => {
    const store = useCartStore.getState();
    store.addItem("prod-canvas-tote", "default", 1);
    store.updateQuantity("prod-canvas-tote", "default", 3);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    store.updateQuantity("prod-canvas-tote", "default", 0);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(getCartItemCount(useCartStore.getState().items)).toBe(0);
  });

  it("accumulates total quantity across valid catalog lines for getCartItemCount", () => {
    const store = useCartStore.getState();
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 1);
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 3);
    store.addItem("prod-linen-overshirt", "overshirt-l-black", 2);
    expect(getCartItemCount(useCartStore.getState().items)).toBe(6);

    // Ignores deleted products, missing variants, and zero/non-finite quantities
    expect(
      getCartItemCount([
        { productId: "prod-linen-overshirt", variantId: "overshirt-m-black", quantity: 2 },
        { productId: "deleted-product", variantId: "missing", quantity: 5 },
        { productId: "prod-linen-overshirt", variantId: "does-not-exist", quantity: 4 },
        { productId: "prod-canvas-tote", variantId: "default", quantity: 0 },
        { productId: "prod-canvas-tote", variantId: "default", quantity: Number.NaN },
      ]),
    ).toBe(2);
  });

  it("ignores non-finite quantities without corrupting cart state", () => {
    const store = useCartStore.getState();
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 2);
    store.addItem("prod-linen-overshirt", "overshirt-m-black", Number.NaN);
    store.updateQuantity("prod-linen-overshirt", "overshirt-m-black", Number.POSITIVE_INFINITY);

    expect(useCartStore.getState().items).toEqual([
      {
        productId: "prod-linen-overshirt",
        variantId: "overshirt-m-black",
        quantity: 2,
      },
    ]);
  });

  it("sanitizes internal hrefs and blocks open-redirect payloads", () => {
    expect(sanitizeInternalHref("/womens-wear/sarees")).toBe(
      "/womens-wear/sarees",
    );
    expect(sanitizeInternalHref("/#lookbook")).toBe("/#lookbook");
    expect(sanitizeInternalHref(undefined)).toBeUndefined();
    expect(sanitizeInternalHref("")).toBeUndefined();
    expect(sanitizeInternalHref("https://evil.com")).toBeUndefined();
    expect(sanitizeInternalHref("//evil.com")).toBeUndefined();
    expect(sanitizeInternalHref("/\\evil.com")).toBeUndefined();
    expect(sanitizeInternalHref("/foo\\bar")).toBeUndefined();
    expect(sanitizeInternalHref("/\t/evil.com")).toBeUndefined();
    expect(sanitizeInternalHref("/mens-wear\n")).toBeUndefined();
  });

  it("persists safe sourceHref and falls back to the product rail href", () => {
    const store = useCartStore.getState();
    store.addItem(
      "prod-royal-teal-banarasi-saree",
      "royal-teal-banarasi-saree-free",
      1,
      "/womens-wear/sarees",
    );
    store.addItem(
      "prod-linen-overshirt",
      "overshirt-m-black",
      1,
      "//evil.com/phish",
    );

    const lines = resolveCartLines(useCartStore.getState().items);
    expect(lines[0]?.href).toBe("/womens-wear/sarees");
    expect(lines[1]?.href).toBe("/mens-wear/overshirts-jackets");
  });
});
