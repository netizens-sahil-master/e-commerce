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
          productId: "prod-kashmiri-chili",
          variantId: "chili-100g",
          quantity: 1,
        },
      ],
      isDrawerOpen: true,
    });

    render(<CartDrawer />);

    expect(
      screen.getByText("Single-Origin Kashmiri Chili"),
    ).toBeInTheDocument();
    expect(screen.getByText("100 g")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Increase quantity for Single-Origin Kashmiri Chili",
      }),
    );
    expect(useCartStore.getState().items[0]?.quantity).toBe(2);

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Single-Origin Kashmiri Chili (100 g)",
      }),
    );
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
  });
});

