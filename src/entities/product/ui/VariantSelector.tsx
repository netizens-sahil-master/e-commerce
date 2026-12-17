"use client";

import { motion } from "motion/react";
import {
  isOptionValueAvailable,
  type VariantSelection,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { animationConfig } from "@/shared/animations";
import { cn } from "@/shared/lib/utils";
import { Select } from "@/shared/ui";

export interface VariantSelectorProps {
  product: Product;
  selection: VariantSelection;
  onSelectOption: (groupId: string, valueId: string) => void;
  layoutScope?: string;
  inverse?: boolean;
}

/**
 * Category-agnostic option selector rendering animated layoutId pills,
 * spring swatch rings, or select dropdowns.
 */
export function VariantSelector({
  product,
  selection,
  onSelectOption,
  layoutScope = "pdp",
  inverse = false,
}: VariantSelectorProps) {
  if (product.optionGroups.length === 0) {
    return null;
  }

  return (
    <div className="space-y-5">
      {product.optionGroups.map((group) => {
        const displayType = group.displayType ?? "pills";
        const selectedValueId = selection[group.id] ?? "";
        const selectedValue = group.values.find(
          (value) => value.id === selectedValueId,
        );

        return (
          <div key={group.id}>
            <div className="mb-2.5 flex items-center justify-between gap-2">
              <span
                className={cn(
                  "text-xs font-medium uppercase tracking-widest",
                  inverse ? "text-accent-fg/70" : "text-fg-muted",
                )}
              >
                {group.name}
              </span>
              {selectedValue && (
                <span
                  className={cn(
                    "text-xs font-medium",
                    inverse ? "text-accent-fg" : "text-fg",
                  )}
                >
                  {selectedValue.label}
                </span>
              )}
            </div>

            {displayType === "select" ? (
              <Select
                aria-label={group.name}
                value={selectedValueId}
                onChange={(event) =>
                  onSelectOption(group.id, event.target.value)
                }
              >
                {group.values.map((value) => {
                  const available = isOptionValueAvailable(
                    product,
                    selection,
                    group.id,
                    value.id,
                  );
                  return (
                    <option
                      key={value.id}
                      value={value.id}
                      disabled={!available}
                    >
                      {value.label}
                      {!available ? " (Unavailable)" : ""}
                    </option>
                  );
                })}
              </Select>
            ) : (
              <div
                role="group"
                aria-label={group.name}
                className="flex flex-wrap gap-2"
              >
                {group.values.map((value) => {
                  const isSelected = selectedValueId === value.id;
                  const available = isOptionValueAvailable(
                    product,
                    selection,
                    group.id,
                    value.id,
                  );

                  if (displayType === "swatch") {
                    return (
                      <motion.button
                        key={value.id}
                        type="button"
                        disabled={!available}
                        aria-label={`${group.name}: ${value.label}${!available ? " (Unavailable)" : ""}`}
                        aria-pressed={isSelected}
                        whileTap={available ? { scale: 0.92 } : undefined}
                        onClick={() => onSelectOption(group.id, value.id)}
                        className={cn(
                          "relative flex h-9 w-9 items-center justify-center rounded-pill border transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35",
                          inverse
                            ? "border-accent-fg/30 hover:border-accent-fg"
                            : "border-border-strong hover:border-fg",
                        )}
                      >
                        {isSelected && (
                          <motion.span
                            layoutId={`${layoutScope}-swatch-${group.id}`}
                            transition={animationConfig.spring.pill}
                            aria-hidden="true"
                            className={cn(
                              "pointer-events-none absolute -inset-1 rounded-pill border-2",
                              inverse ? "border-accent-fg" : "border-accent",
                            )}
                          />
                        )}
                        <span
                          className="relative z-10 h-6 w-6 rounded-pill border border-black/15"
                          style={{ backgroundColor: value.swatch ?? "#ccc" }}
                        />
                      </motion.button>
                    );
                  }

                  return (
                    <motion.button
                      key={value.id}
                      type="button"
                      disabled={!available}
                      aria-pressed={isSelected}
                      whileTap={available ? { scale: 0.96 } : undefined}
                      onClick={() => onSelectOption(group.id, value.id)}
                      className={cn(
                        "relative rounded-pill border px-4 py-2 text-xs font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:line-through disabled:opacity-40",
                        isSelected
                          ? inverse
                            ? "border-transparent text-fg"
                            : "border-transparent text-accent-fg"
                          : inverse
                            ? "border-accent-fg/25 bg-transparent text-accent-fg hover:border-accent-fg/70"
                            : "border-border-strong bg-surface-elevated text-fg hover:border-fg",
                      )}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId={`${layoutScope}-pill-${group.id}`}
                          transition={animationConfig.spring.pill}
                          aria-hidden="true"
                          className={cn(
                            "absolute inset-0 rounded-pill",
                            inverse ? "bg-bg" : "bg-accent",
                          )}
                        />
                      )}
                      <span className="relative z-10">{value.label}</span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
