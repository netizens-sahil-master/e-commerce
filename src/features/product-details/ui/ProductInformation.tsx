import type { Product } from "@/entities/product/model/product.types";

export interface ProductInformationProps {
  product: Product;
}

/**
 * Editorial product description and category-agnostic attribute specifications.
 */
export function ProductInformation({ product }: ProductInformationProps) {
  return (
    <div className="mt-14 grid gap-10 border-t border-border pt-12 lg:grid-cols-12">
      <div className="lg:col-span-6">
        <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
          Overview
        </h2>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg sm:text-base">
          {product.description}
        </p>
      </div>

      {product.attributes.length > 0 && (
        <div className="lg:col-span-6">
          <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
            Specifications
          </h2>
          <dl className="mt-3 divide-y divide-border border-y border-border">
            {product.attributes.map((attr) => (
              <div
                key={`${attr.group ?? "general"}-${attr.label}`}
                className="flex items-baseline justify-between gap-4 py-3 text-sm"
              >
                <dt className="text-fg-muted">{attr.label}</dt>
                <dd className="text-right font-medium text-fg">{attr.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </div>
  );
}

