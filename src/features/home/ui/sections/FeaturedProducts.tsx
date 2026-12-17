import type { Category } from "@/entities/category/model/category.types";
import { CategoryCard } from "@/entities/category/ui/CategoryCard";
import type { Product } from "@/entities/product/model/product.types";
import type { FeaturedProductsConfig } from "@/features/home/model/homepage.types";
import { FeaturedIndexShowcase } from "@/features/home/ui/sections/FeaturedIndexShowcase";
import {
  HairlineRule,
  Reveal,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/shared/animations";
import { AppLink, Container, Grid, Section } from "@/shared/ui";

export interface FeaturedProductsProps {
  config: FeaturedProductsConfig;
  categories: Category[];
  products: Product[];
}

/**
 * Editorial category showcase + interactive Curated Index & Signature Stage.
 */
export function FeaturedProducts({
  config,
  categories,
  products,
}: FeaturedProductsProps) {
  return (
    <Section id={config.id} className="scroll-mt-20">
      <Container>
        <HairlineRule className="mb-8" />
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <Reveal>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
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
          <Reveal delay={0.12}>
            <AppLink
              href="/#lookbook"
              className="font-mono text-xs uppercase tracking-widest text-fg-muted underline-offset-4 hover:text-fg hover:underline"
            >
              Inspect Orbital Lookbook →
            </AppLink>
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

        <FeaturedIndexShowcase products={products} />
      </Container>
    </Section>
  );
}
