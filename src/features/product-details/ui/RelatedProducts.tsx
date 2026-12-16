import type { Product } from "@/entities/product/model/product.types";
import { ProductCard } from "@/entities/product/ui/ProductCard";
import { AppLink, Grid } from "@/shared/ui";

export interface RelatedProductsProps {
  products: Product[];
}

/**
 * Related products shelf linking to sibling catalog items.
 */
export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) {
    return null;
  }

  return (
    <section className="mt-16 border-t border-border pt-12">
      <div className="mb-8 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
            Continue Exploring
          </p>
          <h2 className="mt-2 font-serif text-2xl font-medium tracking-tight sm:text-3xl">
            Related pieces
          </h2>
        </div>
        <AppLink
          href="/#categories"
          className="text-xs font-medium uppercase tracking-wider text-fg-muted hover:text-fg"
        >
          View all
        </AppLink>
      </div>

      <Grid cols={4}>
        {products.map((product) => (
          <ProductCard
            key={product.id}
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
        ))}
      </Grid>
    </section>
  );
}

