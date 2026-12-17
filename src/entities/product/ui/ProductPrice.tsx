"use client";

import { motion } from "motion/react";
import { animationConfig } from "@/shared/animations";
import type { Money } from "@/shared/types/common.types";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";

export interface ProductPriceProps {
  price: Money;
  compareAtPrice?: Money;
  className?: string;
}

/**
 * Formats integer minor-unit price with optional strike-through compareAtPrice
 * and smooth vertical entrance when variant price updates.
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
      <motion.span
        key={`${price.amountMinor}-${price.currency}`}
        initial={{ opacity: 0.2, y: 5 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: animationConfig.duration.fast,
          ease: animationConfig.ease.editorial,
        }}
        className="inline-block text-sm font-medium text-fg tabular-nums"
      >
        {formatMoney(price.amountMinor, { currency: price.currency })}
      </motion.span>
      {hasDiscount && (
        <span className="text-xs text-fg-muted line-through tabular-nums">
          {formatMoney(compareAtPrice.amountMinor, {
            currency: compareAtPrice.currency,
          })}
        </span>
      )}
    </div>
  );
}
