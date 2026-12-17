"use client";

import { useMemo } from "react";
import {
  getCartSubtotalMinor,
  resolveCartLines,
} from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { formatMoney } from "@/shared/lib/formatters";
import { AppLink, Button, Drawer, EmptyState } from "@/shared/ui";
import { CartLineRow } from "./CartLineRow";

/**
 * Global slide-over shopping bag drawer with hydration-safe persistence.
 */
export function CartDrawer() {
  const hasHydrated = useHasHydrated();
  const isDrawerOpen = useCartStore((state) => state.isDrawerOpen);
  const closeDrawer = useCartStore((state) => state.closeDrawer);
  const items = useCartStore((state) => state.items);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const removeItem = useCartStore((state) => state.removeItem);

  const lines = useMemo(
    () => (hasHydrated ? resolveCartLines(items) : []),
    [hasHydrated, items],
  );
  const subtotalMinor = useMemo(() => getCartSubtotalMinor(lines), [lines]);
  const currency = lines[0]?.unitPrice.currency;

  return (
    <Drawer
      open={isDrawerOpen}
      onClose={closeDrawer}
      title="Shopping Bag"
      side="right"
    >
      {lines.length === 0 ? (
        <div className="p-5">
          <EmptyState
            title="Your bag is empty"
            description="Explore our collection and add pieces you love."
            action={
              <AppLink href="/#categories" onClick={closeDrawer}>
                <Button variant="primary" size="sm">
                  Browse Collection
                </Button>
              </AppLink>
            }
          />
        </div>
      ) : (
        <div className="flex h-full flex-col">
          <div className="flex-1 overflow-y-auto px-5">
            {lines.map((line) => (
              <CartLineRow
                key={`${line.product.id}-${line.variant.id}`}
                line={line}
                onNavigate={closeDrawer}
                onUpdateQuantity={(qty) =>
                  updateQuantity(line.product.id, line.variant.id, qty)
                }
                onRemove={() =>
                  removeItem(line.product.id, line.variant.id)
                }
              />
            ))}
          </div>

          <div className="border-t border-border bg-surface/50 p-5">
            <div className="flex items-baseline justify-between">
              <span className="text-xs font-medium uppercase tracking-widest text-fg-muted">
                Subtotal
              </span>
              <span className="font-serif text-xl font-medium text-fg">
                {formatMoney(subtotalMinor, { currency })}
              </span>
            </div>
            <p className="mt-1 text-xs text-fg-muted">
              Shipping calculated at demo checkout.
            </p>
            <div className="mt-4">
              <AppLink
                href="/checkout"
                onClick={closeDrawer}
                className="block w-full"
              >
                <Button variant="primary" size="lg" fullWidth>
                  Proceed to Checkout
                </Button>
              </AppLink>
            </div>
          </div>
        </div>
      )}
    </Drawer>
  );
}

