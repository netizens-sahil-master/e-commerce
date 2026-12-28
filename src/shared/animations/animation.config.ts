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
    bagCenter: { type: "spring" as const, stiffness: 56, damping: 19, mass: 1.35 },
    bagDock: { type: "spring" as const, stiffness: 60, damping: 20, mass: 1.3 },
    bagLid: { type: "spring" as const, stiffness: 48, damping: 18, mass: 1.4 },
    bagUnpack: { type: "spring" as const, stiffness: 52, damping: 19, mass: 1.3 },
  },
  bagJourney: {
    centerHoldMs: 1050,
    unpackStagger: 0.15,
    unpackOpenMs: 350,
    unpackEmergeMs: 1650,
    unpackCloseMs: 2500,
    unpackSettleMs: 2850,
    unpackFinishMs: 4150,
  },
  categoryRail: {
    batchExitMs: 460,
    batchLoaderDelayMs: 120,
    inspectScrollDelayMs: 120,
    closeScrollDurationMs: 500,
  },
  categoryCarousel: {
    reducedDuration: 0.1,
    labelDuration: 0.22,
    activeBadgeDuration: 0.28,
    revealDuration: 0.45,
    layoutDuration: 0.65,
    staggerStep: 0.04,
  },
  mensWearRing: {
    spring: { stiffness: 115, damping: 24, mass: 0.95 },
    reducedSpring: { stiffness: 1000, damping: 100 },
    autoRotateIntervalMs: 4000,
    progressResetDuration: 0.25,
    entrance: {
      headerDuration: 0.58,
      stageDelay: 0.1,
      stageDuration: 0.68,
      trackDelay: 0.14,
      trackDuration: 0.72,
      centerDelay: 0.24,
      ringStepStagger: 0.11,
      itemDuration: 0.68,
      hintDuration: 0.48,
      captionDelay: 0.5,
      captionDuration: 0.56,
      calloutDelay: 0.08,
      calloutStagger: 0.08,
    },
  },
  womensWearRunway: {
    spring: { stiffness: 96, damping: 22, mass: 1.05 },
    reducedSpring: { stiffness: 1000, damping: 100 },
    entrance: {
      headerDuration: 0.6,
      stageDelay: 0.08,
      stageDuration: 0.65,
      lookStagger: 0.09,
      lookDuration: 0.72,
      captionDelay: 0.34,
      captionDuration: 0.55,
    },
  },
  runwayArc: {
    spring: { stiffness: 78, damping: 20, mass: 1.05 },
    tiltSpring: { stiffness: 180, damping: 24, mass: 0.65 },
    dragPxPerStep: 195,
    wheelPxPerStep: 260,
    wheelSnapDelayMs: 150,
    watermarkDuration: 0.55,
    readoutDuration: 0.32,
    tiltMaxDegX: 5,
    tiltMaxDegY: 7,
  },
  viewport: {
    once: true,
    amount: 0.08,
  },
} as const;

export const OMNI_FLIGHT_EVENTS = {
  bagStart: "omni:bag-flight-start",
  bagCancel: "omni:bag-flight-cancel",
  bagLanded: "omni:bag-landed",
  wishlistStart: "omni:wishlist-flight-start",
  wishlistCancel: "omni:wishlist-flight-cancel",
  wishlistLanded: "omni:wishlist-landed",
} as const;
