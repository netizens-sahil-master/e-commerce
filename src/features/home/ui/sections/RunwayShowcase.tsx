"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp } from "lucide-react";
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
import { AppImage, AppLink, Grid, MediaFrame, Section } from "@/shared/ui";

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
  const skipAutoAlignRef = useRef(false);
  const skipAutoAlignTimerRef = useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );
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
      event.preventDefault();
      wheelSpinTarget.set(wheelSpinTarget.get() + event.deltaY * 0.22);
    };

    el.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", handleWheel);
    };
  }, [isDesktop, prefersReducedMotion, viewMode, wheelSpinTarget]);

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

  const isPinnedOrbital =
    isDesktop && viewMode === "orbital" && !prefersReducedMotion;

  useEffect(() => {
    const el = orbitalStageRef.current;
    if (!el || !isPinnedOrbital) {
      document.documentElement.classList.remove("orbital-focus");
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;

        if (entry.intersectionRatio >= 0.35 && !skipAutoAlignRef.current) {
          const sectionEl = document.getElementById(config.id);
          if (
            sectionEl &&
            Math.abs(sectionEl.getBoundingClientRect().top) > 10
          ) {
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
        isPinnedOrbital
          ? "scroll-mt-0 lg:h-screen lg:overflow-hidden lg:py-0"
          : "scroll-mt-20",
      )}
    >
      <div className={cn(isPinnedOrbital && "lg:h-screen")}>
        <div
          className={cn(
            isPinnedOrbital &&
              "lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-full lg:flex-col lg:overflow-hidden",
          )}
        >
          <div
            className={cn(
              isPinnedOrbital
                ? "relative z-30 mx-auto flex w-full items-center justify-between bg-bg/80 px-6 pt-5 pb-2 backdrop-blur-md lg:px-10"
                : "mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8",
            )}
          >
            {!isPinnedOrbital && <HairlineRule className="mb-8" />}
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
                          setViewMode(mode);
                          if (mode === "orbital") {
                            requestAnimationFrame(() => alignOrbitalSection());
                          }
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
              isPinnedOrbital
                ? "flex min-h-0 w-full flex-1 flex-col"
                : "mt-8 w-full px-4 sm:px-8 lg:px-12",
            )}
          >
            {prefersReducedMotion ? (
              <Grid cols={3}>
                {looks.map((category) => (
                  <AppLink
                    key={category.id}
                    href={category.href}
                    className="group block"
                  >
                    <MediaFrame ratio="4/5" className="rounded-2xl bg-surface">
                      <AppImage
                        src={category.image.src}
                        alt={category.image.alt}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                    </MediaFrame>
                    <div className="pt-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
                        {category.departmentTag}
                      </p>
                      <h3 className="mt-1 font-serif text-lg font-medium text-fg">
                        {category.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                        {category.caption}
                      </p>
                    </div>
                  </AppLink>
                ))}
              </Grid>
            ) : isDesktop && viewMode === "orbital" ? (
              <div
                ref={orbitalStageRef}
                className="relative min-h-0 w-full flex-1 overflow-x-clip overflow-y-visible bg-bg/60"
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
                  const baseAngleDeg = index * (360 / looks.length);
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

                {/* Bottom-Right Navigation Controls */}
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
              </div>
            ) : isDesktop && viewMode === "grid" ? (
              <Grid cols={3}>
                {looks.map((category) => (
                  <AppLink
                    key={category.id}
                    href={category.href}
                    className="group block"
                  >
                    <MediaFrame
                      ratio="4/5"
                      className="overflow-hidden rounded-2xl bg-surface"
                    >
                      <AppImage
                        src={category.image.src}
                        alt={category.image.alt}
                        fill
                        sizes="33vw"
                        className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </MediaFrame>
                    <div className="flex items-end justify-between gap-2 pt-3">
                      <div className="min-w-0">
                        <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
                          {category.departmentTag}
                        </p>
                        <h3 className="mt-0.5 truncate font-serif text-lg font-medium text-fg">
                          {category.title}
                        </h3>
                        <p className="mt-1 line-clamp-1 text-xs text-fg-muted">
                          {category.caption}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] uppercase tracking-wider text-fg underline-offset-4 group-hover:underline">
                        Open Rail
                      </span>
                    </div>
                  </AppLink>
                ))}
              </Grid>
            ) : (
              /* Mobile / Tablet Touch-Swipeable Category Rail */
              <div
                role="region"
                aria-label="Category swipe gallery"
                className="flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2"
              >
                {looks.map((category) => (
                  <AppLink
                    key={category.id}
                    href={category.href}
                    className="w-[72%] shrink-0 snap-center overflow-hidden rounded-2xl border border-border/70 bg-surface-elevated text-left transition-colors hover:border-accent sm:w-[44%]"
                  >
                    <MediaFrame ratio="4/5" className="bg-surface">
                      <AppImage
                        src={category.image.src}
                        alt={category.image.alt}
                        fill
                        sizes="(max-width: 640px) 75vw, 45vw"
                      />
                    </MediaFrame>
                    <div className="p-3">
                      <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-fg-muted">
                        {category.departmentTag}
                      </p>
                      <h3 className="mt-0.5 truncate font-serif text-base font-medium text-fg">
                        {category.title}
                      </h3>
                      <p className="mt-0.5 line-clamp-1 text-xs text-fg-muted">
                        {category.tagline}
                      </p>
                    </div>
                  </AppLink>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Section>
  );
}
