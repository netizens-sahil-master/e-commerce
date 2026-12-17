"use client";

import { useMemo, useState } from "react";
import { motion } from "motion/react";
import type { Category } from "@/entities/category/model/category.types";
import { CategoryPill } from "@/entities/category/ui/CategoryPill";
import type { Product } from "@/entities/product/model/product.types";
import { ProductCard } from "@/entities/product/ui/ProductCard";
import type { CategoryShowcaseConfig } from "@/features/home/model/homepage.types";
import {
  animationConfig,
  HairlineRule,
  Reveal,
  TextReveal,
} from "@/shared/animations";
import { AppLink, Button, Container, EmptyState, Grid, Section } from "@/shared/ui";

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

  const filteredProducts = useMemo(() => {
    if (selectedCategoryId === "all") {
      return products;
    }
    return products.filter(
      (product) => product.categoryId === selectedCategoryId,
    );
  }, [products, selectedCategoryId]);

  return (
    <Section id={config.id} className="scroll-mt-20">
      <Container>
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
            <Grid cols={4}>
              {filteredProducts.map((product, index) => (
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
                      <AppLink
                        href={`/products/${product.slug}`}
                        className="text-xs font-medium uppercase tracking-wider text-fg underline-offset-4 hover:underline"
                      >
                        View
                      </AppLink>
                    }
                  />
                </motion.div>
              ))}
            </Grid>
          )}
        </div>
      </Container>
    </Section>
  );
}
