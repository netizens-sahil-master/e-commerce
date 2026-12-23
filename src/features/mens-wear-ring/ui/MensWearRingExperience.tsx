"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import {
  DEFAULT_MENS_RING_INDEX,
  type MensWearCategoryLook,
} from "@/data/mens-wear/mens-wear.data";
import { animationConfig } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink } from "@/shared/ui";

export interface MensWearRingExperienceProps {
  looks: MensWearCategoryLook[];
}

const ORBIT_VIEWBOX_WIDTH = 1000;
const ORBIT_VIEWBOX_HEIGHT = 320;
const ORBIT_CX = 500;
const ORBIT_CY = 160;
const ORBIT_RX = 375;
const ORBIT_RY = 92;

const ORBIT_GEOMETRY = {
  desktop: { radiusX: 360, radiusY: 86, cardWidth: 252, cardHeight: 360 },
  tablet: { radiusX: 235, radiusY: 64, cardWidth: 200, cardHeight: 286 },
  mobile: { radiusX: 128, radiusY: 44, cardWidth: 156, cardHeight: 226 },
} as const;

interface DragSession {
  pointerId: number;
  startX: number;
  startRot: number;
}

function normalizeIndex(raw: number, length: number): number {
  return ((raw % length) + length) % length;
}

interface OrbitNodeProps {
  look: MensWearCategoryLook;
  index: number;
  total: number;
  activeIndex: number;
  isInitiallyActive: boolean;
  smoothRotationDeg: MotionValue<number>;
  radiusX: number;
  radiusY: number;
  cardWidth: number;
  cardHeight: number;
  onSelect: () => void;
  onOpenCategory: () => void;
}

function OrbitModelNode({
  look,
  index,
  total,
  activeIndex,
  isInitiallyActive,
  smoothRotationDeg,
  radiusX,
  radiusY,
  cardWidth,
  cardHeight,
  onSelect,
  onOpenCategory,
}: OrbitNodeProps) {
  const stepDeg = 360 / total;
  // Base angle placed so index 0 sits at 90deg (6 o'clock front foreground),
  // with index + 1 on the right (45deg) and index - 1 on the left (135deg).
  const baseAngleDeg = 90 - index * stepDeg;
  const isActive = index === activeIndex;

  // Map orbital angle to 3D perspective depth:
  // sin(rad) = +1 at front foreground (90°), -1 at far back (270°)
  const x = useTransform(smoothRotationDeg, (rot) => {
    const rad = ((baseAngleDeg + rot) * Math.PI) / 180;
    return Math.cos(rad) * radiusX;
  });

  const y = useTransform(smoothRotationDeg, (rot) => {
    const rad = ((baseAngleDeg + rot) * Math.PI) / 180;
    const depth = Math.sin(rad); // -1 back, +1 front
    const pedestalDrop = depth > 0.75 ? ((depth - 0.75) / 0.25) * 18 : 0;
    return depth * radiusY - 46 + pedestalDrop;
  });

  const scale = useTransform(smoothRotationDeg, (rot) => {
    const rad = ((baseAngleDeg + rot) * Math.PI) / 180;
    const depth = (Math.sin(rad) + 1) / 2; // 0 far back, 1 front
    return 0.44 + depth * 0.62;
  });

  const opacity = useTransform(smoothRotationDeg, (rot) => {
    const rad = ((baseAngleDeg + rot) * Math.PI) / 180;
    const depth = (Math.sin(rad) + 1) / 2;
    return 0.24 + depth * 0.76;
  });

  const zIndex = useTransform(smoothRotationDeg, (rot) => {
    const rad = ((baseAngleDeg + rot) * Math.PI) / 180;
    const depth = (Math.sin(rad) + 1) / 2;
    return Math.round(depth * 100);
  });

  return (
    <motion.div
      style={{
        x,
        y,
        scale,
        opacity,
        zIndex,
        width: cardWidth,
        height: cardHeight,
      }}
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 will-change-transform"
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          if (isActive) {
            onOpenCategory();
          } else {
            onSelect();
          }
        }}
        aria-label={
          isActive
            ? `Explore ${look.categoryName}`
            : `Bring ${look.categoryName} to front`
        }
        className="group relative flex h-full w-full cursor-pointer flex-col items-center justify-end border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-fg"
      >
        {/* Category Visual Frame */}
        <div
          className={cn(
            "relative h-full w-full overflow-hidden transition-shadow duration-500",
            look.imageFit === "cover"
              ? "rounded-xl border border-fg/12 bg-surface shadow-[0_24px_50px_rgba(22,21,19,0.14)]"
              : "bg-transparent",
            isActive &&
              look.imageFit === "cover" &&
              "border-fg/25 shadow-[0_32px_68px_rgba(22,21,19,0.2)]",
          )}
        >
          <AppImage
            src={look.imageSrc}
            alt={look.imageAlt}
            fill
            sizes="(max-width: 768px) 220px, 320px"
            priority={isInitiallyActive}
            className={cn(
              "transition-transform duration-700 ease-out",
              look.imageFit === "cover"
                ? "object-cover object-top group-hover:scale-[1.03]"
                : "object-contain object-bottom drop-shadow-[0_22px_28px_rgba(22,21,19,0.18)] group-hover:scale-[1.03]",
            )}
          />
        </div>

        {/* Minimal Label under Background Categories */}
        {!isActive && (
          <span className="pointer-events-none mt-2 whitespace-nowrap rounded-full border border-fg/14 bg-bg/90 px-2.5 py-0.5 font-mono text-[9px] font-medium tracking-[0.14em] text-fg/80 uppercase backdrop-blur-xs">
            {look.categoryName}
          </span>
        )}
      </button>
    </motion.div>
  );
}

/**
 * Interactive orbital ring showcasing Men's Wear styles.
 * Drag/swipe or use arrow controls to rotate; select the active style
 * to browse its full collection.
 */
export function MensWearRingExperience({ looks }: MensWearRingExperienceProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const isTablet = useMediaQuery("(min-width: 768px)");

  const total = looks.length;
  const safeTotal = Math.max(total, 1);
  const stepDeg = 360 / safeTotal;
  const initialIndex = Math.min(DEFAULT_MENS_RING_INDEX, safeTotal - 1);

  const [activeIndex, setActiveIndex] = useState(initialIndex);
  const [isDragging, setIsDragging] = useState(false);

  const rotationTarget = useMotionValue(initialIndex * stepDeg);
  const smoothRotation = useSpring(
    rotationTarget,
    prefersReducedMotion
      ? animationConfig.mensWearRing.reducedSpring
      : animationConfig.mensWearRing.spring,
  );

  const dragStartRef = useRef<DragSession | null>(null);

  const activeLook = looks[activeIndex] ?? looks[0];

  const rotateToIndex = useCallback(
    (targetIdx: number) => {
      if (total === 0) return;
      const normalized = normalizeIndex(targetIdx, total);
      const currentRot = rotationTarget.get();
      const desiredMod = normalized * stepDeg;
      // Find shortest angular delta for smooth continuous rotation
      let delta = (((desiredMod - currentRot) % 360) + 540) % 360 - 180;
      if (delta === -180) delta = 180;
      rotationTarget.set(currentRot + delta);
      setActiveIndex(normalized);
    },
    [rotationTarget, stepDeg, total],
  );

  const handlePrev = useCallback(() => {
    rotateToIndex(activeIndex - 1);
  }, [activeIndex, rotateToIndex]);

  const handleNext = useCallback(() => {
    rotateToIndex(activeIndex + 1);
  }, [activeIndex, rotateToIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable)
      ) {
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleNext, handlePrev]);

  // Pointer Drag to Rotate
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartRef.current) return;
    if ((e.target as HTMLElement).closest("button, a")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    dragStartRef.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startRot: rotationTarget.get(),
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    const dx = e.clientX - drag.startX;
    const sensitivity = isDesktop ? 0.28 : 0.42;
    const nextRot = drag.startRot - dx * sensitivity;
    rotationTarget.set(nextRot);

    const snappedIdx = normalizeIndex(Math.round(nextRot / stepDeg), total);
    if (snappedIdx !== activeIndex) {
      setActiveIndex(snappedIdx);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const drag = dragStartRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    const currentRot = rotationTarget.get();
    const snappedIdx = normalizeIndex(Math.round(currentRot / stepDeg), total);
    const snappedRot = Math.round(currentRot / stepDeg) * stepDeg;
    rotationTarget.set(snappedRot);
    setActiveIndex(snappedIdx);
    dragStartRef.current = null;
    setIsDragging(false);
  };

  // Responsive ellipse geometry
  const { radiusX, radiusY, cardWidth, cardHeight } = isDesktop
    ? ORBIT_GEOMETRY.desktop
    : isTablet
      ? ORBIT_GEOMETRY.tablet
      : ORBIT_GEOMETRY.mobile;

  if (total === 0 || !activeLook) {
    return null;
  }

  return (
    <section
      aria-label="Men's Wear Collections"
      className="relative min-h-screen w-full overflow-x-clip bg-bg pt-20 pb-16 text-fg sm:pt-24"
    >
      {/* Top Editorial Header */}
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col gap-6 border-b border-fg/12 pb-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-[11px] font-medium tracking-[0.2em] text-fg-muted uppercase">
              MEN&apos;S WEAR // COLLECTIONS
            </p>
            <h1 className="mt-2 text-[clamp(2.4rem,5.2vw,4.5rem)] leading-[0.94] font-semibold tracking-[-0.04em] text-fg">
              MEN&apos;S WARDROBE.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-[15px]">
              Browse every silhouette across our menswear range — drag or step
              through to discover each style.
            </p>
          </div>

          {/* Right-aligned minimal navigation controls */}
          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <button
              type="button"
              onClick={handlePrev}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-fg/20 bg-surface-elevated/75 px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-fg uppercase backdrop-blur-xs transition-colors hover:border-fg hover:bg-fg hover:text-bg"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous</span>
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-accent bg-accent px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-accent-fg uppercase transition-colors hover:bg-accent/90"
            >
              <span>Next</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Central Interactive Orbital Stage */}
      <div className="relative mx-auto mt-4 max-w-[1440px] px-4 sm:px-6 lg:px-10">
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          style={{ perspective: "1200px" }}
          className={cn(
            "relative flex h-[390px] w-full select-none items-center justify-center touch-pan-y sm:h-[480px] lg:h-[600px]",
            isDragging ? "cursor-grabbing" : "cursor-grab",
          )}
        >
          {/* Ambient Daylight Radial Wash */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_50%_at_50%_58%,rgba(255,255,255,0.88)_0%,color-mix(in_srgb,var(--color-bg)_0%,transparent)_72%)]"
          />

          {/* Orbital Floor Track (single middle dotted ellipse + tracking nodes) */}
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${ORBIT_VIEWBOX_WIDTH} ${ORBIT_VIEWBOX_HEIGHT}`}
            className="pointer-events-none absolute bottom-[34px] left-1/2 w-[96%] max-w-[1020px] -translate-x-1/2 overflow-visible sm:bottom-[46px] lg:bottom-[58px]"
          >
            <ellipse
              cx={ORBIT_CX}
              cy={ORBIT_CY}
              rx={ORBIT_RX}
              ry={ORBIT_RY}
              fill="none"
              stroke="var(--color-fg)"
              strokeOpacity="0.28"
              strokeWidth="1.2"
              strokeDasharray="4 7"
            />

            {looks.map((look, i) => {
              const rad = ((90 - (i - activeIndex) * stepDeg) * Math.PI) / 180;
              const nx = ORBIT_CX + Math.cos(rad) * ORBIT_RX;
              const ny = ORBIT_CY + Math.sin(rad) * ORBIT_RY;
              const isFront = i === activeIndex;
              return (
                <circle
                  key={look.id}
                  cx={nx}
                  cy={ny}
                  r={isFront ? 6 : 3.5}
                  fill={isFront ? "var(--color-fg)" : "var(--color-bg)"}
                  stroke="var(--color-fg)"
                  strokeWidth={isFront ? 1.5 : 1}
                  opacity={isFront ? 0.9 : 0.45}
                />
              );
            })}
          </svg>

          {/* Illuminated Circular Concrete Low Pedestal */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[30px] left-1/2 z-[15] -translate-x-1/2 sm:bottom-[42px] lg:bottom-[54px]"
          >
            {/* Floor contact glow */}
            <div className="h-[74px] w-[230px] rounded-[100%] bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.95)_0%,rgba(22,21,19,0.08)_60%,transparent_78%)] sm:h-[88px] sm:w-[290px] lg:h-[104px] lg:w-[340px]" />
            {/* Pedestal bevel side */}
            <div className="absolute top-[22px] left-1/2 h-[26px] w-[176px] -translate-x-1/2 rounded-b-[100%] border-x border-b border-fg/14 bg-gradient-to-b from-border-strong to-surface shadow-[0_18px_36px_rgba(22,21,19,0.16)] sm:top-[26px] sm:h-[30px] sm:w-[228px] lg:top-[30px] lg:h-[34px] lg:w-[272px]" />
            {/* Pedestal top surface */}
            <div className="absolute top-[10px] left-1/2 h-[34px] w-[176px] -translate-x-1/2 rounded-[100%] border border-surface-elevated/80 bg-[radial-gradient(ellipse_at_50%_35%,var(--color-surface-elevated)_0%,var(--color-surface)_65%,var(--color-border-strong)_100%)] shadow-[inset_0_1px_12px_rgba(255,255,255,0.9)] sm:top-[12px] sm:h-[40px] sm:w-[228px] lg:top-[14px] lg:h-[46px] lg:w-[272px]" />
          </div>

          {/* Orbiting Category Silhouettes */}
          <div className="relative h-full w-full">
            {looks.map((look, index) => (
              <OrbitModelNode
                key={look.id}
                look={look}
                index={index}
                total={total}
                activeIndex={activeIndex}
                isInitiallyActive={index === initialIndex}
                smoothRotationDeg={smoothRotation}
                radiusX={radiusX}
                radiusY={radiusY}
                cardWidth={cardWidth}
                cardHeight={cardHeight}
                onSelect={() => rotateToIndex(index)}
                onOpenCategory={() => router.push(look.href)}
              />
            ))}
          </div>

          {/* Drag Hint Label */}
          <p
            aria-hidden="true"
            className="pointer-events-none absolute bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap font-mono text-[10px] tracking-[0.2em] text-fg-muted uppercase"
          >
            ← Drag to Rotate →
          </p>
        </div>

        {/* Active Style Caption */}
        <div
          aria-live="polite"
          aria-atomic="true"
          className="mx-auto mt-8 flex max-w-xl flex-col items-center text-center"
        >
          <AnimatePresence mode="wait">
            <motion.div
              key={activeLook.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{
                duration: animationConfig.duration.base,
                ease: animationConfig.ease.editorial,
              }}
              className="flex flex-col items-center"
            >
              <h2 className="text-2xl font-semibold tracking-[-0.03em] text-fg sm:text-3xl">
                {activeLook.categoryName}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {activeLook.description}
              </p>
              <AppLink
                href={activeLook.href}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-fg/25 bg-transparent px-5 py-2.5 font-mono text-[11px] font-medium tracking-[0.14em] text-fg uppercase transition-colors hover:border-fg hover:bg-fg hover:text-bg"
              >
                <span>Explore {activeLook.categoryName}</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </AppLink>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
