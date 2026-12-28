"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { useCartTransitionStore } from "@/features/cart/model/cart-transition.store";
import { animationConfig } from "@/shared/animations/animation.config";
import { ROUTES } from "@/shared/config/routes";
import { EditorialBagIllustration } from "./EditorialBagIllustration";

/**
 * Persistent foreground overlay mounted in the storefront layout.
 * Carries the closed heritage briefcase into viewport center, waits calmly
 * while /cart compiles/loads, and hands off pixel-for-pixel at viewport center.
 */
export function CartBagOverlay() {
  const router = useRouter();
  const pathname = usePathname();
  const prefersReducedMotion = useReducedMotion();

  const phase = useCartTransitionStore((state) => state.phase);
  const journeyId = useCartTransitionStore((state) => state.journeyId);
  const fromPathname = useCartTransitionStore((state) => state.fromPathname);
  const originRect = useCartTransitionStore((state) => state.originRect);
  const setPhase = useCartTransitionStore((state) => state.setPhase);
  const clearJourney = useCartTransitionStore((state) => state.clearJourney);

  const [centerReadyJourneyId, setCenterReadyJourneyId] = useState(0);
  const [longWaitJourneyId, setLongWaitJourneyId] = useState(0);

  const centerHoldDone = centerReadyJourneyId === journeyId;
  const isTakingLong = longWaitJourneyId === journeyId;

  // Reduced-motion fast path: navigate cleanly without flying geometry.
  useEffect(() => {
    if (phase !== "entering" || !prefersReducedMotion) return;
    router.push(ROUTES.cart);
    clearJourney();
  }, [phase, prefersReducedMotion, router, clearJourney]);

  // Start /cart navigation in parallel with the center entrance.
  useEffect(() => {
    if (phase !== "entering" || prefersReducedMotion) return;

    const currentJourney = journeyId;
    const navTimer = window.setTimeout(() => {
      if (useCartTransitionStore.getState().journeyId !== currentJourney) {
        return;
      }
      setPhase("navigating");
      router.push(ROUTES.cart);
    }, 100);

    return () => window.clearTimeout(navTimer);
  }, [phase, journeyId, prefersReducedMotion, router, setPhase]);

  // Minimum time the closed briefcase stays poised in the center.
  useEffect(() => {
    if (phase !== "entering" && phase !== "navigating") return;

    const currentJourney = journeyId;
    const holdTimer = window.setTimeout(() => {
      if (useCartTransitionStore.getState().journeyId === currentJourney) {
        setCenterReadyJourneyId(currentJourney);
      }
    }, animationConfig.bagJourney.centerHoldMs);

    const longWaitTimer = window.setTimeout(() => {
      if (useCartTransitionStore.getState().journeyId === currentJourney) {
        setLongWaitJourneyId(currentJourney);
      }
    }, 1400);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(longWaitTimer);
    };
  }, [phase, journeyId]);

  // Once center hold is done AND /cart is mounted, hand off directly at viewport center.
  useEffect(() => {
    if (phase !== "navigating") return;
    if (!centerHoldDone || pathname !== ROUTES.cart) return;
    setPhase("unpacking");
  }, [phase, centerHoldDone, pathname, setPhase]);

  // Cancel immediately if the user navigates away to any route other than origin or /cart,
  // or leaves /cart while unpacking (StrictMode-safe because this overlay lives in layout).
  useEffect(() => {
    if (phase === "entering" || phase === "navigating") {
      if (fromPathname === null || pathname === ROUTES.cart || pathname === fromPathname) return;
      clearJourney();
      return;
    }
    if (phase === "unpacking" && pathname !== ROUTES.cart) {
      clearJourney();
    }
  }, [phase, pathname, fromPathname, clearJourney]);

  // Safety net (12s) in case navigation fails completely; Escape and route changes cancel immediately.
  useEffect(() => {
    if (phase === "idle" || phase === "unpacking") return;
    const safetyTimer = window.setTimeout(() => {
      clearJourney();
    }, 12000);

    return () => window.clearTimeout(safetyTimer);
  }, [phase, clearJourney]);

  // Allow Escape to cancel during entrance/navigation.
  useEffect(() => {
    if (phase !== "entering" && phase !== "navigating") return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        clearJourney();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, clearJourney]);

  const initialTransform = useMemo(() => {
    if (typeof window === "undefined" || !originRect) {
      return { x: 0, y: 40, scale: 0.42, opacity: 0 };
    }
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    const originCenterX = originRect.left + originRect.width / 2;
    const originCenterY = originRect.top + originRect.height / 2;

    return {
      x: originCenterX - centerX,
      y: originCenterY - centerY,
      scale: 0.24,
      opacity: 0.15,
    };
  }, [originRect]);

  const isVisible =
    !prefersReducedMotion &&
    (phase === "entering" || phase === "navigating");

  return (
    <AnimatePresence>
      {isVisible && (
        <div
          key={`bag-journey-${journeyId}`}
          className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center overflow-hidden"
          aria-live="polite"
        >
          {/* Soft Editorial Veil Behind the Center Briefcase */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.22, ease: animationConfig.ease.editorial } }}
            transition={{
              duration: 0.45,
              ease: animationConfig.ease.editorial,
            }}
            className="absolute inset-0 bg-bg/80 backdrop-blur-md"
          />

          {/* The Persistent Closed Briefcase */}
          <motion.div
            initial={initialTransform}
            animate={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            exit={{ opacity: 0, transition: { duration: 0.08 } }}
            transition={animationConfig.spring.bagCenter}
            className="relative z-10 w-[250px] origin-center sm:w-[310px] md:w-[340px]"
          >
            <motion.div
              animate={
                isTakingLong
                  ? { y: [0, -5, 0], scale: [1, 1.015, 1] }
                  : { y: 0, scale: 1 }
              }
              transition={
                isTakingLong
                  ? {
                      duration: 2.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                    }
                  : { duration: 0.2 }
              }
            >
              <EditorialBagIllustration
                stage="closed"
                className="w-full"
              />
            </motion.div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
