import type { Category } from "@/entities/category/model/category.types";
import { CategoryCard } from "@/entities/category/ui/CategoryCard";
import type { Product } from "@/entities/product/model/product.types";
import { ProductCard } from "@/entities/product/ui/ProductCard";
import type { FeaturedProductsConfig } from "@/features/home/model/homepage.types";
import { AppLink, Container, Grid, Section } from "@/shared/ui";

export interface FeaturedProductsProps {
  config: FeaturedProductsConfig;
  categories: Category[];
  products: Product[];
}

/**
 * Server-rendered featured products and category highlights.
 */
export function FeaturedProducts({
  config,
  categories,
  products,
}: FeaturedProductsProps) {
  return (
    <Section id={config.id} className="scroll-mt-20 bg-surface/40">
      <Container>
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
            {config.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            {config.title}
          </h2>
          <p className="mt-2 max-w-xl text-sm text-fg-muted">
            {config.subtitle}
          </p>
        </div>

        <Grid cols={3} className="mt-8">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </Grid>

        <Grid cols={4} className="mt-10">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              actionSlot={
                <AppLink
                  href={`/products/${product.slug}`}
                  className="text-xs font-medium uppercase tracking-wider text-fg underline-offset-4 hover:underline"
                >
                  Select
                </AppLink>
              }
            />
          ))}
        </Grid>
      </Container>
    </Section>
  );
}

