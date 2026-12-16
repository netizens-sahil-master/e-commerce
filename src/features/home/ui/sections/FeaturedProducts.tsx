import type { Category } from "@/entities/category/model/category.types";
import { CategoryCard } from "@/entities/category/ui/CategoryCard";
import type { Product } from "@/entities/product/model/product.types";
import { ProductCard } from "@/entities/product/ui/ProductCard";
import type { FeaturedProductsConfig } from "@/features/home/model/homepage.types";
import { Reveal, Stagger, StaggerItem, TextReveal } from "@/shared/animations";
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
          <Reveal>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
              {config.eyebrow}
            </p>
          </Reveal>
          <TextReveal className="mt-2">
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              {config.title}
            </h2>
          </TextReveal>
          <Reveal delay={0.08}>
            <p className="mt-2 max-w-xl text-sm text-fg-muted">
              {config.subtitle}
            </p>
          </Reveal>
        </div>

        <Stagger className="mt-8">
          <Grid cols={3}>
            {categories.map((category) => (
              <StaggerItem key={category.id}>
                <CategoryCard category={category} />
              </StaggerItem>
            ))}
          </Grid>
        </Stagger>

        <Stagger className="mt-10">
          <Grid cols={4}>
            {products.map((product) => (
              <StaggerItem key={product.id}>
                <ProductCard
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
              </StaggerItem>
            ))}
          </Grid>
        </Stagger>
      </Container>
    </Section>
  );
}

