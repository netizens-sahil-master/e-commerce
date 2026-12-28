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

export interface WomensWearCategoryRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllWomensWearRailSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: WomensWearCategoryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getWomensWearRailBySlug(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: `${collection.title} — Women's Wear`,
    description: collection.description,
  };
}

async function WomensWearCategoryContent({
  params,
}: WomensWearCategoryRouteProps) {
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
        backFallbackHref={ROUTES.womensWear}
        backHoverLabel="Back to Women's Wear"
      />
    </main>
  );
}

export default function WomensWearCategoryPage(
  props: WomensWearCategoryRouteProps,
) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <WomensWearCategoryContent {...props} />
    </Suspense>
  );
}

