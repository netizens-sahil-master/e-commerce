"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { EditorialLook } from "@/data/looks/looks.data";
import type { Product } from "@/entities/product/model/product.types";
import type { RunwayShowcaseConfig } from "@/features/home/model/homepage.types";
import { animationConfig, HairlineRule } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage, Section } from "@/shared/ui";
import { CategoryExpandableCarousel } from "./CategoryExpandableCarousel";

export interface RunwayShowcaseProps {
  config: RunwayShowcaseConfig;
  looks: EditorialLook[];
  products?: Product[];
}

type RunwayViewMode = "orbital" | "grid";

interface OrbitalCategoryItemProps {
  category: EditorialLook;
  baseAngleDeg: number;
  orbitRadius: number;
  ringItemSize: number;
  smoothWheelDeg: MotionValue<number>;
  isHovered: boolean;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  onClick: () => void;
}

function OrbitalCategoryItem({
  category,
  baseAngleDeg,
  orbitRadius,
  ringItemSize,
  smoothWheelDeg,
  isHovered,
  onHoverStart,
  onHoverEnd,
  onClick,
}: OrbitalCategoryItemProps) {
  const ringX = useTransform(
    smoothWheelDeg,
    (deg) => Math.cos(((baseAngleDeg + deg) * Math.PI) / 180) * orbitRadius,
  );
  const ringY = useTransform(
    smoothWheelDeg,
    (deg) => Math.sin(((baseAngleDeg + deg) * Math.PI) / 180) * orbitRadius,
  );

  return (
    <motion.button
      type="button"
      aria-label={`Open ${category.title} hang rail`}
      onMouseEnter={onHoverStart}
      onMouseLeave={onHoverEnd}
      onClick={onClick}
      animate={{ scale: isHovered ? 1.08 : 1, opacity: 1 }}
      transition={{
        duration: animationConfig.duration.base,
        ease: animationConfig.ease.editorial,
      }}
      style={{
        x: ringX,
        y: ringY,
        width: ringItemSize,
        height: ringItemSize,
        zIndex: isHovered ? 25 : 12,
      }}
      className="group absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 cursor-pointer border-0 bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
    >
      <div className="relative h-full w-full">
        <div className="relative h-full w-full overflow-hidden rounded-full border border-border-strong/45 bg-surface shadow-[0_14px_26px_rgba(20,20,18,0.14)] transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105">
          <AppImage
            src={category.image.src}
            alt={category.image.alt}
            fill
            sizes="280px"
            className="object-cover"
          />
        </div>

        <span
          className={cn(
            "pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-pill border px-2.5 py-0.5 font-mono text-[10px] font-medium uppercase tracking-[0.16em] transition-colors duration-300",
            isHovered
              ? "border-accent bg-accent text-accent-fg shadow-sm"
              : "border-border/80 bg-surface-elevated/90 text-fg backdrop-blur-xs",
          )}
        >
          {category.title}
        </span>
      </div>
    </motion.button>
  );
}

/**
 * Interactive Main Category Wheel:
 * 60fps GPU wheel-driven category ring. Clicking any category navigates
 * directly to its Hang Rail collection page (/categories/[slug]).
 */
export function RunwayShowcase({ config, looks }: RunwayShowcaseProps) {
  const router = useRouter();
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const orbitalStageRef = useRef<HTMLDivElement>(null);
  const wheelSpinTarget = useMotionValue(0);

  const [viewMode, setViewMode] = useState<RunwayViewMode>("orbital");
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [stageSize, setStageSize] = useState<{ width: number; height: number }>(
    {
      width: 1280,
      height: 760,
    },
  );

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
  const ringItemSize = Math.round(ringDiameter * 0.2625);
  const orbitRadius = Math.round(ringDiameter / 2 - ringItemSize * 0.44 - 12);

  const smoothWheelDeg = useSpring(wheelSpinTarget, {
    stiffness: 52,
    damping: 22,
    mass: 0.95,
  });

  useEffect(() => {
    const el = orbitalStageRef.current;
    if (!el || prefersReducedMotion || !isDesktop || viewMode !== "orbital") {
      return;
    }

    const handleWheel = (event: WheelEvent) => {
      const rect = el.getBoundingClientRect();
      const centerX = rect.left + rect.width / 2;
      const centerY = rect.top + rect.height / 2;
      const dx = event.clientX - centerX;
      const dy = event.clientY - centerY;
      const outerRadius = ringDiameter / 2 + ringItemSize * 0.35;

      // Only capture wheel inside the circular spin wheel; outside scrolls the page normally.
      if (dx * dx + dy * dy <= outerRadius * outerRadius) {
        event.preventDefault();
        const maxStepDeg = 28;
        const maxLeadDeg = 110;
        const stepDeg = Math.max(
          -maxStepDeg,
          Math.min(maxStepDeg, event.deltaY * 0.22),
        );
        const currentSpringDeg = smoothWheelDeg.get();
        const nextTargetDeg = wheelSpinTarget.get() + stepDeg;
        const cappedTargetDeg = Math.max(
          currentSpringDeg - maxLeadDeg,
          Math.min(currentSpringDeg + maxLeadDeg, nextTargetDeg),
        );
        wheelSpinTarget.set(cappedTargetDeg);
      }
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [
    isDesktop,
    prefersReducedMotion,
    ringDiameter,
    ringItemSize,
    smoothWheelDeg,
    viewMode,
    wheelSpinTarget,
  ]);

  const isOrbitalDesktop =
    isDesktop && viewMode === "orbital" && !prefersReducedMotion;

  if (looks.length === 0) {
    return null;
  }

  return (
    <Section
      id={config.id}
      className="scroll-mt-20 overflow-x-clip bg-surface/40"
    >
      <div>
        <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
          <HairlineRule className="mb-8" />
          <div className="flex w-full flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0 max-w-xl">
              <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
                {config.eyebrow}
              </p>
              <p className="mt-1 truncate text-sm text-fg-muted">
                {config.subtitle}
              </p>
            </div>

            {isDesktop && !prefersReducedMotion && (
              <div
                role="group"
                aria-label="Category wheel layout mode"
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
                        setHoveredIndex(null);
                        setViewMode(mode);
                      }}
                      className={cn(
                        "relative rounded-pill px-4 py-1.5 text-xs font-medium uppercase tracking-wider transition-colors",
                        active
                          ? "text-accent-fg"
                          : "text-fg-muted hover:text-fg",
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
            isOrbitalDesktop
              ? "mt-6 w-full px-4 sm:px-8 lg:px-12"
              : "mt-8 w-full px-4 sm:px-8 lg:px-12",
          )}
        >
          {isOrbitalDesktop ? (
            <div
              ref={orbitalStageRef}
              className="relative h-[680px] w-full overflow-x-clip overflow-y-visible rounded-3xl bg-bg/60 xl:h-[760px]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 flex items-center justify-center select-none"
              >
                <span className="font-sans text-[12rem] font-extrabold uppercase leading-none tracking-tighter text-fg/[0.025] xl:text-[16rem]">
                  OMNI
                </span>
              </div>

              {/* Full-scale circular hairline ring driven by GPU spring */}
              <motion.div
                aria-hidden="true"
                style={{
                  rotate: smoothWheelDeg,
                  width: ringDiameter,
                  height: ringDiameter,
                }}
                className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-pill border border-border-strong/55"
              />

              {(() => {
                const hoveredCategory =
                  hoveredIndex !== null ? looks[hoveredIndex] : undefined;
                return (
                  <div className="pointer-events-none absolute top-1/2 left-1/2 z-10 w-64 -translate-x-1/2 -translate-y-1/2 text-center">
                    <AnimatePresence mode="wait">
                      {hoveredCategory ? (
                        <motion.div
                          key={hoveredCategory.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{
                            duration: 0.35,
                            ease: animationConfig.ease.editorial,
                          }}
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fg-muted">
                            {hoveredCategory.departmentTag}
                          </p>
                          <p className="mt-1.5 font-sans text-xl font-semibold tracking-tight text-fg">
                            {hoveredCategory.title}
                          </p>
                          <p className="mt-1 text-xs text-fg-muted">
                            {hoveredCategory.tagline} · Click to open rail →
                          </p>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="orbital-idle"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{
                            duration: 0.35,
                            ease: animationConfig.ease.editorial,
                          }}
                        >
                          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-fg-muted">
                            Category Wheel · {looks.length} Departments
                          </p>
                          <p className="mt-1.5 font-sans text-lg font-medium tracking-tight text-fg">
                            Scroll to spin · Click to open
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })()}

              {looks.map((category, index) => {
                const baseAngleDeg = index * (360 / looks.length) - 90;
                return (
                  <OrbitalCategoryItem
                    key={category.id}
                    category={category}
                    baseAngleDeg={baseAngleDeg}
                    orbitRadius={orbitRadius}
                    ringItemSize={ringItemSize}
                    smoothWheelDeg={smoothWheelDeg}
                    isHovered={hoveredIndex === index}
                    onHoverStart={() => setHoveredIndex(index)}
                    onHoverEnd={() => setHoveredIndex(null)}
                    onClick={() => router.push(category.href)}
                  />
                );
              })}
            </div>
          ) : (
            <CategoryExpandableCarousel categories={looks} />
          )}
        </div>
      </div>
    </Section>
  );
}
