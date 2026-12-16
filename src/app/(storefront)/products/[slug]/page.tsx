import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  getAllProducts,
  getProductBySlug,
  getRelatedProducts,
} from "@/data/products/product.repository";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import { ProductDetailsPage } from "@/features/product-details/ui/ProductDetailsPage";

export interface ProductRouteProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllProducts().map((product) => ({
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: ProductRouteProps): Promise<Metadata> {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    return { title: "Product Not Found" };
  }

  const primaryImage = getPrimaryImage(product);

  return {
    title: product.name,
    description: product.shortDescription ?? product.description,
    openGraph: primaryImage
      ? {
          images: [
            {
              url: primaryImage.src,
              alt: primaryImage.alt,
            },
          ],
        }
      : undefined,
  };
}

export default async function ProductRoute({ params }: ProductRouteProps) {
  const { slug } = await params;
  const product = getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  const relatedProducts = getRelatedProducts(product.id, 4);

  return (
    <ProductDetailsPage product={product} relatedProducts={relatedProducts} />
  );
}

