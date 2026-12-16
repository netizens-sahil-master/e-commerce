import type { Category } from "@/entities/category/model/category.types";
import type { Product } from "@/entities/product/model/product.types";
import { categoriesData } from "@/data/categories/categories.data";
import { productsData } from "./products.data";

/**
 * Catalog Repository Boundary
 *
 * Currently backed by static local demo data (products.data.ts, categories.data.ts).
 * When integrating a live backend/CMS API, convert these functions to `async`
 * (fetch + map + validate with Zod) and `await` them in Server Components
 * (HomePage, /products/[slug]/page.tsx). UI components and entities remain unchanged.
 */

export function getAllProducts(): Product[] {
  return productsData;
}

export function getProductBySlug(slug: string): Product | undefined {
  return productsData.find((product) => product.slug === slug);
}

export function getProductById(id: string): Product | undefined {
  return productsData.find((product) => product.id === id);
}

export function getFeaturedProducts(): Product[] {
  return productsData.filter((product) => product.featured);
}

export function getProductsByCategory(categoryId: string): Product[] {
  if (categoryId === "all") {
    return productsData;
  }
  return productsData.filter((product) => product.categoryId === categoryId);
}

export function getRelatedProducts(productId: string, limit = 4): Product[] {
  const current = getProductById(productId);
  if (!current) {
    return productsData.slice(0, limit);
  }

  const sameCategory = productsData.filter(
    (product) =>
      product.id !== productId && product.categoryId === current.categoryId,
  );
  const others = productsData.filter(
    (product) =>
      product.id !== productId && product.categoryId !== current.categoryId,
  );

  return [...sameCategory, ...others].slice(0, limit);
}

export function getAllCategories(): Category[] {
  return categoriesData;
}

export function getCategoryBySlug(slug: string): Category | undefined {
  return categoriesData.find((category) => category.slug === slug);
}

