"use client";

import {
  isOptionValueAvailable,
  type VariantSelection,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { cn } from "@/shared/lib/utils";
import { Select } from "@/shared/ui";

export interface VariantSelectorProps {
  product: Product;
  selection: VariantSelection;
  onSelectOption: (groupId: string, valueId: string) => void;
}

/**
 * Category-agnostic option selector rendering pills, swatches, or select dropdowns.
 */
export function VariantSelector({
  product,
  selection,
  onSelectOption,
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
              <span className="text-xs font-medium uppercase tracking-widest text-fg-muted">
                {group.name}
              </span>
              {selectedValue && (
                <span className="text-xs font-medium text-fg">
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
                      <button
                        key={value.id}
                        type="button"
                        disabled={!available}
                        aria-label={`${group.name}: ${value.label}${!available ? " (Unavailable)" : ""}`}
                        aria-pressed={isSelected}
                        onClick={() => onSelectOption(group.id, value.id)}
                        className={cn(
                          "relative flex h-9 w-9 items-center justify-center rounded-pill border transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-35",
                          isSelected
                            ? "border-accent ring-2 ring-accent ring-offset-2 ring-offset-bg"
                            : "border-border-strong hover:border-fg",
                        )}
                      >
                        <span
                          className="h-6 w-6 rounded-pill border border-black/10"
                          style={{ backgroundColor: value.swatch ?? "#ccc" }}
                        />
                      </button>
                    );
                  }

                  return (
                    <button
                      key={value.id}
                      type="button"
                      disabled={!available}
                      aria-pressed={isSelected}
                      onClick={() => onSelectOption(group.id, value.id)}
                      className={cn(
                        "rounded-pill border px-4 py-2 text-xs font-medium tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:line-through disabled:opacity-40",
                        isSelected
                          ? "border-accent bg-accent text-accent-fg"
                          : "border-border-strong bg-surface-elevated text-fg hover:border-fg",
                      )}
                    >
                      {value.label}
                    </button>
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

