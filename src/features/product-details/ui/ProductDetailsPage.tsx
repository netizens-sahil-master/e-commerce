import type { Product } from "@/entities/product/model/product.types";
import { PageTransition } from "@/shared/animations";
import { AppLink, Container, Section } from "@/shared/ui";
import { ProductInformation } from "./ProductInformation";
import { ProductInteractiveShowcase } from "./ProductInteractiveShowcase";
import { RelatedProducts } from "./RelatedProducts";

export interface ProductDetailsPageProps {
  product: Product;
  relatedProducts: Product[];
}

/**
 * Server Component layout for /products/[slug].
 */
export function ProductDetailsPage({
  product,
  relatedProducts,
}: ProductDetailsPageProps) {
  return (
    <main className="flex-1">
      <PageTransition>
        <Section className="pt-8 sm:pt-10">
          <Container>
            <nav
              aria-label="Breadcrumb"
              className="mb-6 flex items-center gap-2 font-mono text-xs text-fg-muted"
            >
              <AppLink href="/" className="hover:text-fg">
                Home
              </AppLink>
              <span aria-hidden="true">/</span>
              <span className="truncate text-fg">{product.name}</span>
            </nav>

            <ProductInteractiveShowcase product={product} />
            <ProductInformation product={product} />
            <RelatedProducts products={relatedProducts} />
          </Container>
        </Section>
      </PageTransition>
    </main>
  );
}

