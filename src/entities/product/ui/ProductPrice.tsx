import type { Money } from "@/shared/types/common.types";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

export interface ProductPriceProps {
  price: Money;
  compareAtPrice?: Money;
  className?: string;
}

/**
 * Formats integer minor-unit price with optional strike-through compareAtPrice.
 */
export function ProductPrice({
  price,
  compareAtPrice,
  className,
}: ProductPriceProps) {
  const hasDiscount =
    compareAtPrice !== undefined &&
    compareAtPrice.amountMinor > price.amountMinor;

  return (
    <div className={cn("flex flex-wrap items-baseline gap-2", className)}>
      <span className="text-sm font-medium text-fg">
        {formatMoney(price.amountMinor, { currency: price.currency })}
      </span>
      {hasDiscount && (
        <span className="text-xs text-fg-muted line-through">
          {formatMoney(compareAtPrice.amountMinor, {
            currency: compareAtPrice.currency,
          })}
        </span>
      )}
    </div>
  );
}

