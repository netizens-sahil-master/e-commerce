import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getProductBySlug } from "@/data/products/product.repository";
import { ProductCard } from "@/entities/product/ui/ProductCard";

describe("ProductCard", () => {
  it("renders product title, formatted price, badge, and actionSlot", () => {
    const overshirt = getProductBySlug("linen-overshirt")!;

    render(
      <ProductCard
        product={overshirt}
        actionSlot={<button type="button">Quick Add</button>}
      />,
    );

    expect(screen.getByText("Relaxed Linen Overshirt")).toBeInTheDocument();
    expect(screen.getByText("₹3,499")).toBeInTheDocument();
    expect(screen.getByText("New")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Quick Add" })).toBeInTheDocument();
  });
});

