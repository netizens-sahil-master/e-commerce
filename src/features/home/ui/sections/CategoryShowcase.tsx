"use client";

import { useMemo, useState } from "react";
import { Check, Plus } from "lucide-react";
import { motion } from "motion/react";
import type { Category } from "@/entities/category/model/category.types";
import { CategoryPill } from "@/entities/category/ui/CategoryPill";
import {
  findMatchingVariant,
  getDefaultSelection,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { ProductCard } from "@/entities/product/ui/ProductCard";
import { useCartStore } from "@/features/cart/model/cart.store";
import type { CategoryShowcaseConfig } from "@/features/home/model/homepage.types";
import {
  animationConfig,
  HairlineRule,
  Reveal,
  TextReveal,
} from "@/shared/animations";
import { AppLink, Button, EmptyState, Grid, Section } from "@/shared/ui";

export interface CategoryShowcaseProps {
  config: CategoryShowcaseConfig;
  categories: Category[];
  products: Product[];
}

/**
 * Interactive category filter section using Motion layoutId pills and
 * staggered AnimatePresence card transitions.
 */
export function CategoryShowcase({
  config,
  categories,
  products,
}: CategoryShowcaseProps) {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [addedProductId, setAddedProductId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    if (selectedCategoryId === "all") {
      return products;
    }
    return products.filter(
      (product) => product.categoryId === selectedCategoryId,
    );
  }, [products, selectedCategoryId]);

  const handleQuickAdd = (product: Product) => {
    const defaultSel = getDefaultSelection(product);
    const variant = findMatchingVariant(product, defaultSel) ?? product.variants[0];
    if (!variant || !variant.available) return;
    useCartStore.getState().addItem(product.id, variant.id, 1);
    setAddedProductId(product.id);
    window.setTimeout(() => {
      setAddedProductId((curr) => (curr === product.id ? null : curr));
    }, 1600);
  };

  return (
    <Section id={config.id} className="scroll-mt-20">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <HairlineRule className="mb-8" />
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <Reveal>
                <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
                  {config.eyebrow}
                </p>
              </Reveal>
              <span className="font-mono text-[11px] text-fg-muted/80 tabular-nums">
                · {String(filteredProducts.length).padStart(2, "0")} pieces
              </span>
            </div>
            <TextReveal className="mt-2">
              <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                {config.title}
              </h2>
            </TextReveal>
            <Reveal delay={0.08}>
              <p className="mt-2 max-w-xl text-sm text-fg-muted">
                {config.subtitle}
              </p>
            </Reveal>
          </div>

          <div
            role="group"
            aria-label="Filter products by category"
            className="flex flex-wrap gap-1.5 rounded-pill border border-border bg-surface p-1"
          >
            <CategoryPill
              label="All"
              active={selectedCategoryId === "all"}
              onClick={() => setSelectedCategoryId("all")}
            />
            {categories.map((category) => (
              <CategoryPill
                key={category.id}
                label={category.name}
                active={selectedCategoryId === category.id}
                onClick={() => setSelectedCategoryId(category.id)}
              />
            ))}
          </div>
        </div>

        <div className="mt-8">
          {filteredProducts.length === 0 ? (
            <EmptyState
              title="No products in this category"
              description="Try selecting another category filter."
              action={
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedCategoryId("all")}
                >
                  Show all products
                </Button>
              }
            />
          ) : (
            <Grid cols={3}>
              {filteredProducts.map((product, index) => {
                const isJustAdded = addedProductId === product.id;
                return (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, y: 14, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{
                      duration: animationConfig.duration.base,
                      ease: animationConfig.ease.editorial,
                      delay: index * animationConfig.stagger.tight,
                    }}
                  >
                    <ProductCard
                      product={product}
                      actionSlot={
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(product)}
                            aria-label={`Quick add ${product.name} to bag`}
                            className="inline-flex items-center gap-1 rounded-pill border border-border-strong px-2.5 py-1 font-mono text-[10px] font-medium uppercase tracking-wider text-fg transition-colors hover:border-fg hover:bg-accent hover:text-accent-fg"
                          >
                            {isJustAdded ? (
                              <>
                                <Check className="h-3 w-3" aria-hidden="true" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="h-3 w-3" aria-hidden="true" />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                          <AppLink
                            href={`/products/${product.slug}`}
                            className="text-xs font-medium uppercase tracking-wider text-fg underline-offset-4 hover:underline"
                          >
                            View
                          </AppLink>
                        </div>
                      }
                    />
                  </motion.div>
                );
              })}
            </Grid>
          )}
        </div>
      </div>
    </Section>
  );
}
