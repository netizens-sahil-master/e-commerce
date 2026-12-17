"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/entities/product/model/product.types";
import {
  animationConfig,
  HairlineRule,
  Reveal,
  TextReveal,
} from "@/shared/animations";
import { cn } from "@/shared/lib/utils";

export interface ProductInformationProps {
  product: Product;
}

/**
 * Editorial product overview, staggered specifications, and expandable
 * monospace care & provenance accordion drawers.
 */
export function ProductInformation({ product }: ProductInformationProps) {
  const [openAccordion, setOpenAccordion] = useState<string | null>("specs");

  const toggleAccordion = (id: string) => {
    setOpenAccordion((prev) => (prev === id ? null : id));
  };

  return (
    <div className="mt-14 border-t border-border pt-12">
      <div className="grid gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <Reveal>
            <h2 className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              Overview
            </h2>
          </Reveal>
          <TextReveal className="mt-3">
            <p className="max-w-xl font-serif text-xl leading-relaxed text-fg sm:text-2xl">
              {product.description}
            </p>
          </TextReveal>

          {product.tags.length > 0 && (
            <Reveal delay={0.12} className="mt-5 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-pill border border-border bg-surface px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-fg-muted"
                >
                  #{tag}
                </span>
              ))}
            </Reveal>
          )}
        </div>

        <div className="space-y-4 lg:col-span-6">
          {product.attributes.length > 0 && (
            <div className="rounded-lg border border-border bg-surface-elevated/80">
              <button
                type="button"
                aria-expanded={openAccordion === "specs"}
                onClick={() => toggleAccordion("specs")}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-fg">
                  Specifications & Craft
                </span>
                <ChevronDown
                  aria-hidden="true"
                  className={cn(
                    "h-4 w-4 text-fg-muted transition-transform duration-300",
                    openAccordion === "specs" && "rotate-180 text-fg",
                  )}
                />
              </button>

              <AnimatePresence initial={false}>
                {openAccordion === "specs" && (
                  <motion.div
                    initial={{ opacity: 0, y: -4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{
                      duration: animationConfig.duration.fast,
                      ease: animationConfig.ease.editorial,
                    }}
                    className="border-t border-border px-5 pb-4"
                  >
                    <dl className="divide-y divide-border/80">
                      {product.attributes.map((attr, idx) => (
                        <div key={`${attr.group ?? "general"}-${attr.label}`}>
                          <div className="flex items-baseline justify-between gap-4 py-3 text-sm">
                            <dt className="font-mono text-xs uppercase tracking-wider text-fg-muted">
                              {attr.group ? `${attr.group} · ${attr.label}` : attr.label}
                            </dt>
                            <dd className="text-right font-mono text-xs font-medium text-fg">
                              {attr.value}
                            </dd>
                          </div>
                          {idx === product.attributes.length - 1 && (
                            <HairlineRule className="opacity-40" />
                          )}
                        </div>
                      ))}
                    </dl>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          <div className="rounded-lg border border-border bg-surface-elevated/80">
            <button
              type="button"
              aria-expanded={openAccordion === "provenance"}
              onClick={() => toggleAccordion("provenance")}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              <span className="font-mono text-xs font-medium uppercase tracking-[0.2em] text-fg">
                Batch Provenance & Dispatch
              </span>
              <ChevronDown
                aria-hidden="true"
                className={cn(
                  "h-4 w-4 text-fg-muted transition-transform duration-300",
                  openAccordion === "provenance" && "rotate-180 text-fg",
                )}
              />
            </button>

            <AnimatePresence initial={false}>
              {openAccordion === "provenance" && (
                <motion.div
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{
                    duration: animationConfig.duration.fast,
                    ease: animationConfig.ease.editorial,
                  }}
                  className="border-t border-border px-5 py-4 font-mono text-xs leading-relaxed text-fg-muted"
                >
                  Small-batch curated release packaged in plastic-free studio
                  wraps. Dispatched within 48 hours with 14-day unworn/unopened
                  returns.
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
