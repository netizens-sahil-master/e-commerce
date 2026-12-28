import { homepageData } from "@/data/homepage/homepage.data";
import { looksData } from "@/data/looks/looks.data";
import {
  getAllCategories,
  getFeaturedProducts,
} from "@/data/products/product.repository";
import { PageTransition } from "@/shared/animations";
import { RenderHomeSections } from "./RenderHomeSections";

/**
 * Server Component composing the configurable storefront homepage.
 */
export function HomePage() {
  const categories = getAllCategories();
  const featuredProducts = getFeaturedProducts();

  return (
    <main className="flex-1">
      <PageTransition>
        <RenderHomeSections
          sections={homepageData}
          categories={categories}
          featuredProducts={featuredProducts}
          looks={looksData}
        />
      </PageTransition>
    </main>
  );
}

