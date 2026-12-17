"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ArrowUpRight,
  Check,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { EditorialLook } from "@/data/looks/looks.data";
import {
  findMatchingVariant,
  getDefaultSelection,
  resolveVariantPrice,
  type VariantSelection,
} from "@/entities/product/model/product.selectors";
import type { Product } from "@/entities/product/model/product.types";
import { VariantSelector } from "@/entities/product/ui/VariantSelector";
import { useCartStore } from "@/features/cart/model/cart.store";
import type { RunwayShowcaseConfig } from "@/features/home/model/homepage.types";
import {
  animationConfig,
  HairlineRule,
  Reveal,
  TextReveal,
} from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { formatMoney } from "@/shared/lib/formatters";
import { cn } from "@/shared/lib/utils";
import {
  AppImage,
  AppLink,
  Button,
  Grid,
  MediaFrame,
  Section,
} from "@/shared/ui";

export interface RunwayShowcaseProps {
  config: RunwayShowcaseConfig;
  looks: EditorialLook[];
  products?: Product[];
}

type RunwayViewMode = "orbital" | "grid";
type OrbitalStage = "ring" | "arc" | "open";

const CUTOUT_BY_SRC: Record<string, string> = {
  "/media/studio/products/linen-overshirt/main.webp":
    "/media/studio/products/linen-overshirt/cutout-main.webp",
  "/media/studio/products/linen-overshirt/back.webp":
    "/media/studio/products/linen-overshirt/cutout-alt.webp",
  "/media/studio/products/linen-overshirt/black.webp":
    "/media/studio/products/linen-overshirt/cutout.webp",
  "/media/studio/products/linen-overshirt/sand.webp":
    "/media/studio/products/linen-overshirt/cutout-sand.webp",
  "/media/studio/products/kashmiri-chili-masala/main.webp":
    "/media/studio/products/kashmiri-chili-masala/cutout.webp",
  "/media/studio/products/kashmiri-chili-masala/pack-250g.webp":
    "/media/studio/products/kashmiri-chili-masala/cutout-alt.webp",
  "/media/studio/products/kashmiri-chili-masala/pack-1kg.webp":
    "/media/studio/products/kashmiri-chili-masala/cutout-1kg.webp",
  "/media/studio/products/ceramic-pourover-kettle/main.webp":
    "/media/studio/products/ceramic-pourover-kettle/cutout.webp",
  "/media/studio/products/ceramic-pourover-kettle/angle.webp":
    "/media/studio/products/ceramic-pourover-kettle/cutout-alt.webp",
  "/media/studio/products/merino-knit-beanie/main.webp":
    "/media/studio/products/merino-knit-beanie/cutout.webp",
  "/media/studio/products/merino-knit-beanie/olive.webp":
    "/media/studio/products/merino-knit-beanie/cutout.webp",
  "/media/studio/products/merino-knit-beanie/charcoal.webp":
    "/media/studio/products/merino-knit-beanie/cutout-charcoal.webp",
  "/media/studio/products/canvas-tote/main.webp":
    "/media/studio/products/canvas-tote/cutout.webp",
  "/media/studio/products/canvas-tote/angle.webp":
    "/media/studio/products/canvas-tote/cutout-alt.webp",
  "/media/studio/products/walnut-pepper-mill/main.webp":
    "/media/studio/products/walnut-pepper-mill/cutout.webp",
  "/media/studio/products/walnut-pepper-mill/angle.webp":
    "/media/studio/products/walnut-pepper-mill/cutout-alt.webp",
};

function resolveCutoutSrc(src: string, fallback: string): string {
  return CUTOUT_BY_SRC[src] ?? fallback;
}

function extractSlug(href: string): string {
  const parts = href.split("/").filter(Boolean);
  return parts[parts.length - 1] ?? "";
}

function getCircularOffset(index: number, activeIndex: number, total: number): number {
  if (total === 0) return 0;
  let diff = (index - activeIndex) % total;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

interface FlyingBagItem {
  id: number;
  src: string;
  alt: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface OrbitalLookItemProps {
  look: EditorialLook;
  displaySrc: string;
  stage: OrbitalStage;
  baseAngleDeg: number;
  arcBaseAngleDeg: number;
  orbitRadius: number;
  arcRadius: number;
  arcCenterX: number;
  ringItemSize: number;
  smoothWheelDeg: MotionValue<number>;
  smoothArcDeg: MotionValue<number>;
  isSelected: boolean;
  isHovered: boolean;
  focalRef?: React.RefObject<HTMLButtonElement | null>;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onClick: () => void;
}

function OrbitalLookItem({
  look,
  displaySrc,
  stage,
  baseAngleDeg,
  arcBaseAngleDeg,
  orbitRadius,
  arcRadius,
  arcCenterX,
  ringItemSize,
  smoothWheelDeg,
  smoothArcDeg,
  isSelected,
  isHovered,
  focalRef,
  onHoverStart,
  onHoverEnd,
  onClick,
}: OrbitalLookItemProps) {
  const ringX = useTransform(
    smoothWheelDeg,
    (deg) => Math.cos(((baseAngleDeg + deg) * Math.PI) / 180) * orbitRadius,
  );
  const ringY = useTransform(
    smoothWheelDeg,
    (deg) => Math.sin(((baseAngleDeg + deg) * Math.PI) / 180) * orbitRadius,
  );

  const arcX = useTransform(
    smoothArcDeg,
    (deg) =>
      arcCenterX +
      Math.cos(((arcBaseAngleDeg + deg) * Math.PI) / 180) * arcRadius,
  );
  const arcY = useTransform(
    smoothArcDeg,
    (deg) => Math.sin(((arcBaseAngleDeg + deg) * Math.PI) / 180) * arcRadius,
  );

  const arcScale = useTransform(smoothArcDeg, (deg) => {
    let diff = ((arcBaseAngleDeg + deg) % 360 + 540) % 360 - 180;
    diff = Math.abs(diff);
    if (diff <= 15) return 1.02;
    if (diff >= 75) return 0.44;
    return 1.02 - ((diff - 15) / 60) * 0.54;
  });

  const arcOpacity = useTransform(smoothArcDeg, (deg) => {
    let diff = ((arcBaseAngleDeg + deg) % 360 + 540) % 360 - 180;
    diff = Math.abs(diff);
    if (stage === "open") {
      return diff < 12 ? 1 : 0.14;
    }
    if (diff <= 15) return 1;
    if (diff >= 95) return 0;
    return 1 - ((diff - 15) / 80) * 0.55;
  });

  const isRing = stage === "ring";
  const resolvedInspectSrc = resolveCutoutSrc(displaySrc, look.cutoutSrc);

  return (
    <motion.button
      ref={isSelected ? focalRef : undefined}
      type="button"
      aria-label={`Inspect ${look.title}`}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onClick}
      animate={
        isRing
          ? { scale: isHovered ? 1.08 : 1, opacity: 1 }
          : undefined
      }
      transition={{
        duration: animationConfig.duration.base,
        ease: animationConfig.ease.editorial,
      }}
      style={
        isRing
          ? {
              x: ringX,
              y: ringY,
              width: ringItemSize,
              height: ringItemSize,
              zIndex: isHovered ? 25 : 12,
            }
          : {
              x: arcX,
              y: arcY,
              scale: arcScale,
              opacity: arcOpacity,
              zIndex: isSelected ? 25 : isHovered ? 20 : 12,
            }
      }
      className={cn(
        "group absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent",
        !isRing && "h-[340px] w-[320px]",
      )}
    >
      {isRing ? (
        <div className="relative h-full w-full">
          <AppImage
            src={look.cutoutSrc}
            alt={look.image.alt}
            fill
            sizes="220px"
            className={cn(
              "object-contain drop-shadow-[0_14px_24px_rgba(20,20,18,0.14)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isHovered ? "scale-110 opacity-0" : "opacity-100",
            )}
          />
          <AppImage
            src={look.cutoutAltSrc}
            alt={`${look.title} alternate view`}
            fill
            sizes="220px"
            className={cn(
              "object-contain drop-shadow-[0_18px_30px_rgba(20,20,18,0.18)] transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
              isHovered ? "scale-110 opacity-100" : "opacity-0",
            )}
          />
        </div>
      ) : (
        <div
          data-orbital-inspect-image={isSelected && !isRing ? "true" : undefined}
          className="relative h-full w-full"
        >
          <AnimatePresence initial={false}>
            <motion.div
              key={resolvedInspectSrc}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{
                duration: 0.28,
                ease: animationConfig.ease.editorial,
              }}
              className="absolute inset-0"
            >
              <AppImage
                src={resolvedInspectSrc}
                alt={look.image.alt}
                fill
                sizes="360px"
                className="object-contain drop-shadow-[0_24px_38px_rgba(20,20,18,0.16)] transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              />
            </motion.div>
          </AnimatePresence>
        </div>
      )}
    </motion.button>
  );
}

type OrbitalBagPhase = "opening" | "closing" | "exiting";

interface OrbitalBagSequence {
  id: number;
  src: string;
  alt: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  phase: OrbitalBagPhase;
}

/**
 * Interactive spatial lookbook inspired by ElevenLabs Store:
 * 60fps GPU wheel-driven orbital ring -> right-sided half-wheel arc ->
 * left-sided Quick-Inspect panel with wave-into-bag & Next Section jump.
 */
export function RunwayShowcase({
  config,
  looks,
  products = [],
}: RunwayShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const orbitalStageRef = useRef<HTMLDivElement>(null);
  const skipAutoAlignRef = useRef(false);
  const skipAutoAlignTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const focalCardRef = useRef<HTMLButtonElement | null>(null);
  const wheelSpinTarget = useMotionValue(0);
  const arcSpinTarget = useMotionValue(0);
  const [arcAnchorIndex, setArcAnchorIndex] = useState<number>(0);
  const arcWheelAccumRef = useRef<number>(0);
  const arcLastStepAtRef = useRef<number>(0);
  const flyingIdRef = useRef(0);
  const bagTimersRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  const [viewMode, setViewMode] = useState<RunwayViewMode>("orbital");
  const [stage, setStage] = useState<OrbitalStage>("ring");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [flyingItems, setFlyingItems] = useState<FlyingBagItem[]>([]);
  const [bagSequence, setBagSequence] = useState<OrbitalBagSequence | null>(null);
  const [selectionByProduct, setSelectionByProduct] = useState<
    Record<string, VariantSelection>
  >({});
  const [overrideMediaByProduct, setOverrideMediaByProduct] = useState<
    Record<string, string>
  >({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>({
    width: 1280,
    height: 760,
  });

  useEffect(() => {
    const el = orbitalStageRef.current;
    if (!el) return;
    const updateSize = () => {
      setStageSize({
        width: el.clientWidth,
        height: el.clientHeight,
      });
    };
    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);
    return () => observer.disconnect();
  }, [isDesktop, viewMode]);

  const ringDiameter = Math.max(
    520,
    Math.min(stageSize.height * 0.92, stageSize.width * 0.86, 860),
  );
  const ringItemSize = Math.round(ringDiameter * 0.21);
  const orbitRadius = Math.round(ringDiameter / 2 - ringItemSize * 0.56 - 20);

  const smoothWheelDeg = useSpring(wheelSpinTarget, {
    stiffness: 52,
    damping: 22,
    mass: 0.95,
  });

  const smoothArcDeg = useSpring(arcSpinTarget, {
    stiffness: 42,
    damping: 20,
    mass: 1.05,
  });

  const arcRadius = Math.max(
    420,
    Math.min(stageSize.height * 0.56, 500),
  );
  const arcCenterX = -arcRadius - Math.min(stageSize.width * 0.13, 180);

  useEffect(() => {
    const el = orbitalStageRef.current;
    if (!el || prefersReducedMotion || !isDesktop || viewMode !== "orbital") {
      return;
    }

    const stepAngle = looks.length > 0 ? 360 / looks.length : 60;

    const handleWheel = (event: WheelEvent) => {
      event.preventDefault();

      if (stage === "ring") {
        wheelSpinTarget.set(wheelSpinTarget.get() + event.deltaY * 0.22);
        arcWheelAccumRef.current = 0;
        return;
      }

      const now = performance.now();
      if (now - arcLastStepAtRef.current < 460) {
        arcWheelAccumRef.current = 0;
        return;
      }

      // Single-step throttle so 1 scroll gesture advances smoothly by 1 product
      arcWheelAccumRef.current += event.deltaY;
      const threshold = 110;
      if (Math.abs(arcWheelAccumRef.current) >= threshold) {
        const delta = arcWheelAccumRef.current > 0 ? 1 : -1;
        arcWheelAccumRef.current = 0;
        arcLastStepAtRef.current = now;
        if (stage === "open") {
          setStage("arc");
        }
        arcSpinTarget.set(arcSpinTarget.get() - delta * stepAngle);
        setActiveIndex((prev) => (prev + delta + looks.length) % looks.length);
        setJustAddedId(null);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [
    arcSpinTarget,
    isDesktop,
    looks.length,
    prefersReducedMotion,
    stage,
    viewMode,
    wheelSpinTarget,
  ]);

  const productBySlug = useMemo(() => {
    const map = new Map<string, Product>();
    for (const product of products) {
      map.set(product.slug, product);
    }
    return map;
  }, [products]);

  const activeLook = looks[activeIndex] ?? looks[0];
  const activeProduct = activeLook
    ? productBySlug.get(extractSlug(activeLook.href))
    : undefined;

  const activeSelection = useMemo(() => {
    if (!activeProduct) return {};
    return (
      selectionByProduct[activeProduct.id] ?? getDefaultSelection(activeProduct)
    );
  }, [activeProduct, selectionByProduct]);

  const activeVariant = activeProduct
    ? findMatchingVariant(activeProduct, activeSelection)
    : undefined;

  const activePrice = activeProduct
    ? resolveVariantPrice(activeProduct, activeVariant)
    : undefined;

  const isAvailable = Boolean(activeVariant && activeVariant.available);

  const activeProductImages = activeProduct
    ? activeProduct.media.filter((m) => m.type === "image")
    : [];

  const activeInspectImage = (() => {
    if (!activeLook) return undefined;
    if (!activeProduct) return activeLook.image;
    const overrideId = overrideMediaByProduct[activeProduct.id];
    const matched =
      activeProductImages.find((m) => m.id === overrideId) ??
      activeProductImages.find((m) => m.id === activeVariant?.mediaId) ??
      activeProductImages[0];
    return matched ? { src: matched.src, alt: matched.alt } : activeLook.image;
  })();

  const handleSelectOption = (groupId: string, valueId: string) => {
    if (!activeProduct) return;
    setJustAddedId(null);
    const nextSelection = {
      ...activeSelection,
      [groupId]: valueId,
    };
    setSelectionByProduct((prev) => ({
      ...prev,
      [activeProduct.id]: nextSelection,
    }));

    const nextVariant = findMatchingVariant(activeProduct, nextSelection);
    if (nextVariant?.mediaId) {
      setOverrideMediaByProduct((prev) => ({
        ...prev,
        [activeProduct.id]: nextVariant.mediaId!,
      }));
    }
  };

  useEffect(() => {
    return () => {
      for (const timer of bagTimersRef.current) {
        clearTimeout(timer);
      }
    };
  }, []);

  const handleQuickAdd = (triggerEl?: HTMLElement | null) => {
    if (!activeProduct || !activeVariant || !activeVariant.available) return;
    const { addItem } = useCartStore.getState();
    addItem(activeProduct.id, activeVariant.id, 1);
    setJustAddedId(activeVariant.id);

    if (!prefersReducedMotion && activeInspectImage) {
      const inspectImgEl = document.querySelector<HTMLElement>(
        '[data-orbital-inspect-image="true"]',
      );
      const sourceEl = inspectImgEl ?? focalCardRef.current ?? triggerEl;
      if (isPinnedOrbital && sourceEl) {
        for (const timer of bagTimersRef.current) {
          clearTimeout(timer);
        }
        bagTimersRef.current = [];

        const sourceRect = sourceEl.getBoundingClientRect();
        const rightOffset = window.innerWidth >= 1280 ? 64 : 44;
        const bagWidth = 152;
        const bagTop = Math.round(window.innerHeight * 0.26);
        const endX = window.innerWidth - rightOffset - bagWidth / 2 - 28;
        const endY = bagTop + 46;
        const seqId = ++flyingIdRef.current;

        setBagSequence({
          id: seqId,
          src: activeInspectImage.src,
          alt: activeInspectImage.alt,
          startX: sourceRect.left + sourceRect.width / 2 - 36,
          startY: sourceRect.top + sourceRect.height * 0.38 - 44,
          endX,
          endY,
          phase: "opening",
        });

        bagTimersRef.current.push(
          setTimeout(() => {
            setBagSequence((prev) =>
              prev && prev.id === seqId ? { ...prev, phase: "closing" } : prev,
            );
          }, 920),
          setTimeout(() => {
            setBagSequence((prev) =>
              prev && prev.id === seqId ? { ...prev, phase: "exiting" } : prev,
            );
          }, 1460),
          setTimeout(() => {
            setBagSequence((prev) =>
              prev && prev.id === seqId ? null : prev,
            );
          }, 1880),
        );
        return;
      }

      const bagEl = document.querySelector<HTMLElement>('[data-bag-target="true"]');
      if (sourceEl && bagEl) {
        const sourceRect = sourceEl.getBoundingClientRect();
        const bagRect = bagEl.getBoundingClientRect();
        const id = ++flyingIdRef.current;
        setFlyingItems((prev) => [
          ...prev,
          {
            id,
            src: activeInspectImage.src,
            alt: activeInspectImage.alt,
            startX: sourceRect.left + sourceRect.width / 2 - 36,
            startY: sourceRect.top + sourceRect.height / 2 - 44,
            endX: bagRect.left + bagRect.width / 2 - 14,
            endY: bagRect.top + bagRect.height / 2 - 14,
          },
        ]);
      }
    }
  };

  const suppressAutoAlign = (ms: number) => {
    skipAutoAlignRef.current = true;
    if (skipAutoAlignTimerRef.current) {
      clearTimeout(skipAutoAlignTimerRef.current);
    }
    skipAutoAlignTimerRef.current = setTimeout(() => {
      skipAutoAlignRef.current = false;
    }, ms);
  };

  const alignOrbitalSection = () => {
    const sectionEl = document.getElementById(config.id);
    if (sectionEl) {
      suppressAutoAlign(700);
      sectionEl.scrollIntoView({
        behavior: prefersReducedMotion ? "auto" : "smooth",
        block: "start",
      });
    }
  };

  const handleGoToHero = () => {
    suppressAutoAlign(1000);
    const heroEl = document.getElementById("hero");
    if (heroEl) {
      heroEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleGoToNextSection = () => {
    suppressAutoAlign(1000);
    const sectionEl = document.getElementById(config.id);
    const nextEl =
      (sectionEl?.nextElementSibling as HTMLElement | null) ??
      document.getElementById("material-craft");
    if (nextEl) {
      nextEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const selectLookDesktop = (index: number, nextStage: OrbitalStage = "arc") => {
    const stepAngle = looks.length > 0 ? 360 / looks.length : 60;
    if (stage === "ring") {
      setArcAnchorIndex(index);
      arcSpinTarget.set(0);
    } else {
      const diff = getCircularOffset(index, activeIndex, looks.length);
      arcSpinTarget.set(arcSpinTarget.get() - diff * stepAngle);
    }
    setActiveIndex(index);
    setStage(nextStage);
    setJustAddedId(null);
  };

  const isPinnedOrbital = isDesktop && viewMode === "orbital" && !prefersReducedMotion;

  useEffect(() => {
    const el = orbitalStageRef.current;
    if (!el || !isPinnedOrbital) {
      document.documentElement.classList.remove("orbital-focus");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        if (
          entry.intersectionRatio >= 0.35 &&
          !skipAutoAlignRef.current
        ) {
          const sectionEl = document.getElementById(config.id);
          if (sectionEl && Math.abs(sectionEl.getBoundingClientRect().top) > 10) {
            suppressAutoAlign(700);
            sectionEl.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }

        if (entry.intersectionRatio >= 0.72) {
          document.documentElement.classList.add("orbital-focus");
        } else {
          document.documentElement.classList.remove("orbital-focus");
        }
      },
      { threshold: [0, 0.35, 0.72, 1] },
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      document.documentElement.classList.remove("orbital-focus");
    };
  }, [config.id, isPinnedOrbital]);

  if (looks.length === 0) {
    return null;
  }

  return (
    <Section
      id={config.id}
      className={cn(
        "overflow-x-clip bg-surface/40",
        isPinnedOrbital ? "scroll-mt-0 lg:h-screen lg:overflow-hidden lg:py-0" : "scroll-mt-20",
      )}
    >
      <div
        className={cn(isPinnedOrbital && "lg:h-screen")}
      >
      {/* Floating Wave-to-Bag Product Thumbnail Portal & Boutique Bag Sequence */}
      <div className="pointer-events-none fixed inset-0 z-50">
        {/* Orbital Right-Side Boutique Carry Bag Sequence */}
        <AnimatePresence>
          {bagSequence && (
            <motion.div
              key={`bag-seq-${bagSequence.id}`}
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={
                bagSequence.phase === "exiting"
                  ? { opacity: 0, y: -12, scale: 0.94 }
                  : bagSequence.phase === "closing"
                    ? { opacity: 1, y: [0, 5, 0], scale: [1, 0.985, 1] }
                    : { opacity: 1, y: 0, scale: 1 }
              }
              exit={{ opacity: 0, y: -12, scale: 0.94 }}
              transition={{
                duration: bagSequence.phase === "closing" ? 0.36 : 0.34,
                ease: animationConfig.ease.editorial,
              }}
              style={{
                top: "26vh",
                perspective: "700px",
              }}
              className="fixed right-[44px] w-[152px] xl:right-[64px]"
            >
              {/* Back Handle & Back Wall (z-50 — behind flying product) */}
              <div className="relative z-10 flex flex-col items-center">
                {/* Back Cord Handle */}
                <div className="h-5 w-14 rounded-t-full border-2 border-b-0 border-[#2d2c29]/80 shadow-2xs" />

                {/* Bag Mouth Interior (Opens in 3D when phase === 'opening') */}
                <motion.div
                  animate={{
                    scaleY: bagSequence.phase === "opening" ? 1 : 0.15,
                    opacity: bagSequence.phase === "opening" ? 1 : 0,
                  }}
                  transition={{
                    duration: 0.32,
                    ease: animationConfig.ease.editorial,
                  }}
                  style={{ transformOrigin: "bottom center" }}
                  className="relative -mb-3 h-7 w-[144px] rounded-t-[100%] border border-white/15 bg-gradient-to-b from-[#232220] via-[#0e0e0d] to-[#040404] shadow-[inset_0_8px_16px_rgba(0,0,0,0.85)]"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Flying Mini Product Cutout (z-20 — arcs over inspect card and drops behind bag front wall) */}
        {bagSequence && (
          <motion.div
            key={`bag-item-${bagSequence.id}`}
            initial={{
              x: bagSequence.startX,
              y: bagSequence.startY,
              scale: 1,
              rotate: 0,
              opacity: 0.98,
            }}
            animate={{
              x: [
                bagSequence.startX,
                (bagSequence.startX + bagSequence.endX) / 2,
                bagSequence.endX,
                bagSequence.endX,
              ],
              y: [
                bagSequence.startY,
                Math.max(105, Math.min(bagSequence.startY, bagSequence.endY) - 48),
                bagSequence.endY - 14,
                bagSequence.endY + 34,
              ],
              scale: [1, 0.82, 0.56, 0.42],
              rotate: [0, -6, 3, 0],
              opacity: [0.98, 1, 1, 0],
            }}
            transition={{
              duration: 0.86,
              times: [0, 0.42, 0.78, 1],
              delay: 0.1,
              ease: animationConfig.ease.editorial,
            }}
            className="fixed top-0 left-0 z-20 h-22 w-18 overflow-hidden rounded-xl border border-border-strong/80 bg-surface shadow-2xl"
          >
            <AppImage
              src={bagSequence.src}
              alt={bagSequence.alt}
              fill
              sizes="72px"
              className="object-contain p-1"
            />
          </motion.div>
        )}

        {/* Bag Front Wall & Front Handle (z-30 — sits IN FRONT of the dropping product) */}
        <AnimatePresence>
          {bagSequence && (
            <motion.div
              key={`bag-front-${bagSequence.id}`}
              initial={{ opacity: 0, y: 16, scale: 0.9 }}
              animate={
                bagSequence.phase === "exiting"
                  ? { opacity: 0, y: -12, scale: 0.94 }
                  : bagSequence.phase === "closing"
                    ? { opacity: 1, y: [0, 5, 0], scale: [1, 0.985, 1] }
                    : { opacity: 1, y: 0, scale: 1 }
              }
              exit={{ opacity: 0, y: -12, scale: 0.94 }}
              transition={{
                duration: bagSequence.phase === "closing" ? 0.36 : 0.34,
                ease: animationConfig.ease.editorial,
              }}
              style={{
                top: "calc(26vh + 20px)",
                perspective: "700px",
              }}
              className="fixed right-[44px] z-30 flex w-[152px] flex-col items-center xl:right-[64px]"
            >
              {/* Front Cord Handle */}
              <motion.div
                animate={{
                  rotateX: bagSequence.phase === "opening" ? -26 : 0,
                  y: bagSequence.phase === "opening" ? 2 : 0,
                }}
                transition={{
                  duration: 0.32,
                  ease: animationConfig.ease.editorial,
                }}
                style={{ transformOrigin: "bottom center" }}
                className="-mb-2.5 h-5 w-14 rounded-t-full border-2 border-b-0 border-[#3c3a36]"
              />

              {/* Structured Matte Obsidian Bag Body */}
              <motion.div
                animate={{
                  rotateX: bagSequence.phase === "opening" ? -10 : 0,
                }}
                transition={{
                  duration: 0.32,
                  ease: animationConfig.ease.editorial,
                }}
                style={{ transformOrigin: "bottom center" }}
                className="relative flex h-[156px] w-[152px] flex-col items-center justify-between overflow-hidden rounded-b-xl rounded-t-sm border border-white/15 bg-gradient-to-b from-[#1b1a18] via-[#121211] to-[#080808] px-3 py-4 shadow-[0_28px_55px_rgba(0,0,0,0.34)]"
              >
                {/* Top Folded Lip & Subtle Side Gussets */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 top-0 h-3 border-b border-white/10 bg-white/[0.04]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-2.5 left-2.5 border-x border-white/[0.05]"
                />

                {/* Handle Eyelets */}
                <div className="relative z-10 flex w-14 justify-between pt-0.5">
                  <span className="h-1.5 w-1.5 rounded-full border border-white/30 bg-[#050505]" />
                  <span className="h-1.5 w-1.5 rounded-full border border-white/30 bg-[#050505]" />
                </div>

                {/* Minimalist Embossed Wordmark */}
                <div className="relative z-10 text-center">
                  <p className="font-sans text-[11px] font-bold tracking-[0.32em] text-white/80">
                    OMNI
                  </p>
                  <p className="mt-1 font-mono text-[8px] uppercase tracking-[0.22em] text-white/40">
                    GENERAL STORE
                  </p>
                </div>

                {/* Crisp Confirmation Pill on Close */}
                <div className="relative z-10 flex h-5 items-center justify-center">
                  <motion.span
                    initial={false}
                    animate={{
                      opacity: bagSequence.phase === "closing" ? 1 : 0,
                      y: bagSequence.phase === "closing" ? 0 : 4,
                    }}
                    transition={{ duration: 0.22 }}
                    className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.16em] text-white/90"
                  >
                    <Check className="h-2.5 w-2.5" aria-hidden="true" />
                    <span>ADDED</span>
                  </motion.span>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Fallback Wave-to-Bag Thumbnail Portal (Grid Mode / Mobile) */}
        {flyingItems.map((item) => {
          const midX = (item.startX + item.endX) / 2 + 64;
          const peakY = Math.min(item.startY, item.endY) - 88;
          return (
            <motion.div
              key={item.id}
              initial={{
                x: item.startX,
                y: item.startY,
                scale: 1,
                opacity: 0.96,
              }}
              animate={{
                x: [item.startX, midX, item.endX],
                y: [item.startY, peakY, item.endY],
                scale: [1, 0.72, 0.24],
                opacity: [0.96, 1, 0.15],
              }}
              transition={{
                duration: 0.82,
                ease: animationConfig.ease.editorial,
              }}
              onAnimationComplete={() => {
                setFlyingItems((prev) =>
                  prev.filter((entry) => entry.id !== item.id),
                );
              }}
              className="fixed top-0 left-0 h-22 w-18 overflow-hidden rounded-xl border border-border-strong bg-surface shadow-2xl"
            >
              <AppImage
                src={item.src}
                alt={item.alt}
                fill
                sizes="72px"
              />
            </motion.div>
          );
        })}
      </div>

      <div
        className={cn(
          isPinnedOrbital &&
            "lg:sticky lg:top-0 lg:flex lg:min-h-screen lg:w-full lg:flex-col lg:justify-between",
        )}
      >
      <div
        className={cn(
          isPinnedOrbital
            ? "mx-auto flex w-full items-center justify-between px-6 pt-5 pb-2 lg:px-10"
            : "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
        )}
      >
        {!isPinnedOrbital && <HairlineRule className="mb-8" />}
        <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <Reveal>
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
                {config.eyebrow}
              </p>
            </Reveal>
            {!isPinnedOrbital && (
              <TextReveal className="mt-2">
                <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
                  {config.title}
                </h2>
              </TextReveal>
            )}
            <Reveal delay={0.08}>
              <p className={cn("text-sm text-fg-muted", isPinnedOrbital ? "mt-1" : "mt-2")}>
                {config.subtitle}
              </p>
            </Reveal>
          </div>

          {isDesktop && !prefersReducedMotion && (
            <div
              role="group"
              aria-label="Lookbook layout mode"
              className="inline-flex w-fit shrink-0 rounded-pill border border-border bg-surface-elevated p-1"
            >
              {(["orbital", "grid"] as const).map((mode) => {
                const active = viewMode === mode;
                return (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={active}
                    onClick={() => {
                      setViewMode(mode);
                      if (mode === "orbital") {
                        setStage("ring");
                        requestAnimationFrame(() => alignOrbitalSection());
                      }
                    }}
                    className={cn(
                      "relative rounded-pill px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors",
                      active ? "text-accent-fg" : "text-fg-muted hover:text-fg",
                    )}
                  >
                    {active && (
                      <motion.span
                        layoutId="runway-view-pill"
                        transition={animationConfig.spring.pill}
                        aria-hidden="true"
                        className="absolute inset-0 rounded-pill bg-accent"
                      />
                    )}
                    <span className="relative z-10">{mode}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <div
        className={cn(
          isPinnedOrbital
            ? "w-full flex-1"
            : "w-full px-4 sm:px-8 lg:px-12 mt-8",
        )}
      >
        {prefersReducedMotion ? (
          <Grid cols={4}>
            {looks.map((look) => (
              <AppLink
                key={look.id}
                href={look.href}
                className="group block"
              >
                <MediaFrame ratio="4/5" className="rounded-2xl bg-surface">
                  <AppImage
                    src={look.image.src}
                    alt={look.image.alt}
                    fill
                    sizes="(max-width: 768px) 100vw, 25vw"
                  />
                </MediaFrame>
                <div className="pt-3">
                  <h3 className="font-serif text-lg font-medium text-fg">
                    {look.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                    {look.caption}
                  </p>
                </div>
              </AppLink>
            ))}
          </Grid>
        ) : isDesktop && viewMode === "orbital" ? (
          /* Desktop Full-Bleed Infinite Wheel-Driven Orbital Ring -> Half-Wheel Arc -> Open Panel */
          <div
            ref={orbitalStageRef}
            className="relative h-[calc(100vh-4.5rem)] min-h-[580px] w-full overflow-hidden bg-bg/60"
          >
            {stage === "ring" && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
              >
                <span className="font-sans text-[12rem] font-extrabold uppercase leading-none tracking-tighter text-fg/[0.025] xl:text-[16rem]">
                  OMNI
                </span>
              </div>
            )}

            {/* Full-scale circular hairline ring driven by GPU spring + wide half-circle zoom */}
            <motion.div
              aria-hidden="true"
              animate={
                stage === "ring"
                  ? {
                      scale: 1,
                      x: 0,
                      opacity: 1,
                    }
                  : {
                      scale: 1,
                      x: arcCenterX,
                      opacity: stage === "open" ? 0.22 : 0.72,
                    }
              }
              transition={{
                duration: animationConfig.duration.curtain,
                ease: animationConfig.ease.editorial,
              }}
              style={
                stage === "ring"
                  ? {
                      rotate: smoothWheelDeg,
                      width: ringDiameter,
                      height: ringDiameter,
                    }
                  : {
                      rotate: smoothArcDeg,
                      width: arcRadius * 2,
                      height: arcRadius * 2,
                    }
              }
              className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-pill border border-border-strong/55"
            />

            <AnimatePresence>
              {stage === "open" && (
                <motion.div
                  aria-hidden="true"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: animationConfig.duration.base }}
                  className="pointer-events-none absolute inset-0 z-10 bg-bg/88 backdrop-blur-[2px]"
                />
              )}
            </AnimatePresence>

            {stage === "ring" && (() => {
              const hoveredLook =
                hoveredIndex !== null ? looks[hoveredIndex] : undefined;
              const hoveredProduct = hoveredLook
                ? productBySlug.get(extractSlug(hoveredLook.href))
                : undefined;
              return (
                <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 w-64 -translate-x-1/2 -translate-y-1/2 text-center">
                  <AnimatePresence mode="wait">
                    {hoveredLook ? (
                      <motion.div
                        key={hoveredLook.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{
                          duration: 0.42,
                          ease: animationConfig.ease.editorial,
                        }}
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fg-muted">
                          {hoveredProduct
                            ? formatMoney(hoveredProduct.basePrice.amountMinor, {
                                currency: hoveredProduct.basePrice.currency,
                              })
                            : "Studio Piece"}
                        </p>
                        <p className="mt-1.5 font-sans text-xl font-semibold tracking-tight text-fg">
                          {hoveredProduct?.name ?? hoveredLook.title}
                        </p>
                        <p className="mt-1 text-xs text-fg-muted">
                          Click to inspect →
                        </p>
                      </motion.div>
                    ) : (
                      <motion.div
                        key="orbital-idle"
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{
                          duration: 0.42,
                          ease: animationConfig.ease.editorial,
                        }}
                      >
                        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fg-muted">
                          Orbital Showcase · {looks.length} Pieces
                        </p>
                        <p className="mt-1.5 font-sans text-lg font-medium tracking-tight text-fg">
                          Scroll to spin · Click to inspect
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })()}

            {stage !== "ring" && (
              <div className="absolute top-4 left-4 z-30 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStage("ring")}
                  className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong bg-surface-elevated/95 px-3.5 py-1.5 text-xs font-medium uppercase tracking-wider text-fg shadow-sm backdrop-blur-sm transition-colors hover:border-fg"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Orbital Ring</span>
                </button>
              </div>
            )}

            {/* Upright crisp orbital/arc look items (GPU-driven full 6-product ring & wide arc spinner) */}
            {looks.map((look, index) => {
              const matchedProduct = productBySlug.get(extractSlug(look.href));
              const secondaryImg = matchedProduct?.media.find(
                (m) => m.type === "image" && m.src !== look.image.src,
              );
              const isSelected = index === activeIndex;
              const isHovered = hoveredIndex === index;

              const baseAngleDeg = (index - activeIndex) * (360 / looks.length);
              const arcBaseAngleDeg =
                (index - arcAnchorIndex) * (360 / looks.length);

              const displaySrc =
                stage === "open" && isSelected && activeInspectImage
                  ? activeInspectImage.src
                  : isHovered && secondaryImg
                    ? secondaryImg.src
                    : look.image.src;

              return (
                <OrbitalLookItem
                  key={look.id}
                  look={look}
                  displaySrc={displaySrc}
                  stage={stage}
                  baseAngleDeg={baseAngleDeg}
                  arcBaseAngleDeg={arcBaseAngleDeg}
                  orbitRadius={orbitRadius}
                  arcRadius={arcRadius}
                  arcCenterX={arcCenterX}
                  ringItemSize={ringItemSize}
                  smoothWheelDeg={smoothWheelDeg}
                  smoothArcDeg={smoothArcDeg}
                  isSelected={isSelected}
                  isHovered={isHovered}
                  focalRef={focalCardRef}
                  onHoverStart={() => setHoveredIndex(index)}
                  onHoverEnd={() => setHoveredIndex(null)}
                  onClick={() => {
                    if (stage === "ring") {
                      selectLookDesktop(index, "arc");
                    } else if (!isSelected) {
                      selectLookDesktop(index, "arc");
                    } else {
                      setStage(stage === "open" ? "arc" : "open");
                    }
                  }}
                />
              );
            })}

            {/* Focal Thumbnail Switcher when stage === "open" (under right-sided focal product) */}
            <AnimatePresence>
              {stage === "open" && activeProductImages.length > 1 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  transition={{
                    duration: animationConfig.duration.base,
                    ease: animationConfig.ease.editorial,
                  }}
                  className="absolute bottom-5 left-1/2 z-30 flex -translate-x-[220px] gap-2 rounded-xl border border-border bg-surface-elevated/95 p-1.5 shadow-md backdrop-blur-sm"
                >
                  {activeProductImages.slice(0, 4).map((mediaItem) => {
                    const isCurrent = activeInspectImage?.src === mediaItem.src;
                    return (
                      <button
                        key={mediaItem.id}
                        type="button"
                        aria-label={`Preview ${mediaItem.alt}`}
                        onClick={() => {
                          if (!activeProduct) return;
                          setOverrideMediaByProduct((prev) => ({
                            ...prev,
                            [activeProduct.id]: mediaItem.id,
                          }));
                          const matchingVariants = activeProduct.variants.filter(
                            (v) => v.mediaId === mediaItem.id,
                          );
                          const bestVariant =
                            matchingVariants.find(
                              (v) =>
                                v.available &&
                                v.optionValueIds.size === activeSelection.size,
                            ) ??
                            matchingVariants.find((v) => v.available) ??
                            matchingVariants[0];
                          if (bestVariant) {
                            setSelectionByProduct((prev) => ({
                              ...prev,
                              [activeProduct.id]: {
                                ...activeSelection,
                                ...bestVariant.optionValueIds,
                              },
                            }));
                          }
                        }}
                        className={cn(
                          "relative h-12 w-10 overflow-hidden rounded-md border transition-opacity",
                          isCurrent
                            ? "border-accent opacity-100 ring-1 ring-accent"
                            : "border-border opacity-70 hover:opacity-100",
                        )}
                      >
                        <AppImage
                          src={mediaItem.src}
                          alt={mediaItem.alt}
                          fill
                          sizes="48px"
                        />
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Left-Hand Floating Dark Preview Card -> Smooth Open Panel */}
            <AnimatePresence mode="wait">
              {stage === "arc" && activeLook && (
                <motion.div
                  key={`arc-card-${activeLook.id}`}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{
                    duration: animationConfig.duration.base,
                    ease: animationConfig.ease.editorial,
                  }}
                  className="absolute top-1/2 left-[calc(50%+96px)] z-30 w-[min(395px,40vw)] -translate-y-1/2 rounded-2xl border border-white/15 bg-[#0a0a0a] p-4 text-white shadow-2xl backdrop-blur-md"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-fg/65">
                        {String(activeIndex + 1).padStart(2, "0")} /{" "}
                        {String(looks.length).padStart(2, "0")}
                      </p>
                      <h3 className="mt-1 truncate font-sans text-lg font-semibold tracking-tight text-white">
                        {activeProduct?.name ?? activeLook.title}
                      </h3>
                      <p className="mt-0.5 font-mono text-xs text-accent-fg/80 tabular-nums">
                        {activePrice
                          ? formatMoney(activePrice.price.amountMinor, {
                              currency: activePrice.price.currency,
                            })
                          : activeLook.caption}
                      </p>
                      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-accent-fg/70">
                        {activeLook.caption}
                      </p>
                    </div>

                    <div className="relative h-24 w-20 shrink-0 overflow-hidden rounded-lg bg-surface">
                      <AppImage
                        src={activeLook.image.src}
                        alt={activeLook.image.alt}
                        fill
                        sizes="80px"
                      />
                      <button
                        type="button"
                        onClick={() => setStage("open")}
                        className="absolute inset-x-1.5 bottom-1.5 rounded-pill bg-accent px-2.5 py-1 text-center text-[10px] font-medium uppercase tracking-wider text-accent-fg shadow-md transition-opacity hover:opacity-90"
                      >
                        Open
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {stage === "open" && activeLook && (
                <motion.div
                  key={`open-panel-${activeLook.id}`}
                  initial={{ opacity: 0, y: 18, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 14, scale: 0.985 }}
                  transition={{
                    duration: animationConfig.duration.base,
                    ease: animationConfig.ease.editorial,
                  }}
                  data-quick-inspect-panel="true"
                  className="absolute top-1/2 left-[calc(50%+96px)] z-30 flex max-h-[calc(100%-3rem)] w-[min(420px,42vw)] -translate-y-1/2 flex-col justify-between overflow-y-auto rounded-2xl border border-white/15 bg-[#0a0a0a] p-5 text-white shadow-2xl backdrop-blur-md"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-fg/65">
                          Quick Inspect · {activeLook.title}
                        </p>
                        <h3 className="mt-1 font-sans text-2xl font-semibold tracking-tight text-white">
                          {activeProduct?.name ?? activeLook.title}
                        </h3>
                        {activePrice && (
                          <p className="mt-1 font-mono text-base font-medium text-accent-fg tabular-nums">
                            {formatMoney(activePrice.price.amountMinor, {
                              currency: activePrice.price.currency,
                            })}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setStage("arc")}
                        className="shrink-0 rounded-pill bg-bg px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-fg transition-opacity hover:opacity-90"
                      >
                        Close
                      </button>
                    </div>

                    <p className="mt-4 text-xs leading-relaxed text-accent-fg/80">
                      {activeProduct?.description ?? activeLook.caption}
                    </p>

                    {activeProduct && activeProduct.optionGroups.length > 0 && (
                      <div className="mt-5 border-t border-accent-fg/15 pt-5">
                        <VariantSelector
                          product={activeProduct}
                          selection={activeSelection}
                          onSelectOption={handleSelectOption}
                          layoutScope="runway-open-desktop"
                          inverse
                        />
                      </div>
                    )}

                    {activeProduct && activeProduct.attributes.length > 0 && (
                      <dl className="mt-5 divide-y divide-accent-fg/15 border-y border-accent-fg/15">
                        {activeProduct.attributes.slice(0, 3).map((attr) => (
                          <div
                            key={attr.label}
                            className="flex items-center justify-between py-2 font-mono text-[11px]"
                          >
                            <dt className="text-accent-fg/65">{attr.label}</dt>
                            <dd className="text-accent-fg">{attr.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                  </div>

                  <div className="mt-6 flex flex-col gap-2.5 pt-2">
                    {activeProduct && (
                      <Button
                        variant="secondary"
                        size="lg"
                        fullWidth
                        disabled={!isAvailable}
                        onClick={(e) => handleQuickAdd(e.currentTarget)}
                        className="bg-bg text-fg hover:bg-surface"
                      >
                        {!isAvailable ? (
                          "Unavailable"
                        ) : justAddedId === activeVariant?.id ? (
                          <>
                            <Check className="h-4 w-4" />
                            Added to Bag
                          </>
                        ) : (
                          "Add to Bag"
                        )}
                      </Button>
                    )}
                    <AppLink
                      href={activeLook.href}
                      className="inline-flex items-center justify-center gap-1.5 rounded-pill border border-accent-fg/25 py-2.5 text-xs font-medium uppercase tracking-wider text-accent-fg transition-colors hover:border-accent-fg"
                    >
                      <span>View Full Details</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </AppLink>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Bottom-Right Navigation Controls (Hero / Next Section) */}
            {stage !== "open" && (
              <div className="absolute right-5 bottom-5 z-30 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleGoToHero}
                  className="inline-flex items-center gap-1.5 rounded-pill border border-border bg-surface-elevated/90 px-3.5 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-fg-muted shadow-sm backdrop-blur-sm transition-colors hover:border-fg hover:text-fg"
                >
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Hero</span>
                </button>
                <button
                  type="button"
                  onClick={handleGoToNextSection}
                  className="inline-flex items-center gap-2 rounded-pill border border-border-strong bg-surface-elevated/95 px-4 py-2 font-mono text-[11px] font-medium uppercase tracking-wider text-fg shadow-sm backdrop-blur-sm transition-colors hover:border-fg hover:bg-accent hover:text-accent-fg"
                >
                  <span>Next Section</span>
                  <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        ) : (
          /* Desktop Grid Mode OR Mobile / Tablet Touch Arc Rail + Bottom Dark Preview Sheet */
          <div>
            {isDesktop && viewMode === "grid" ? (
              <Grid cols={3}>
                {looks.map((look, index) => {
                  const matchedProduct = productBySlug.get(extractSlug(look.href));
                  const secondaryImg = matchedProduct?.media.find(
                    (m) => m.type === "image" && m.src !== look.image.src,
                  );
                  return (
                    <div key={look.id} className="group">
                      <button
                        type="button"
                        onClick={() => {
                          setViewMode("orbital");
                          selectLookDesktop(index, "open");
                          requestAnimationFrame(() => alignOrbitalSection());
                        }}
                        className="relative block w-full overflow-hidden rounded-2xl bg-surface text-left"
                      >
                        <MediaFrame ratio="4/5" className="bg-surface">
                          <AppImage
                            src={look.image.src}
                            alt={look.image.alt}
                            fill
                            sizes="25vw"
                            className={cn(
                              "transition-transform duration-500 ease-out group-hover:scale-[1.02]",
                              secondaryImg &&
                                "transition-[transform,opacity] duration-400 ease-out group-hover:opacity-0",
                            )}
                          />
                          {secondaryImg && (
                            <AppImage
                              src={secondaryImg.src}
                              alt={secondaryImg.alt}
                              fill
                              sizes="25vw"
                              className="opacity-0 transition-[transform,opacity] duration-400 ease-out group-hover:scale-[1.02] group-hover:opacity-100"
                            />
                          )}
                        </MediaFrame>
                      </button>
                      <div className="flex items-end justify-between gap-2 pt-3">
                        <div className="min-w-0">
                          <h3 className="truncate font-serif text-lg font-medium text-fg">
                            {look.title}
                          </h3>
                          <p className="mt-1 line-clamp-1 text-xs text-fg-muted">
                            {look.caption}
                          </p>
                        </div>
                        <AppLink
                          href={look.href}
                          className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-fg underline-offset-4 hover:underline"
                        >
                          Open
                        </AppLink>
                      </div>
                    </div>
                  );
                })}
              </Grid>
            ) : (
              /* Mobile / Tablet Touch-Swipeable Look Rail + Bottom-Docked Dark Preview Sheet */
              <div className="space-y-4">
                <div
                  role="region"
                  aria-label="Lookbook swipe gallery"
                  className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
                >
                  {looks.map((look, index) => {
                    const isActive = index === activeIndex;
                    return (
                      <button
                        key={look.id}
                        type="button"
                        onClick={() => {
                          setActiveIndex(index);
                          setJustAddedId(null);
                        }}
                        className={cn(
                          "w-[72%] shrink-0 snap-center overflow-hidden rounded-2xl border bg-surface-elevated text-left transition-colors sm:w-[44%]",
                          isActive
                            ? "border-accent ring-1 ring-accent"
                            : "border-border/70 opacity-85",
                        )}
                      >
                        <MediaFrame ratio="4/5" className="bg-surface">
                          <AppImage
                            src={look.image.src}
                            alt={look.image.alt}
                            fill
                            sizes="(max-width: 640px) 75vw, 45vw"
                          />
                        </MediaFrame>
                        <div className="p-3">
                          <h3 className="truncate font-serif text-base font-medium text-fg">
                            {look.title}
                          </h3>
                          <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                            {look.caption}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                {activeLook && (
                  <div className="rounded-2xl bg-accent p-4 text-accent-fg shadow-lg">
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-fg/65">
                          {String(activeIndex + 1).padStart(2, "0")} /{" "}
                          {String(looks.length).padStart(2, "0")}
                        </p>
                        <h4 className="mt-0.5 truncate font-serif text-lg font-medium">
                          {activeProduct?.name ?? activeLook.title}
                        </h4>
                        {activePrice && (
                          <p className="font-mono text-xs text-accent-fg/80 tabular-nums">
                            {formatMoney(activePrice.price.amountMinor, {
                              currency: activePrice.price.currency,
                            })}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setMobileOpen((prev) => !prev)}
                        className="rounded-pill bg-bg px-4 py-1.5 text-xs font-medium uppercase tracking-wider text-fg"
                      >
                        {mobileOpen ? "Close" : "Open"}
                      </button>
                    </div>

                    <AnimatePresence initial={false}>
                      {mobileOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{
                            duration: animationConfig.duration.fast,
                            ease: animationConfig.ease.editorial,
                          }}
                          className="mt-4 space-y-4 border-t border-accent-fg/15 pt-4"
                        >
                          <p className="text-xs leading-relaxed text-accent-fg/80">
                            {activeProduct?.description ?? activeLook.caption}
                          </p>

                          {activeProduct && activeProduct.optionGroups.length > 0 && (
                            <VariantSelector
                              product={activeProduct}
                              selection={activeSelection}
                              onSelectOption={handleSelectOption}
                              layoutScope="runway-open-mobile"
                              inverse
                            />
                          )}

                          <div className="flex flex-col gap-2">
                            {activeProduct && (
                              <Button
                                variant="secondary"
                                size="md"
                                fullWidth
                                disabled={!isAvailable}
                                onClick={(e) => handleQuickAdd(e.currentTarget)}
                                className="bg-bg text-fg hover:bg-surface"
                              >
                                {!isAvailable ? (
                                  "Unavailable"
                                ) : justAddedId === activeVariant?.id ? (
                                  <>
                                    <Check className="h-4 w-4" />
                                    Added to Bag
                                  </>
                                ) : (
                                  "Add to Bag"
                                )}
                              </Button>
                            )}
                            <AppLink
                              href={activeLook.href}
                              className="inline-flex items-center justify-center gap-1 rounded-pill border border-accent-fg/25 py-2 text-xs font-medium uppercase tracking-wider text-accent-fg"
                            >
                              <span>View Full Details</span>
                              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </AppLink>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
      </div>
      </div>
    </Section>
  );
}
