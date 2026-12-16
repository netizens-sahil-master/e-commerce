"use client";

import { getCartItemCount } from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import { CartDrawer } from "@/features/cart/ui/CartDrawer";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { Header } from "./Header";

/**
 * Client shell connecting Header cart badge and CartDrawer safely after hydration.
 */
export function StorefrontHeaderShell() {
  const hasHydrated = useHasHydrated();
  const items = useCartStore((state) => state.items);
  const openDrawer = useCartStore((state) => state.openDrawer);

  const cartCount = hasHydrated ? getCartItemCount(items) : 0;

  return (
    <>
      <Header cartCount={cartCount} onOpenCart={openDrawer} />
      <CartDrawer />
    </>
  );
}

