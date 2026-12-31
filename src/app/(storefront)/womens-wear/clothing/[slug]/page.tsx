import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllWomensWearRailSlugs,
  getWomensWearRailBySlug,
} from "@/data/categories/category-rail.data";
import { getAllProducts } from "@/data/products/product.repository";
import { CategoryRailExperience } from "@/features/category-rail/ui/CategoryRailExperience";
import { CategoryPageSkeleton } from "@/features/category-rail/ui/CategoryRailSkeleton";
import { ROUTES } from "@/shared/config/routes";

export interface WomensWearClothingCategoryRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllWomensWearRailSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WomensWearClothingCategoryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getWomensWearRailBySlug(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: `${collection.title} — Women's Clothing`,
    description: collection.description,
  };
}

async function WomensWearClothingCategoryContent({
  params,
}: WomensWearClothingCategoryRouteProps) {
  const { slug } = await params;
  const collection = getWomensWearRailBySlug(slug);

  if (!collection) {
    notFound();
  }

  const products = getAllProducts();

  return (
    <main className="flex-1">
      <CategoryRailExperience
        collection={collection}
        products={products}
        backFallbackHref={ROUTES.womensWearClothing}
        backHoverLabel="Back to Women's Clothing"
      />
    </main>
  );
}

export default function WomensWearClothingCategoryPage(
  props: WomensWearClothingCategoryRouteProps,
) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <WomensWearClothingCategoryContent {...props} />
    </Suspense>
  );
}

