import type { Category } from "@/entities/category/model/category.types";
import type { Product } from "@/entities/product/model/product.types";
import type { HomeSectionConfig } from "@/features/home/model/homepage.types";
import { BrandStory } from "./sections/BrandStory";
import { CategoryShowcase } from "./sections/CategoryShowcase";
import { EditorialSection } from "./sections/EditorialSection";
import { FeaturedProducts } from "./sections/FeaturedProducts";
import { HeroSection } from "./sections/HeroSection";

export interface RenderHomeSectionsProps {
  sections: HomeSectionConfig[];
  categories: Category[];
  products: Product[];
  featuredProducts: Product[];
}

/**
 * Renders ordered homepage sections declared in homepage.data.ts.
 */
export function RenderHomeSections({
  sections,
  categories,
  products,
  featuredProducts,
}: RenderHomeSectionsProps) {
  return (
    <>
      {sections.map((section) => {
        switch (section.type) {
          case "hero":
            return <HeroSection key={section.id} config={section} />;
          case "category-showcase":
            return (
              <CategoryShowcase
                key={section.id}
                config={section}
                categories={categories}
                products={products}
              />
            );
          case "featured-products":
            return (
              <FeaturedProducts
                key={section.id}
                config={section}
                categories={categories}
                products={featuredProducts}
              />
            );
          case "editorial":
            return <EditorialSection key={section.id} config={section} />;
          case "brand-story":
            return <BrandStory key={section.id} config={section} />;
        }
      })}
    </>
  );
}

