import { partnersData } from "@/data/homepage/partners.data";
import type { EditorialLook } from "@/data/looks/looks.data";
import type { Category } from "@/entities/category/model/category.types";
import type { Product } from "@/entities/product/model/product.types";
import type { HomeSectionConfig } from "@/features/home/model/homepage.types";
import { FeaturedProducts } from "./sections/FeaturedProducts";
import { HeroSection } from "./sections/HeroSection";
import { PartnersSection } from "./sections/PartnersSection";
import { RunwayShowcase } from "./sections/RunwayShowcase";

export interface RenderHomeSectionsProps {
  sections: HomeSectionConfig[];
  categories: Category[];
  featuredProducts: Product[];
  looks: EditorialLook[];
}

/**
 * Renders ordered homepage sections declared in homepage.data.ts.
 */
export function RenderHomeSections({
  sections,
  categories,
  featuredProducts,
  looks,
}: RenderHomeSectionsProps) {
  return (
    <>
      {sections.map((section) => {
        switch (section.type) {
          case "hero":
            return <HeroSection key={section.id} config={section} />;
          case "featured-products":
            return (
              <FeaturedProducts
                key={section.id}
                config={section}
                categories={categories}
                products={featuredProducts}
              />
            );
          case "runway-showcase":
            return (
              <RunwayShowcase
                key={section.id}
                config={section}
                looks={looks}
              />
            );
          case "partners-showcase":
            return (
              <PartnersSection
                key={section.id}
                config={section}
                partners={partnersData}
              />
            );
        }
      })}
    </>
  );
}

