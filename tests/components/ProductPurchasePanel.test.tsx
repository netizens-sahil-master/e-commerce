import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getProductBySlug } from "@/data/products/product.repository";
import { ProductPurchasePanel } from "@/features/product-details/ui/ProductPurchasePanel";

describe("ProductPurchasePanel", () => {
  it("updates displayed price when switching pack size and calls onAddToBag", () => {
    const chili = getProductBySlug("kashmiri-chili-masala")!;
    const onAddToBag = vi.fn();

    render(<ProductPurchasePanel product={chili} onAddToBag={onAddToBag} />);

    expect(screen.getByText("₹249")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "1 kg" }));
    expect(screen.getByText("₹1,799")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add to Bag" }));
    expect(onAddToBag).toHaveBeenCalledTimes(1);
    expect(onAddToBag.mock.calls[0]?.[0]?.variant.sku).toBe("SPC-KSH-1KG");
  });

  it("prevents adding unavailable variant combinations to cart", () => {
    const overshirt = getProductBySlug("linen-overshirt")!;
    const onAddToBag = vi.fn();

    render(
      <ProductPurchasePanel
        product={overshirt}
        selection={{ size: "xl", colour: "sand" }}
        onSelectOption={vi.fn()}
        onAddToBag={onAddToBag}
      />,
    );

    const addButton = screen.getByRole("button", { name: "Unavailable" });
    expect(addButton).toBeDisabled();
    fireEvent.click(addButton);
    expect(onAddToBag).not.toHaveBeenCalled();
  });
});

