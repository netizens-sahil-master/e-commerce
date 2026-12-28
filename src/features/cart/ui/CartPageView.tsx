"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowRight, ShoppingBag } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  getCartSubtotalMinor,
  resolveCartLines,
} from "@/features/cart/model/cart.selectors";
import { useCartStore } from "@/features/cart/model/cart.store";
import { useCartTransitionStore } from "@/features/cart/model/cart-transition.store";
import { animationConfig } from "@/shared/animations/animation.config";
import { siteConfig } from "@/shared/config/site.config";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import { formatMoney } from "@/shared/lib/formatters";
import { ROUTES } from "@/shared/config/routes";
import { cn } from "@/shared/lib/utils";
import {
  AppLink,
  Button,
  Container,
  LoadingState,
  Section,
} from "@/shared/ui";
import { CartLineRow } from "./CartLineRow";
import { EditorialBagIllustration } from "./EditorialBagIllustration";

type UnpackBeat = "closed" | "open" | "emerge" | "closing" | "settle";

const BROWSE_COLLECTION_HREF = siteConfig.navLinks[0]?.href ?? "/";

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
  const removeItem = useCartStore((state) => state.removeItem);
  const clearCart = useCartStore((state) => state.clearCart);

  const phase = useCartTransitionStore((state) => state.phase);
  const journeyId = useCartTransitionStore((state) => state.journeyId);
  const clearJourney = useCartTransitionStore((state) => state.clearJourney);

  const [beatState, setBeatState] = useState<{
    journeyId: number;
    beat: UnpackBeat;
  }>({ journeyId: 0, beat: "closed" });

  const lines = useMemo(
    () => (hasHydrated ? resolveCartLines(items) : []),
    [hasHydrated, items],
  );
  const itemCount = useMemo(
    () => lines.reduce((sum, line) => sum + line.quantity, 0),
    [lines],
  );
  const subtotalMinor = useMemo(() => getCartSubtotalMinor(lines), [lines]);
  const currency = lines[0]?.unitPrice.currency;

  // Unhurried, deliberate 5-beat centered briefcase timeline (configured in animationConfig.bagJourney).
  useEffect(() => {
    if (phase !== "unpacking") return;
    const currentJourney = journeyId;
    const {
      unpackOpenMs,
      unpackEmergeMs,
      unpackCloseMs,
      unpackSettleMs,
      unpackFinishMs,
    } = animationConfig.bagJourney;

    const isCurrentUnpack = () => {
      const store = useCartTransitionStore.getState();
      return store.journeyId === currentJourney && store.phase === "unpacking";
    };

    const openTimer = window.setTimeout(() => {
      if (!isCurrentUnpack()) return;
      setBeatState({ journeyId: currentJourney, beat: "open" });
    }, unpackOpenMs);

    const emergeTimer = window.setTimeout(() => {
      if (!isCurrentUnpack()) return;
      setBeatState({ journeyId: currentJourney, beat: "emerge" });
    }, unpackEmergeMs);

    const closeTimer = window.setTimeout(() => {
      if (!isCurrentUnpack()) return;
      setBeatState({ journeyId: currentJourney, beat: "closing" });
    }, unpackCloseMs);

    const settleStartTimer = window.setTimeout(() => {
      if (!isCurrentUnpack()) return;
      setBeatState({ journeyId: currentJourney, beat: "settle" });
    }, unpackSettleMs);

    const finishTimer = window.setTimeout(() => {
      if (!isCurrentUnpack()) return;
      clearJourney();
    }, unpackFinishMs);

    return () => {
      window.clearTimeout(openTimer);
      window.clearTimeout(emergeTimer);
      window.clearTimeout(closeTimer);
      window.clearTimeout(settleStartTimer);
      window.clearTimeout(finishTimer);
    };
  }, [phase, journeyId, clearJourney]);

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
          <div className="pointer-events-none fixed inset-0 z-[55] flex items-center justify-center overflow-hidden">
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
            {hasHydrated && itemCount > 0 && (
              <p className="mt-1.5 text-sm text-fg-muted">
                {`${itemCount} ${itemCount === 1 ? "item" : "items"} ready for checkout.`}
              </p>
            )}
          </div>

          {/* Cart Items & Summary */}
          <div className="mt-10 sm:mt-14">
            {!hasHydrated ? (
              <div className="mx-auto max-w-2xl py-10">
                <LoadingState label="Preparing your bag..." />
              </div>
            ) : lines.length === 0 ? (
              <motion.div
                initial={
                  shouldAnimateItemsFromCenter
                    ? { opacity: 0, scale: 0.95 }
                    : false
                }
                animate={{ opacity: 1, scale: 1 }}
                transition={animationConfig.spring.bagUnpack}
                className="mx-auto flex max-w-md flex-col items-center py-6 text-center sm:py-10"
              >
                <span
                  aria-hidden="true"
                  className="mb-8 h-px w-10 bg-border-strong"
                />
                <h2 className="font-serif text-2xl font-medium tracking-tight text-fg sm:text-3xl">
                  Your bag is empty
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-fg-muted">
                  Explore the collection and add pieces you love to see them
                  here.
                </p>
                <AppLink
                  href={BROWSE_COLLECTION_HREF}
                  className="mt-8"
                >
                  <Button variant="primary" size="md">
                    Browse Collection
                  </Button>
                </AppLink>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start lg:gap-12">
                {/* Left Column: Products arriving from the center briefcase */}
                <div className="space-y-4 lg:col-span-7 xl:col-span-8">
                  <div className="flex items-center justify-between border-b border-border pb-3">
                    <span className="font-mono text-xs tracking-widest text-fg-muted uppercase">
                      Items ({lines.length})
                    </span>
                    <button
                      type="button"
                      onClick={clearCart}
                      className="text-xs text-fg-muted underline-offset-4 transition-colors hover:text-danger hover:underline"
                    >
                      Clear bag
                    </button>
                  </div>

                  {lines.map((line, index) => (
                    <motion.div
                      key={`${line.product.id}-${line.variant.id}`}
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
                      <CartLineRow
                        line={line}
                        onRemove={() =>
                          removeItem(line.product.id, line.variant.id)
                        }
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
                      <dt>Items</dt>
                      <dd className="font-mono tabular-nums">{lines.length}</dd>
                    </div>
                    <div className="flex items-center justify-between text-fg-muted">
                      <dt>Total quantity</dt>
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
                    <AppLink href={ROUTES.checkout} className="block w-full">
                      <Button variant="primary" size="lg" fullWidth>
                        <span>Proceed to Checkout</span>
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Button>
                    </AppLink>
                    <AppLink
                      href={BROWSE_COLLECTION_HREF}
                      className="block w-full"
                    >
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
