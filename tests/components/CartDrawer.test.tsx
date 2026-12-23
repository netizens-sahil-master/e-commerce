import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/features/cart/model/cart.store";
import { CartDrawer } from "@/features/cart/ui/CartDrawer";

describe("CartDrawer", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isDrawerOpen: true });
  });

  it("renders EmptyState when cart has no items", () => {
    render(<CartDrawer />);
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
  });

  it("renders items, updates quantity, and removes items", () => {
    useCartStore.setState({
      items: [
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-m-black",
          quantity: 1,
        },
      ],
      isDrawerOpen: true,
    });

    render(<CartDrawer />);

    expect(screen.getByText("Relaxed Linen Overshirt")).toBeInTheDocument();
    expect(screen.getByText("M · Midnight Black")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Increase quantity for Relaxed Linen Overshirt",
      }),
    );
    expect(useCartStore.getState().items[0]?.quantity).toBe(2);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Relaxed Linen Overshirt (M · Midnight Black)",
      }),
    );
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
  });
});
