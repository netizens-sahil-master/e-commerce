import { beforeEach, describe, expect, it } from "vitest";
import {
  getCartItemCount,
  getCartSubtotalMinor,
  resolveCartLines,
} from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";

describe("cart.store & cart.selectors", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isDrawerOpen: false });
  });

  it("maintains variant-level uniqueness for the same product", () => {
    const store = useCartStore.getState();
    store.addItem("prod-kashmiri-chili", "chili-100g", 2);
    store.addItem("prod-kashmiri-chili", "chili-1kg", 1);
    store.addItem("prod-kashmiri-chili", "chili-100g", 1);

    const items = useCartStore.getState().items;
    expect(items).toHaveLength(2);
    expect(getCartItemCount(items)).toBe(4);

    const lines = resolveCartLines(items);
    // 3 * 24900 (74700) + 1 * 179900 = 254600
    expect(getCartSubtotalMinor(lines)).toBe(254600);
  });

  it("updates quantity and removes items cleanly", () => {
    const store = useCartStore.getState();
    store.addItem("prod-ceramic-kettle", "default", 1);
    store.updateQuantity("prod-ceramic-kettle", "default", 3);
    expect(useCartStore.getState().items[0]?.quantity).toBe(3);

    store.updateQuantity("prod-ceramic-kettle", "default", 0);
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});

