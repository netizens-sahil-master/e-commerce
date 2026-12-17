/**
 * Single source of truth for storefront motion timings, easings, and springs.
 * Only transform, opacity, and Motion layoutId should be animated.
 */
export const animationConfig = {
  ease: {
    editorial: [0.22, 1, 0.36, 1] as const,
    subtle: [0.25, 0.1, 0.25, 1] as const,
  },
  duration: {
    fast: 0.38,
    base: 0.62,
    slow: 0.95,
    curtain: 1.1,
    hero: 1.2,
  },
  stagger: {
    tight: 0.06,
    base: 0.1,
    relaxed: 0.16,
  },
  spring: {
    pill: { type: "spring" as const, stiffness: 180, damping: 28, mass: 0.9 },
    drawer: { type: "spring" as const, stiffness: 160, damping: 30, mass: 1 },
    orbital: { type: "spring" as const, stiffness: 90, damping: 24, mass: 1.1 },
    dimensional: { type: "spring" as const, stiffness: 140, damping: 26, mass: 1 },
  },
  viewport: {
    once: true,
    amount: 0.08,
  },
} as const;
