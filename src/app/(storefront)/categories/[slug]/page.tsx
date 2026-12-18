import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllCategoryRailSlugs,
  getCategoryRailBySlug,
} from "@/data/categories/category-rail.data";
import { getAllProducts } from "@/data/products/product.repository";
import { CategoryRailExperience } from "@/features/category-rail/ui/CategoryRailExperience";
import { Container, LoadingState, Section } from "@/shared/ui";

export interface CategoryRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllCategoryRailSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: CategoryRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const collection = getCategoryRailBySlug(slug);

  if (!collection) {
    return { title: "Category Not Found" };
  }

  return {
    title: `${collection.title} — Category Rail`,
    description: collection.description,
  };
}

async function CategoryRouteContent({ params }: CategoryRouteProps) {
  const { slug } = await params;
  const collection = getCategoryRailBySlug(slug);

  if (!collection) {
    notFound();
  }

  const products = getAllProducts();

  return (
    <main className="flex-1">
      <CategoryRailExperience
        collection={collection}
        products={products}
      />
    </main>
  );
}

export default function CategoryPageRoute(props: CategoryRouteProps) {
  return (
    <Suspense
      fallback={
        <Section>
          <Container>
            <LoadingState />
          </Container>
        </Section>
      }
    >
      <CategoryRouteContent {...props} />
    </Suspense>
  );
}

