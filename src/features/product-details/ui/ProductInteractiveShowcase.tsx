"use client";

import { useState } from "react";
import {
  findMatchingVariant,
  getDefaultSelection,
  getProductMediaForVariant,
  type VariantSelection,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { ProductGallery } from "@/entities/product/ui/ProductGallery";
import { ProductPurchasePanel } from "./ProductPurchasePanel";

export interface ProductInteractiveShowcaseProps {
  product: Product;
}

/**
 * Client boundary syncing variant selection with gallery media.
 */
export function ProductInteractiveShowcase({
  product,
}: ProductInteractiveShowcaseProps) {
  const [selection, setSelection] = useState<VariantSelection>(() =>
    getDefaultSelection(product),
  );
  const initialVariant = findMatchingVariant(product, selection);
  const [activeMediaId, setActiveMediaId] = useState<string>(
    () =>
      getProductMediaForVariant(product, initialVariant)?.id ??
      product.media[0]?.id ??
      "",
  );

  const handleSelectOption = (groupId: string, valueId: string) => {
    const nextSelection: VariantSelection = {
      ...selection,
      [groupId]: valueId,
    };
    setSelection(nextSelection);

    const nextVariant = findMatchingVariant(product, nextSelection);
    if (nextVariant?.mediaId) {
      setActiveMediaId(nextVariant.mediaId);
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
      <div className="min-w-0 lg:col-span-7">
        <ProductGallery
          media={product.media}
          activeMediaId={activeMediaId}
          onSelectMedia={setActiveMediaId}
          motionPreset={product.motionPreset}
        />
      </div>

      <div className="min-w-0 lg:col-span-5">
        <div className="lg:sticky lg:top-24">
          <ProductPurchasePanel
            product={product}
            selection={selection}
            onSelectOption={handleSelectOption}
          />
        </div>
      </div>
    </div>
  );
}

