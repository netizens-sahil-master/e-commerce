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
    fast: 0.2,
    base: 0.4,
    slow: 0.65,
    curtain: 0.72,
    hero: 0.85,
  },
  stagger: {
    tight: 0.04,
    base: 0.07,
    relaxed: 0.12,
  },
  spring: {
    pill: { type: "spring" as const, stiffness: 380, damping: 32 },
    drawer: { type: "spring" as const, stiffness: 320, damping: 34 },
    orbital: { type: "spring" as const, stiffness: 240, damping: 28 },
    dimensional: { type: "spring" as const, stiffness: 280, damping: 26 },
  },
  viewport: {
    once: true,
    amount: 0.08,
  },
} as const;

