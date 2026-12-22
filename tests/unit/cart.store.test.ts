import { beforeEach, describe, expect, it } from "vitest";
import {
  getCartGroupsSubtotalMinor,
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
    store.addItem("prod-kashmiri-chili", "chili-100g", 2);
    store.addItem("prod-kashmiri-chili", "chili-1kg", 1);
    store.addItem("prod-kashmiri-chili", "chili-100g", 1);

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(getCartProductCount(items)).toBe(1);
    expect(getProductCartQuantity(items, "prod-kashmiri-chili")).toBe(4);

    const lines = resolveCartLines(items);
    // 3 * 24900 (74700) + 1 * 179900 = 254600
    expect(getCartSubtotalMinor(lines)).toBe(254600);

    const groups = resolveCartProductGroups(items);
    expect(groups).toHaveLength(1);
    expect(groups[0]?.totalQuantity).toBe(4);
    expect(getCartGroupsSubtotalMinor(groups)).toBe(254600);
    // All catalog variants appear inside the single group
    expect(groups[0]?.variantAllocations.length).toBeGreaterThanOrEqual(2);
  });

  it("sets variant quantity inline, adjusts total product quantity, and removes product cleanly", () => {
    const store = useCartStore.getState();
    store.setVariantQuantity("prod-kashmiri-chili", "chili-100g", 2);
    store.setVariantQuantity("prod-kashmiri-chili", "chili-1kg", 3);
    expect(
      getProductCartQuantity(
        useCartStore.getState().items,
        "prod-kashmiri-chili",
      ),
    ).toBe(5);

    // Increase total from 5 -> 6
    store.setProductTotalQuantity("prod-kashmiri-chili", "chili-100g", 6);
    expect(
      getProductCartQuantity(
        useCartStore.getState().items,
        "prod-kashmiri-chili",
      ),
    ).toBe(6);

    // Decrease total from 6 -> 4 (trims trailing line first)
    store.setProductTotalQuantity("prod-kashmiri-chili", "chili-100g", 4);
    expect(
      getProductCartQuantity(
        useCartStore.getState().items,
        "prod-kashmiri-chili",
      ),
    ).toBe(4);

    // Remove entire product entry
    store.removeProduct("prod-kashmiri-chili");
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(0);
  });

  it("updates quantity and removes items cleanly", () => {
    const store = useCartStore.getState();
    store.addItem("prod-ceramic-kettle", "default", 1);
    store.updateQuantity("prod-ceramic-kettle", "default", 3);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    store.updateQuantity("prod-ceramic-kettle", "default", 0);
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(0);
  });

  it("counts only unique products with positive quantity for header bag count", () => {
    const store = useCartStore.getState();
    store.addItem("prod-kashmiri-chili", "chili-100g", 3);
    store.addItem("prod-kashmiri-chili", "chili-1kg", 2);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(1);

    store.addItem("prod-ceramic-kettle", "default", 4);
    expect(getCartProductCount(useCartStore.getState().items)).toBe(2);

    expect(
      getCartProductCount([
        { productId: "prod-kashmiri-chili", variantId: "chili-100g", quantity: 0 },
        { productId: "prod-ceramic-kettle", variantId: "default", quantity: 1 },
      ]),
    ).toBe(1);
  });

  it("ignores non-finite quantities without corrupting cart state", () => {
    const store = useCartStore.getState();
    store.addItem("prod-kashmiri-chili", "chili-100g", 2);
    store.addItem("prod-kashmiri-chili", "chili-100g", Number.NaN);
    store.updateQuantity("prod-kashmiri-chili", "chili-100g", Number.POSITIVE_INFINITY);
    store.setVariantQuantity("prod-kashmiri-chili", "chili-100g", Number.NaN);
    store.setProductTotalQuantity("prod-kashmiri-chili", "chili-100g", Number.NaN);

    expect(useCartStore.getState().items).toEqual([
      {
        productId: "prod-kashmiri-chili",
        variantId: "chili-100g",
        quantity: 2,
      },
    ]);
  });
});
