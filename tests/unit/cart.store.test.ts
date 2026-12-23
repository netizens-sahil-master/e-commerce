import { beforeEach, describe, expect, it } from "vitest";
import {
  getCartGroupsSubtotalMinor,
  getCartItemCount,
  getCartProductCount,
  getCartSubtotalMinor,
  getProductCartQuantity,
  resolveCartLines,
  resolveCartProductGroups,
} from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";

describe("cart.store & cart.selectors", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isDrawerOpen: false });
  });

  it("maintains variant-level uniqueness for the same product and groups into one entry", () => {
    const store = useCartStore.getState();
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 2);
    store.addItem("prod-linen-overshirt", "overshirt-l-black", 1);
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 1);

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(getCartProductCount(items)).toBe(1);
    expect(getProductCartQuantity(items, "prod-linen-overshirt")).toBe(4);

    const lines = resolveCartLines(items);
    // 4 * 349900 = 1399600
    expect(getCartSubtotalMinor(lines)).toBe(1399600);

    const groups = resolveCartProductGroups(items);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.totalQuantity).toBe(4);
    expect(getCartGroupsSubtotalMinor(groups)).toBe(1399600);
    // All catalog variants appear inside the single group
    expect(groups[0]?.variantAllocations.length).toBeGreaterThanOrEqual(2);
  });

  it("sets variant quantity inline, adjusts total product quantity, and removes product cleanly", () => {
    const store = useCartStore.getState();
    store.setVariantQuantity("prod-linen-overshirt", "overshirt-m-black", 2);
    store.setVariantQuantity("prod-linen-overshirt", "overshirt-l-black", 3);
    expect(
      getProductCartQuantity(
        useCartStore.getState().items,
        "prod-linen-overshirt",
      ),
    ).toBe(5);

    // Increase total from 5 -> 6
    store.setProductTotalQuantity("prod-linen-overshirt", "overshirt-m-black", 6);
    expect(
      getProductCartQuantity(
        useCartStore.getState().items,
        "prod-linen-overshirt",
      ),
    ).toBe(6);

    // Decrease total from 6 -> 4 (trims trailing line first)
    store.setProductTotalQuantity("prod-linen-overshirt", "overshirt-m-black", 4);
    expect(
      getProductCartQuantity(
        useCartStore.getState().items,
        "prod-linen-overshirt",
      ),
    ).toBe(4);

    // Remove entire product entry
    store.removeProduct("prod-linen-overshirt");
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(0);
  });

  it("updates quantity and removes items cleanly", () => {
    const store = useCartStore.getState();
    store.addItem("prod-canvas-tote", "default", 1);
    store.updateQuantity("prod-canvas-tote", "default", 3);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    store.updateQuantity("prod-canvas-tote", "default", 0);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(0);
  });

  it("counts only unique products with positive quantity for header bag count", () => {
    const store = useCartStore.getState();
    store.addItem("prod-linen-overshirt", "overshirt-m-black", 3);
    store.addItem("prod-linen-overshirt", "overshirt-l-black", 2);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(1);

    store.addItem("prod-canvas-tote", "default", 4);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(2);

    expect(
      getCartProductCount([
        { productId: "prod-linen-overshirt", variantId: "overshirt-m-black", quantity: 0 },
        { productId: "prod-canvas-tote", variantId: "default", quantity: 1 },
      ]),
    ).toBe(1);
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
    store.setVariantQuantity("prod-linen-overshirt", "overshirt-m-black", Number.NaN);
    store.setProductTotalQuantity("prod-linen-overshirt", "overshirt-m-black", Number.NaN);

    expect(useCartStore.getState().items).toEqual([
      {
        productId: "prod-linen-overshirt",
        variantId: "overshirt-m-black",
        quantity: 2,
      },
    ]);
  });
});
