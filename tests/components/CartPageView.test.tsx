import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/features/cart/model/cart.store";
import { useCartTransitionStore } from "@/features/cart/model/cart-transition.store";
import { CartPageView } from "@/features/cart/ui/CartPageView";

describe("CartPageView", () => {
  beforeEach(() => {
    useCartStore.setState({ items: [], isDrawerOpen: false });
    useCartTransitionStore.setState({
      phase: "idle",
      journeyId: 0,
      originRect: null,
      dockRect: null,
    });
  });

  it("renders EmptyState when cart has no items", () => {
    render(<CartPageView />);
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
    expect(screen.getByText("Nothing packed yet.")).toBeInTheDocument();
  });

  it("renders unpacked items with accurate counts and updates quantities", () => {
    useCartStore.setState({
      items: [
        {
          productId: "prod-kashmiri-chili",
          variantId: "chili-100g",
          quantity: 2,
        },
      ],
      isDrawerOpen: false,
    });

    render(<CartPageView />);

    expect(
      screen.getByText("Single-Origin Kashmiri Chili"),
    ).toBeInTheDocument();
    expect(screen.getByText("Unpacked Items (2)")).toBeInTheDocument();
    expect(screen.getByText("2 pieces ready for checkout.")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Increase quantity for Single-Origin Kashmiri Chili",
      }),
    );

    expect(useCartStore.getState().items[0]?.quantity).toBe(3);
    expect(screen.getByText("Unpacked Items (3)")).toBeInTheDocument();
    expect(screen.getByText("3 pieces ready for checkout.")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Single-Origin Kashmiri Chili (100 g)",
      }),
    );

    expect(useCartStore.getState().items).toHaveLength(0);
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
  });
});
