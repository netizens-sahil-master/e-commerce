"use client";

import { useState } from "react";
import { Check, Minus, Plus, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import {
  findMatchingVariant,
  getDefaultSelection,
  getProductMediaForVariant,
  resolveVariantPrice,
  type VariantSelection,
} from "@/entities/product/model/product.selectors";
import type { Product, ProductVariant } from "@/entities/product/model/product.types";
import { getDiscountPercentage } from "@/entities/product/model/product.utils";
import { ProductBadge } from "@/entities/product/ui/ProductBadge";
import { ProductPrice } from "@/entities/product/ui/ProductPrice";
import { VariantSelector } from "@/entities/product/ui/VariantSelector";
import { useCartStore } from "@/features/cart/model/cart.store";
import { animationConfig, MagneticInteraction } from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { AppImage, Button, IconButton } from "@/shared/ui";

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
 * Interactive purchase panel handling variant resolution, animated price roll,
 * quantity stepper, flying pack-to-bag micro-drop, and morphing Add to Bag feedback.
 */
export function ProductPurchasePanel({
  product,
  selection: controlledSelection,
  onSelectOption: controlledOnSelect,
  onAddToBag,
}: ProductPurchasePanelProps) {
  const prefersReducedMotion = useReducedMotion();
  const [internalSelection, setInternalSelection] = useState<VariantSelection>(
    () => getDefaultSelection(product),
  );
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const [bagDropKey, setBagDropKey] = useState(0);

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
  const variantMedia = getProductMediaForVariant(product, matchedVariant);
  const dropImageSrc =
    variantMedia?.type === "video"
      ? variantMedia.poster
      : variantMedia?.src;

  const handleAdd = () => {
    if (!matchedVariant || !matchedVariant.available) {
      return;
    }
    setBagDropKey((prev) => prev + 1);
    if (onAddToBag) {
      onAddToBag({ product, variant: matchedVariant, quantity });
    } else {
      const { addItem, openDrawer } = useCartStore.getState();
      addItem(product.id, matchedVariant.id, quantity);
      openDrawer();
    }
    setJustAdded(true);
  };

  const isPackDrop = product.motionPreset === "pack-drop";

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="mb-3 flex flex-wrap gap-2">
          {product.isNew && <ProductBadge label="New" variant="accent" />}
          <AnimatePresence initial={false}>
            {discount !== null && (
              <motion.span
                key={`save-${discount}`}
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: animationConfig.duration.fast }}
              >
                <ProductBadge label={`Save ${discount}%`} variant="neutral" />
              </motion.span>
            )}
            {!isAvailable && (
              <motion.span
                key="unavailable-badge"
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: animationConfig.duration.fast }}
              >
                <ProductBadge label="Unavailable" variant="danger" />
              </motion.span>
            )}
          </AnimatePresence>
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

      <div className="relative flex flex-wrap items-center gap-4 pt-1">
        <div className="inline-flex items-center rounded-pill border border-border-strong bg-surface-elevated px-1">
          <IconButton
            aria-label="Decrease quantity"
            disabled={quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
          >
            <Minus className="h-4 w-4" />
          </IconButton>
          <div className="relative min-w-8 overflow-hidden text-center">
            <motion.span
              key={quantity}
              aria-live="polite"
              initial={{ opacity: 0.2, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: animationConfig.duration.fast }}
              className="inline-block text-sm font-medium tabular-nums"
            >
              {quantity}
            </motion.span>
          </div>
          <IconButton
            aria-label="Increase quantity"
            disabled={quantity >= 10}
            onClick={() => setQuantity((q) => Math.min(10, q + 1))}
          >
            <Plus className="h-4 w-4" />
          </IconButton>
        </div>

        <div className="relative min-w-45 flex-1">
          <MagneticInteraction className="w-full">
            <Button
              variant="primary"
              size="lg"
              fullWidth
              disabled={!isAvailable}
              onClick={handleAdd}
              className="active:scale-[0.985]"
            >
              {!isAvailable ? (
                "Unavailable"
              ) : justAdded ? (
                <motion.span
                  key="added"
                  initial={{ opacity: 0.2, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: animationConfig.duration.fast }}
                  className="inline-flex items-center gap-2"
                >
                  <Check className="h-4 w-4" />
                  Added to Bag
                </motion.span>
              ) : (
                <motion.span
                  key="add"
                  initial={{ opacity: 0.2, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: animationConfig.duration.fast }}
                  className="inline-flex items-center gap-2"
                >
                  {isPackDrop && <ShoppingBag className="h-4 w-4" aria-hidden="true" />}
                  Add to Bag
                </motion.span>
              )}
            </Button>
          </MagneticInteraction>

          {/* Flying pack/thumbnail-to-bag drop arc on Add to Bag */}
          <AnimatePresence>
            {bagDropKey > 0 && dropImageSrc && !prefersReducedMotion && (
              <motion.div
                key={bagDropKey}
                aria-hidden="true"
                initial={{ opacity: 0.95, y: 0, x: 0, scale: 1 }}
                animate={{
                  opacity: [0.95, 1, 0],
                  y: isPackDrop ? [-8, -68, -104] : [-6, -50, -80],
                  x: isPackDrop ? [0, 32, 76] : [0, 22, 52],
                  scale: isPackDrop ? [1, 1.04, 0.4] : [0.92, 0.95, 0.42],
                }}
                transition={{
                  duration: 0.65,
                  ease: animationConfig.ease.editorial,
                }}
                className="pointer-events-none absolute -top-2 right-6 z-30 h-12 w-10 overflow-hidden rounded-sm border border-border-strong bg-surface shadow-lg"
              >
                <AppImage
                  src={dropImageSrc}
                  alt=""
                  fill
                  sizes="48px"
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {matchedVariant && (
        <motion.p
          key={`${matchedVariant.sku}-${matchedVariant.available}`}
          initial={{ opacity: 0.2 }}
          animate={{ opacity: 1 }}
          transition={{ duration: animationConfig.duration.fast }}
          className="font-mono text-xs text-fg-muted"
        >
          SKU: {matchedVariant.sku} ·{" "}
          {matchedVariant.available ? "In stock" : "Out of stock"}
        </motion.p>
      )}
    </div>
  );
}
