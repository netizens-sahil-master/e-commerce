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

  it("disables unavailable pack sizes on 1-option products", () => {
    const chili = getProductBySlug("kashmiri-chili-masala")!;

    render(
      <VariantSelector
        product={chili}
        selection={{ "pack-size": "100g" }}
        onSelectOption={vi.fn()}
      />,
    );

    expect(screen.getByRole("button", { name: "500 g" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "1 kg" })).toBeEnabled();
  });

  it("renders nothing for zero-option products", () => {
    const kettle = getProductBySlug("ceramic-pourover-kettle")!;

    const { container } = render(
      <VariantSelector
        product={kettle}
        selection={{}}
        onSelectOption={vi.fn()}
      />,
    );

    expect(container.firstChild).toBeNull();
  });
});

