import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllMensWearRailSlugs,
  getMensWearRailBySlug,
} from "@/data/categories/category-rail.data";
import { getAllProducts } from "@/data/products/product.repository";
import { CategoryRailExperience } from "@/features/category-rail/ui/CategoryRailExperience";
import { CategoryPageSkeleton } from "@/features/category-rail/ui/CategoryRailSkeleton";
import { ROUTES } from "@/shared/config/routes";

export interface MensWearClothingCategoryRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllMensWearRailSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: MensWearClothingCategoryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getMensWearRailBySlug(slug);

  if (!collection) {
    return { title: "Collection Not Found" };
  }

  return {
    title: `${collection.title} — Men's Clothing`,
    description: collection.description,
  };
}

async function MensWearClothingCategoryContent({
  params,
}: MensWearClothingCategoryRouteProps) {
  const { slug } = await params;
  const collection = getMensWearRailBySlug(slug);

  if (!collection) {
    notFound();
  }

  const products = getAllProducts();

  return (
    <main className="flex-1">
      <CategoryRailExperience
        collection={collection}
        products={products}
        backFallbackHref={ROUTES.mensWearClothing}
        backHoverLabel="Back to Men's Clothing"
      />
    </main>
  );
}

export default function MensWearClothingCategoryPage(
  props: MensWearClothingCategoryRouteProps,
) {
  return (
    <Suspense fallback={<CategoryPageSkeleton />}>
      <MensWearClothingCategoryContent {...props} />
    </Suspense>
  );
}

