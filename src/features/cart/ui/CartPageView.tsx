"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  getCartGroupsSubtotalMinor,
  getCartItemCount,
  resolveCartLines,
  resolveCartProductGroups,
} from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import { useCartTransitionStore } from "@/features/cart/model/cart-transition.store";
import { animationConfig } from "@/shared/animations/animation.config";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import {
  AppLink,
  Button,
  Container,
  EmptyState,
  LoadingState,
  Section,
} from "@/shared/ui";
import { CartProductGroupCard } from "./CartProductGroupCard";
import { EditorialBagIllustration } from "./EditorialBagIllustration";

type UnpackBeat = "closed" | "open" | "emerge" | "closing" | "settle";

/**
 * Dedicated /cart page:
 * - During active Bag journey: a fixed centered briefcase opens to show all products
 *   inside, launches them toward the left column, and shrinks/disappears cleanly
 *   with zero extra blank space above the page header.
 * - On direct /cart visit: renders the clean cart page immediately.
 */
export function CartPageView() {
  const hasHydrated = useHasHydrated();
  const prefersReducedMotion = useReducedMotion();

  const items = useCartStore((state) => state.items);
  const setVariantQuantity = useCartStore((state) => state.setVariantQuantity);
  const removeProduct = useCartStore((state) => state.removeProduct);
  const clearCart = useCartStore((state) => state.clearCart);

  const phase = useCartTransitionStore((state) => state.phase);
  const journeyId = useCartTransitionStore((state) => state.journeyId);
  const clearJourney = useCartTransitionStore((state) => state.clearJourney);

  const [beatState, setBeatState] = useState<{
    journeyId: number;
    beat: UnpackBeat;
  }>({ journeyId: 0, beat: "closed" });

  const lines = useMemo(
    () =>
      hasHydrated && phase === "unpacking" ? resolveCartLines(items) : [],
    [hasHydrated, phase, items],
  );
  const productGroups = useMemo(
    () => (hasHydrated ? resolveCartProductGroups(items) : []),
    [hasHydrated, items],
  );
  const itemCount = useMemo(
    () => (hasHydrated ? getCartItemCount(items) : 0),
    [hasHydrated, items],
  );
  const subtotalMinor = useMemo(
    () => getCartGroupsSubtotalMinor(productGroups),
    [productGroups],
  );
  const currency = productGroups[0]?.currency;

  // Unhurried, deliberate 5-beat centered briefcase timeline:
  // 0–350ms:     "closed"  -> Closed briefcase rests calmly in center on /cart.
  // 350–1650ms:  "open"    -> Briefcase opens smoothly & waits with products visible inside.
  // 1650–2500ms: "emerge"  -> Products slowly glide out of the open briefcase to the left.
  // 2500–3150ms: "closing" -> Briefcase closes slowly, shrinks, and fades away.
  // 2800–4100ms: "settle"  -> Products & summary glide smoothly into their final cart positions.
  useEffect(() => {
    if (phase !== "unpacking") return;
    const currentJourney = journeyId;

    const openTimer = window.setTimeout(() => {
      setBeatState({ journeyId: currentJourney, beat: "open" });
    }, 350);

    const emergeTimer = window.setTimeout(() => {
      setBeatState({ journeyId: currentJourney, beat: "emerge" });
    }, 1650);

    const closeTimer = window.setTimeout(() => {
      setBeatState({ journeyId: currentJourney, beat: "closing" });
    }, 2500);

    const settleStartTimer = window.setTimeout(() => {
      setBeatState({ journeyId: currentJourney, beat: "settle" });
    }, 2850);

    const finishTimer = window.setTimeout(() => {
      clearJourney();
    }, 4150);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(emergeTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(settleStartTimer);
      window.clearTimeout(finishTimer);
    };
  }, [phase, journeyId, clearJourney]);

  useEffect(() => {
    return () => {
      if (useCartTransitionStore.getState().phase === "unpacking") {
        clearJourney();
      }
    };
  }, [clearJourney]);

  const currentBeat: UnpackBeat =
    phase === "unpacking" && beatState.journeyId === journeyId
      ? beatState.beat
      : "closed";

  const showCenteredBriefcase =
    !prefersReducedMotion && phase === "unpacking";

  const isBriefcaseShrinking =
    currentBeat === "closing" || currentBeat === "settle";

  const briefcaseStage =
    currentBeat === "settle" ? "closing" : currentBeat;

  const isCartRevealed =
    prefersReducedMotion ||
    phase === "idle" ||
    (phase === "unpacking" && currentBeat === "settle");

  const shouldAnimateItemsFromCenter =
    !prefersReducedMotion &&
    phase === "unpacking" &&
    currentBeat === "settle";

  return (
    <Section className="pt-8 pb-20 sm:pt-12 sm:pb-28">
      {/* Centered Fixed Briefcase Stage (zero vertical layout space!) */}
      <AnimatePresence>
        {showCenteredBriefcase && (
          <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center overflow-hidden">
            <motion.div
              key="centered-briefcase-stage"
              initial={{ scale: 1, opacity: 1 }}
              animate={
                isBriefcaseShrinking
                  ? { scale: 0.25, y: -24, opacity: 0 }
                  : { scale: 1, y: 0, opacity: 1 }
              }
              exit={{ scale: 0.22, opacity: 0 }}
              transition={{
                duration: 0.95,
                ease: animationConfig.ease.editorial,
              }}
              className="w-[250px] origin-center sm:w-[310px] md:w-[340px]"
            >
              <EditorialBagIllustration
                stage={briefcaseStage}
                lines={lines}
                className="w-full"
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <Container>
        {/* Clean /cart Page Content (always top-aligned, zero empty gap) */}
        <motion.div
          initial={false}
          animate={{
            opacity: isCartRevealed ? 1 : 0,
            y: isCartRevealed ? 0 : 14,
          }}
          transition={{
            duration: 0.85,
            ease: animationConfig.ease.editorial,
          }}
          className={cn(!isCartRevealed && "pointer-events-none select-none")}
        >
          {/* Page Header */}
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-[11px] font-medium tracking-[0.22em] text-fg-muted uppercase">
              Your Carryall
            </p>
            <h1 className="mt-2 font-serif text-3xl font-medium tracking-tight text-fg sm:text-4xl">
              Shopping Bag
            </h1>
            {hasHydrated && (
              <p className="mt-1.5 text-sm text-fg-muted">
                {itemCount === 0
                  ? "Nothing packed yet."
                  : `${productGroups.length} ${productGroups.length === 1 ? "product" : "products"} · ${itemCount} ${itemCount === 1 ? "piece" : "pieces"} ready for checkout.`}
              </p>
            )}
          </div>

          {/* Cart Items & Summary */}
          <div className="mt-10 sm:mt-14">
            {!hasHydrated ? (
              <div className="mx-auto max-w-2xl py-10">
                <LoadingState label="Preparing your bag..." />
              </div>
            ) : productGroups.length === 0 ? (
              <motion.div
                initial={
                  shouldAnimateItemsFromCenter
                    ? { opacity: 0, scale: 0.95 }
                    : false
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={animationConfig.spring.bagUnpack}
                className="mx-auto max-w-xl rounded-lg border border-border bg-surface/40 p-8 sm:p-12"
              >
                <EmptyState
                  title="Your bag is empty"
                  description="Explore the collection and pack pieces you love."
                  action={
                    <AppLink href="/#categories">
                      <Button variant="primary" size="md">
                        Browse Collection
                      </Button>
                    </AppLink>
                  }
                />
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
                {/* Left Column: Products arriving from the center briefcase */}
                <div className="space-y-4 lg:col-span-7 xl:col-span-8">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="font-mono text-xs tracking-widest text-fg-muted uppercase">
                      Items ({productGroups.length})
                    </span>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-xs text-fg-muted underline-offset-4 transition-colors hover:text-danger hover:underline"
                    >
                      Clear bag
                    </button>
                  </div>

                  {productGroups.map((group, index) => (
                    <motion.div
                      key={group.product.id}
                      initial={
                        shouldAnimateItemsFromCenter
                          ? { opacity: 0, x: 160, y: -14, scale: 0.93 }
                          : false
                      }
                      animate={{ opacity: 1, x: 0, y: 0, scale: 1 }}
                      transition={{
                        ...animationConfig.spring.bagUnpack,
                        delay: shouldAnimateItemsFromCenter
                          ? index * animationConfig.bagJourney.unpackStagger
                          : 0,
                      }}
                    >
                      <CartProductGroupCard
                        group={group}
                        onSetVariantQuantity={(variantId, qty) =>
                          setVariantQuantity(group.product.id, variantId, qty)
                        }
                        onRemoveProduct={() => removeProduct(group.product.id)}
                      />
                    </motion.div>
                  ))}
                </div>

                {/* Right Column: Order Summary Card */}
                <motion.aside
                  initial={
                    shouldAnimateItemsFromCenter
                      ? { opacity: 0, y: 18 }
                      : false
                  }
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.95,
                    ease: animationConfig.ease.editorial,
                    delay: shouldAnimateItemsFromCenter ? 0.35 : 0,
                  }}
                  className="rounded-lg border border-border bg-surface/55 p-6 sm:p-7 lg:sticky lg:top-24 lg:col-span-5 xl:col-span-4"
                >
                  <div className="flex items-center gap-2 border-b border-border pb-4">
                    <ShoppingBag className="h-4 w-4 text-fg-muted" />
                    <h2 className="font-serif text-lg font-medium text-fg">
                      Order Summary
                    </h2>
                  </div>

                  <dl className="mt-5 space-y-3 text-sm">
                    <div className="flex items-center justify-between text-fg-muted">
                      <dt>Products</dt>
                      <dd className="font-mono tabular-nums">
                        {productGroups.length}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between text-fg-muted">
                      <dt>Pieces</dt>
                      <dd className="font-mono tabular-nums">{itemCount}</dd>
                    </div>
                    <div className="flex items-center justify-between text-fg-muted">
                      <dt>Shipping</dt>
                      <dd className="text-xs">Calculated at checkout</dd>
                    </div>
                    <div className="flex items-baseline justify-between border-t border-border pt-4">
                      <dt className="text-xs font-medium tracking-widest text-fg-muted uppercase">
                        Subtotal
                      </dt>
                      <dd className="font-serif text-2xl font-medium text-fg">
                        {formatMoney(subtotalMinor, { currency })}
                      </dd>
                    </div>
                  </dl>

                  <div className="mt-6 space-y-3">
                    <AppLink href="/checkout" className="block w-full">
                      <Button variant="primary" size="lg" fullWidth>
                        <span>Proceed to Checkout</span>
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </AppLink>
                    <AppLink href="/#categories" className="block w-full">
                      <Button variant="ghost" size="md" fullWidth>
                        Continue Shopping
                      </Button>
                    </AppLink>
                  </div>
                </motion.aside>
              </div>
            )}
          </div>
        </motion.div>
      </Container>
    </Section>
  );
}
