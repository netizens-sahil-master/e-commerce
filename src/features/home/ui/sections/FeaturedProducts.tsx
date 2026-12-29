import type { Category } from "@/entities/category/model/category.types";
import type { Product } from "@/entities/product/model/product.types";
import type { FeaturedProductsConfig } from "@/features/home/model/homepage.types";
import { FeaturedIndexShowcase } from "@/features/home/ui/sections/FeaturedIndexShowcase";
import { Section } from "@/shared/ui";

export interface FeaturedProductsProps {
  config: FeaturedProductsConfig;
  categories: Category[];
  products: Product[];
}

/**
 * Interactive Curated Index & Signature Stage section.
 */
export function FeaturedProducts({
  config,
  products,
}: FeaturedProductsProps) {
  return (
    <Section id={config.id} className="scroll-mt-20 pt-8 sm:pt-10 lg:pt-12">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <FeaturedIndexShowcase products={products} />
      </div>
    </Section>
  );
}
