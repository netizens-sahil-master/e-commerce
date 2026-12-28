"use client";

import { useCallback, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { getCartItemCount } from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import { useCartTransitionStore } from "@/features/cart/model/cart-transition.store";
import { CartBagOverlay } from "@/features/cart/ui/CartBagOverlay";
import { ROUTES } from "@/shared/config/routes";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { Header } from "./Header";

/**
 * Client shell connecting Header cart badge and persistent bag journey overlay
 * safely after hydration.
 */
export function StorefrontHeaderShell() {
  const router = useRouter();
  const pathname = usePathname();
  const hasHydrated = useHasHydrated();
  const items = useCartStore((state) => state.items);
  const startJourney = useCartTransitionStore((state) => state.startJourney);
  const phase = useCartTransitionStore((state) => state.phase);

  // Prefetch /cart so first click is fast and compilation happens early.
  useEffect(() => {
    router.prefetch(ROUTES.cart);
  }, [router]);

  const cartCount = hasHydrated ? getCartItemCount(items) : 0;

  const handleOpenCart = useCallback(() => {
    if (phase !== "idle") return;

    if (pathname === ROUTES.cart) {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }

    const triggerEl = document.querySelector<HTMLElement>(
      '[data-bag-target="true"]',
    );
    const rect = triggerEl?.getBoundingClientRect();
    startJourney(
      rect
        ? {
            left: rect.left,
            top: rect.top,
            width: rect.width,
            height: rect.height,
          }
        : null,
      pathname,
    );
  }, [pathname, phase, startJourney]);

  return (
    <>
      <Header cartCount={cartCount} onOpenCart={handleOpenCart} />
      <CartBagOverlay />
    </>
  );
}

