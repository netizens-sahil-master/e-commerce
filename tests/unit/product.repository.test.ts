import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  getAllCategories,
  getAllProducts,
  getCategoryBySlug,
  getFeaturedProducts,
  getProductBySlug,
  getProductsByCategory,
  getRelatedProducts,
} from "@/data/products/product.repository";

describe("product.repository", () => {
  it("exposes validated products and categories", () => {
    const products = getAllProducts();
    const categories = getAllCategories();

    expect(products.length).toBe(42);
    expect(categories.length).toBe(6);
    expect(getCategoryBySlug("bags")?.name).toBe("Bags & Carry");
    expect(getCategoryBySlug("mens-wear")?.name).toBe("Men's Wear");
  });

  it("filters by category and returns related products", () => {
    expect(getProductsByCategory("all").length).toBe(42);
    expect(getProductsByCategory("bags").length).toBe(1);
    expect(getProductsByCategory("mens-wear").length).toBe(22);
    expect(getProductsByCategory("womens-wear").length).toBe(11);
    expect(getProductsByCategory("watches").length).toBe(8);
    expect(getFeaturedProducts().length).toBeGreaterThanOrEqual(3);

    const overshirt = getProductBySlug("linen-overshirt")!;
    const related = getRelatedProducts(overshirt.id, 3);
    expect(related.length).toBe(3);
    expect(related.every((p) => p.id !== overshirt.id)).toBe(true);
    expect(related[0]?.categoryId).toBe("mens-wear");
  });

  it("references existing local media files in public/", () => {
    const publicDir = path.resolve(process.cwd(), "public");

    for (const category of getAllCategories()) {
      const filePath = path.join(publicDir, category.image.src);
      expect(fs.existsSync(filePath)).toBe(true);
    }

    for (const product of getAllProducts()) {
      for (const media of product.media) {
        expect(fs.existsSync(path.join(publicDir, media.src))).toBe(true);
        if (media.poster) {
          expect(fs.existsSync(path.join(publicDir, media.poster))).toBe(true);
        }
      }
    }
  });
});
