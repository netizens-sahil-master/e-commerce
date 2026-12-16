"use client";

import { useState } from "react";
import { Check, Minus, Plus } from "lucide-react";
import {
  findMatchingVariant,
  getDefaultSelection,
  resolveVariantPrice,
  type VariantSelection,
} from "@/entities/product/model/product.selectors";
import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import { getDiscountPercentage } from "@/entities/product/model/product.utils";
import { ProductBadge } from "@/entities/product/ui/ProductBadge";
import { ProductPrice } from "@/entities/product/ui/ProductPrice";
import { VariantSelector } from "@/entities/product/ui/VariantSelector";
import { useCartStore } from "@/features/cart/model/cart.store";
import { Button, IconButton } from "@/shared/ui";

export interface AddToBagPayload {
  product: Product;
  variant: ProductVariant;
  quantity: number;
}

export interface ProductPurchasePanelProps {
  product: Product;
  selection?: VariantSelection;
  onSelectOption?: (groupId: string, valueId: string) => void;
  onAddToBag?: (payload: AddToBagPayload) => void;
}

/**
 * Interactive purchase panel handling variant resolution, price updates, quantity, and Add to Bag.
 */
export function ProductPurchasePanel({
  product,
  selection: controlledSelection,
  onSelectOption: controlledOnSelect,
  onAddToBag,
}: ProductPurchasePanelProps) {
  const [internalSelection, setInternalSelection] = useState<VariantSelection>(
    () => getDefaultSelection(product),
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);

  const selection = controlledSelection ?? internalSelection;
  const handleSelectOption = (groupId: string, valueId: string) => {
    setJustAdded(false);
    if (controlledOnSelect) {
      controlledOnSelect(groupId, valueId);
    } else {
      setInternalSelection((prev) => ({ ...prev, [groupId]: valueId }));
    }
  };

  const matchedVariant = findMatchingVariant(product, selection);
  const isAvailable = Boolean(matchedVariant && matchedVariant.available);
  const { price, compareAtPrice } = resolveVariantPrice(product, matchedVariant);
  const discount = getDiscountPercentage(price, compareAtPrice);

  const handleAdd = () => {
    if (!matchedVariant || !matchedVariant.available) {
      return;
    }
    if (onAddToBag) {
      onAddToBag({ product, variant: matchedVariant, quantity });
    } else {
      const { addItem, openDrawer } = useCartStore.getState();
      addItem(product.id, matchedVariant.id, quantity);
      openDrawer();
    }
    setJustAdded(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          {product.isNew && <ProductBadge label="New" variant="accent" />}
          {discount !== null && (
            <ProductBadge label={`Save ${discount}%`} variant="neutral" />
          )}
          {!isAvailable && (
            <ProductBadge label="Unavailable" variant="danger" />
          )}
        </div>

        <h1 className="font-serif text-3xl font-medium tracking-tight text-fg sm:text-4xl">
          {product.name}
        </h1>

        {product.shortDescription && (
          <p className="mt-2 text-sm leading-relaxed text-fg-muted">
            {product.shortDescription}
          </p>
        )}

        <ProductPrice
          price={price}
          compareAtPrice={compareAtPrice}
          className="mt-4 text-lg [&_span:first-child]:text-xl"
        />
      </div>

      <VariantSelector
        product={product}
        selection={selection}
        onSelectOption={handleSelectOption}
      />

      <div className="flex flex-wrap items-center gap-4 pt-1">
        <div className="inline-flex items-center rounded-pill border border-border-strong bg-surface-elevated px-1">
          <IconButton
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="h-4 w-4" />
          </IconButton>
          <span
            aria-live="polite"
            className="min-w-8 text-center text-sm font-medium tabular-nums"
          >
            {quantity}
          </span>
          <IconButton
            aria-label="Increase quantity"
            disabled={quantity >= 10}
            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
          >
            <Plus className="h-4 w-4" />
          </IconButton>
        </div>

        <Button
          variant="primary"
          size="lg"
          disabled={!isAvailable}
          onClick={handleAdd}
          className="min-w-45 flex-1"
        >
          {!isAvailable ? (
            "Unavailable"
          ) : justAdded ? (
            <>
              <Check className="h-4 w-4" />
              Added to Bag
            </>
          ) : (
            "Add to Bag"
          )}
        </Button>
      </div>

      {matchedVariant && (
        <p className="font-mono text-xs text-fg-muted">
          SKU: {matchedVariant.sku} ·{" "}
          {matchedVariant.available ? "In stock" : "Out of stock"}
        </p>
      )}
    </div>
  );
}

