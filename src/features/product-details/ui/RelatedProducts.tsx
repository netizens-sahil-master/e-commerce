import type { Product } from "@/entities/product/model/product.types";
import { ProductCard } from "@/entities/product/ui/ProductCard";
import {
  HairlineRule,
  Reveal,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/shared/animations";
import { AppLink, Grid } from "@/shared/ui";

export interface RelatedProductsProps {
  products: Product[];
}

/**
 * Related products shelf with staggered dimensional cards linking to sibling items.
 */
export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 pt-12">
      <HairlineRule className="mb-10" />
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <Reveal>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              Continue Exploring
            </p>
          </Reveal>
          <TextReveal className="mt-2">
            <h2 className="font-serif text-2xl font-medium tracking-tight sm:text-3xl">
              Related pieces
            </h2>
          </TextReveal>
        </div>
        <AppLink
          href="/#categories"
          className="font-mono text-xs uppercase tracking-wider text-fg-muted hover:text-fg"
        >
          View all
        </AppLink>
      </div>

      <Stagger>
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
                    View
                  </AppLink>
                }
              />
            </StaggerItem>
          ))}
        </Grid>
      </Stagger>
    </section>
  );
}
