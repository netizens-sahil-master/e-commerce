import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getProductBySlug } from "@/data/products/product.repository";
import { ProductPurchasePanel } from "@/features/product-details/ui/ProductPurchasePanel";

describe("ProductPurchasePanel", () => {
  it("switches colour option and calls onAddToBag with matching SKU", () => {
    const beanie = getProductBySlug("merino-knit-beanie")!;
    const onAddToBag = vi.fn();

    render(<ProductPurchasePanel product={beanie} onAddToBag={onAddToBag} />);

    expect(screen.getByText("₹1,499")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Colour: Charcoal" }));
    fireEvent.click(screen.getByRole("button", { name: "Add to Bag" }));

    expect(onAddToBag).toHaveBeenCalledTimes(1);
    expect(onAddToBag.mock.calls[0]?.[0]?.variant.sku).toBe("ACC-MRN-CHR");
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
