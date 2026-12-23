import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getProductBySlug } from "@/data/products/product.repository";
import { VariantSelector } from "@/entities/product/ui/VariantSelector";

describe("VariantSelector", () => {
  it("disables unavailable option combinations on 2-option products", () => {
    const overshirt = getProductBySlug("linen-overshirt")!;

    render(
      <VariantSelector
        product={overshirt}
        selection={{ size: "m", colour: "sand" }}
        onSelectOption={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "XL" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "L" })).toBeEnabled();
  });

  it("renders selectable colour swatches on 1-option products", () => {
    const beanie = getProductBySlug("merino-knit-beanie")!;

    render(
      <VariantSelector
        product={beanie}
        selection={{ colour: "olive" }}
        onSelectOption={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "Colour: Moss Olive" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Colour: Charcoal" })).toBeEnabled();
  });

  it("renders nothing for zero-option products", () => {
    const tote = getProductBySlug("canvas-tote")!;

    const { container } = render(
      <VariantSelector
        product={tote}
        selection={{}}
        onSelectOption={vi.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });
});
