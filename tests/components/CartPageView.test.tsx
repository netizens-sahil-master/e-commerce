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

  it("groups multi-variant product into one card and supports compact single-variant product", () => {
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

    // Both products appear once each
    expect(screen.getAllByText("Relaxed Linen Overshirt")).toHaveLength(1);
    expect(screen.getAllByText("Waxed Canvas Tote")).toHaveLength(1);
    expect(screen.getByText("Items (2)")).toBeInTheDocument();
    expect(
      screen.getByText("2 products · 4 pieces ready for checkout."),
    ).toBeInTheDocument();

    // Multi-variant card shows selected summary & inline quantity controls
    expect(screen.getByText("Midnight Black (M×2, L×1)")).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Increase quantity for Relaxed Linen Overshirt (M · Midnight Black)",
      }),
    );

    expect(
      screen.getByText("2 products · 5 pieces ready for checkout."),
    ).toBeInTheDocument();

    // Direct numeric input update
    const inputLarge = screen.getByRole("spinbutton", {
      name: "Quantity for Relaxed Linen Overshirt (L · Midnight Black)",
    });
    fireEvent.change(inputLarge, { target: { value: "2" } });

    expect(
      screen.getByText("2 products · 6 pieces ready for checkout."),
    ).toBeInTheDocument();

    // Normal instant delete removes the whole multi-variant product entry
    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Relaxed Linen Overshirt",
      }),
    );

    expect(
      screen.queryByText("Relaxed Linen Overshirt"),
    ).not.toBeInTheDocument();
    expect(screen.getByText("Items (1)")).toBeInTheDocument();

    // Remove compact single-variant product
    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove Waxed Canvas Tote",
      }),
    );

    expect(useCartStore.getState().items).toHaveLength(0);
    expect(screen.getByText("Your bag is empty")).toBeInTheDocument();
  });

  it("surfaces and allows removing stale unavailable variants without skewing counts", () => {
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

    expect(
      screen.getByText("1 product · 3 pieces ready for checkout."),
    ).toBeInTheDocument();
    expect(
      screen.getByText("XL · Warm Sand (Unavailable · ×2)"),
    ).toBeInTheDocument();

    fireEvent.click(
      screen.getByRole("button", {
        name: "Remove unavailable Relaxed Linen Overshirt (XL · Warm Sand)",
      }),
    );

    expect(
      screen.queryByText("XL · Warm Sand (Unavailable · ×2)"),
    ).not.toBeInTheDocument();
    expect(
      screen.getByText("1 product · 1 piece ready for checkout."),
    ).toBeInTheDocument();
  });

  it("shows one briefcase thumbnail per main product during unpack even with multiple variants", () => {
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

    expect(screen.getAllByTestId("briefcase-product-preview")).toHaveLength(1);
  });
});
