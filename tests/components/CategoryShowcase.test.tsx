import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  getAllCategories,
  getAllProducts,
} from "@/data/products/product.repository";
import { CategoryShowcase } from "@/features/home/ui/sections/CategoryShowcase";

describe("CategoryShowcase", () => {
  it("filters rendered products when selecting a category pill", () => {
    render(
      <CategoryShowcase
        config={{
          type: "category-showcase",
          id: "categories",
          eyebrow: "Browse",
          title: "Filter",
          subtitle: "Select a category",
        }}
        categories={getAllCategories()}
        products={getAllProducts()}
      />,
    );

    expect(screen.getByText("Relaxed Linen Overshirt")).toBeInTheDocument();
    expect(screen.getByText("Single-Origin Kashmiri Chili")).toBeInTheDocument();
    expect(screen.getByText("Stoneware Pour-Over Kettle")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Pantry & Spices" }));

    expect(screen.getByText("Single-Origin Kashmiri Chili")).toBeInTheDocument();
    expect(screen.queryByText("Relaxed Linen Overshirt")).not.toBeInTheDocument();
    expect(
      screen.queryByText("Stoneware Pour-Over Kettle"),
    ).not.toBeInTheDocument();
  });
});

