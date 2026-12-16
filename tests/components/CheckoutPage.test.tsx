import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useCartStore } from "@/features/cart/model/cart.store";
import { CheckoutPage } from "@/features/checkout/ui/CheckoutPage";

describe("CheckoutPage", () => {
  beforeEach(() => {
    useCartStore.setState({
      items: [
        {
          productId: "prod-ceramic-kettle",
          variantId: "default",
          quantity: 1,
        },
      ],
      isDrawerOpen: false,
    });
  });

  it("validates required fields via Zod and renders DemoResultBanner on valid submit", async () => {
    render(<CheckoutPage />);

    fireEvent.click(
      screen.getByRole("button", { name: "Complete Demo Checkout" }),
    );

    expect(
      await screen.findByText("Please enter a valid email address."),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Email"), {
      target: { value: "alex@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Full Name"), {
      target: { value: "Alex Patel" },
    });
    fireEvent.change(screen.getByLabelText("Phone"), {
      target: { value: "9876543210" },
    });
    fireEvent.change(screen.getByLabelText("Street Address"), {
      target: { value: "42 MG Road" },
    });
    fireEvent.change(screen.getByLabelText("City"), {
      target: { value: "Ahmedabad" },
    });
    fireEvent.change(screen.getByLabelText("Postal Code"), {
      target: { value: "380009" },
    });

    fireEvent.click(
      screen.getByRole("button", { name: "Complete Demo Checkout" }),
    );

    await waitFor(() => {
      expect(screen.getByText("Demo checkout complete")).toBeInTheDocument();
    });
    expect(useCartStore.getState().items).toHaveLength(0);
  });
});

