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

  it("renders separate read-only entries per variant with Remove and Clear bag controls", () => {
    useCartStore.setState({
      items: [
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-m-black",
          quantity: 2,
        },
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-l-black",
          quantity: 1,
        },
        {
          productId: "prod-canvas-tote",
          variantId: "default",
          quantity: 1,
        },
      ],
      isDrawerOpen: false,
    });

    render(<CartPageView />);

    // Same product appears as separate entries per variant
    expect(screen.getAllByText("Relaxed Linen Overshirt")).toHaveLength(2);
    expect(screen.getAllByText("Waxed Canvas Tote")).toHaveLength(1);
    expect(screen.getByText("Items (3)")).toBeInTheDocument();
    expect(screen.getByText("4 items ready for checkout.")).toBeInTheDocument();

    // Read-only summary rows: no quantity steppers or spinbuttons on /cart
    expect(screen.queryByRole("spinbutton")).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Increase quantity/i }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /Decrease quantity/i }),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Qty: 2")).toBeInTheDocument();
    expect(screen.getAllByText("Qty: 1")).toHaveLength(2);

    // Removing one variant leaves the other variant intact
    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Relaxed Linen Overshirt (M · Midnight Black)",
      }),
    );

    expect(screen.getAllByText("Relaxed Linen Overshirt")).toHaveLength(1);
    expect(screen.getByText("Items (2)")).toBeInTheDocument();
    expect(screen.getByText("2 items ready for checkout.")).toBeInTheDocument();

    // Clear bag empties everything
    fireEvent.click(screen.getByRole("button", { name: "Clear bag" }));
    expect(useCartStore.getState().items).toHaveLength(0);
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
  });

  it("flags unavailable variants for removal and skips deleted products in counts", () => {
    useCartStore.setState({
      items: [
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-m-black",
          quantity: 1,
        },
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-xl-sand",
          quantity: 2,
        },
        {
          productId: "deleted-product",
          variantId: "missing",
          quantity: 4,
        },
      ],
      isDrawerOpen: false,
    });

    render(<CartPageView />);

    expect(screen.getByText("3 items ready for checkout.")).toBeInTheDocument();
    expect(screen.getByText("Unavailable")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Relaxed Linen Overshirt (XL · Warm Sand)",
      }),
    );

    expect(screen.queryByText("Unavailable")).not.toBeInTheDocument();
    expect(screen.getByText("1 item ready for checkout.")).toBeInTheDocument();
  });

  it("shows one briefcase thumbnail per variant line during unpack", () => {
    useCartStore.setState({
      items: [
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-m-black",
          quantity: 2,
        },
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-l-black",
          quantity: 1,
        },
        {
          productId: "prod-linen-overshirt",
          variantId: "overshirt-m-sand",
          quantity: 3,
        },
      ],
      isDrawerOpen: false,
    });
    useCartTransitionStore.setState({
      phase: "unpacking",
      journeyId: 1,
      originRect: null,
      dockRect: null,
    });

    render(<CartPageView />);

    expect(screen.getAllByTestId("briefcase-product-preview")).toHaveLength(3);
  });
});
