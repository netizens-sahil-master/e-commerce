"use client";

import { useState } from "react";
import { ArrowUpRight, ChevronRight, Layers } from "lucide-react";
import { motion } from "motion/react";
import type { DepartmentHubConfig } from "@/data/departments/department-hub.data";
import { animationConfig } from "@/shared/animations";
import { ROUTES } from "@/shared/config/routes";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, Container, MediaFrame, Section } from "@/shared/ui";

export interface DepartmentHubViewProps {
  hub: DepartmentHubConfig;
}

const PREVIEW_IMAGE_SIZES =
  "(max-width: 1024px) 100vw, (max-width: 1440px) 38vw, 520px";

/**
 * Editorial split-list department hub:
 * - Breadcrumb + serif department heading + concise subtitle
 * - Sticky left studio preview card with live counter & tag pill
 * - Right numbered discipline list linking to Clothing sub-categories or direct collections
 */
export function DepartmentHubView({ hub }: DepartmentHubViewProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  const disciplines = hub.disciplines;
  const totalLabel = String(disciplines.length).padStart(2, "0");
  const safeActiveIndex = Math.min(activeIndex, Math.max(0, disciplines.length - 1));
  const activeItem = disciplines[safeActiveIndex];

  if (!activeItem) return null;

  const previewTransition = prefersReducedMotion
    ? { duration: animationConfig.departmentHub.reducedDuration }
    : {
        duration: animationConfig.departmentHub.previewDuration,
        ease: animationConfig.ease.editorial,
      };

  const indicatorTransition = prefersReducedMotion
    ? { duration: animationConfig.departmentHub.reducedDuration }
    : animationConfig.spring.pill;

  return (
    <Section className="overflow-x-clip bg-bg pt-8 pb-20 sm:pt-12 sm:pb-28">
      <Container>
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] font-medium tracking-[0.18em] text-fg-muted uppercase"
        >
          <AppLink
            href={ROUTES.home}
            className="transition-colors hover:text-fg"
          >
            Home
          </AppLink>
          <ChevronRight
            className="h-3 w-3 shrink-0 text-fg-muted/70"
            aria-hidden="true"
          />
          <span aria-current="page" className="text-fg">
            {hub.breadcrumbLabel}
          </span>
        </nav>

        {/* Department Header */}
        <header className="mt-4 border-b border-border pb-8 sm:pb-10">
          <h1 className="font-serif text-4xl font-medium tracking-tight text-fg sm:text-5xl lg:text-[3.5rem]">
            {hub.title}
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted sm:text-[15px]">
            {hub.subtitle}
          </p>
        </header>

        {/* Editorial Split Showcase */}
        <div className="mt-10 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:items-center lg:gap-12 xl:gap-16">
          {/* Left Column: Sticky Studio Preview Card */}
          <div className="lg:sticky lg:top-24 lg:col-span-5">
            <AppLink
              href={activeItem.href}
              aria-label={`Open ${activeItem.title}`}
              className="group/preview block overflow-hidden rounded-2xl border border-border bg-surface-elevated p-2.5 shadow-sm shadow-fg/5 transition-colors hover:border-border-strong"
            >
              <MediaFrame ratio="3/4" className="rounded-xl">
                {disciplines.map((item, idx) => {
                  const isActive = idx === safeActiveIndex;
                  return (
                    <motion.div
                      key={item.id}
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        scale: prefersReducedMotion ? 1 : isActive ? 1 : 1.03,
                      }}
                      transition={previewTransition}
                      aria-hidden={!isActive}
                      className="absolute inset-0"
                    >
                      <AppImage
                        src={item.imageSrc}
                        alt={item.imageAlt}
                        fill
                        priority={idx === 0}
                        sizes={PREVIEW_IMAGE_SIZES}
                        className="object-top"
                      />
                    </motion.div>
                  );
                })}

                {/* Top Overlay Pills */}
                <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-4">
                  <span className="inline-flex items-center rounded-pill bg-fg/65 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em] tabular-nums text-fg-inverse backdrop-blur-sm">
                    {activeItem.indexLabel} / {totalLabel}
                  </span>
                  <span className="inline-flex items-center gap-1.5 rounded-pill bg-fg/65 px-2.5 py-1 font-mono text-[10px] font-medium tracking-[0.14em] text-fg-inverse uppercase backdrop-blur-sm">
                    {activeItem.isMultiCategory ? (
                      <Layers className="h-3 w-3 shrink-0" aria-hidden="true" />
                    ) : null}
                    <span>{activeItem.previewTag}</span>
                  </span>
                </div>
              </MediaFrame>
            </AppLink>
          </div>

          {/* Right Column: Numbered Discipline Index */}
          <nav
            aria-label={`${hub.title} disciplines`}
            className="lg:col-span-7"
          >
            <ol className="divide-y divide-border border-t border-b border-border lg:border-t-0">
              {disciplines.map((item, idx) => {
                const isActive = idx === safeActiveIndex;
                const rowCopy = (
                  <>
                    <span className="inline-flex h-5 shrink-0 items-center font-mono text-[11px] font-medium leading-none tracking-[0.12em] tabular-nums text-fg-muted">
                      {item.indexLabel}
                    </span>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex h-5 items-center font-mono text-[10px] font-medium leading-none tracking-[0.16em] text-fg-muted uppercase">
                          {item.eyebrow}
                        </span>
                        <span className="inline-flex h-5 items-center rounded-pill border border-border bg-surface/80 px-2 font-mono text-[9px] font-medium leading-none tracking-[0.14em] text-fg-muted uppercase">
                          {item.badgeLabel}
                        </span>
                      </div>

                      <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight text-fg transition-transform duration-300 ease-out group-hover/row:translate-x-0.5 sm:text-4xl">
                        {item.title}
                      </h2>

                      <p className="mt-2 max-w-lg text-xs leading-relaxed text-fg-muted sm:text-sm">
                        {item.description}
                      </p>
                    </div>
                  </>
                );

                const thumbnailImage = (
                  <AppImage
                    src={item.imageSrc}
                    alt=""
                    fill
                    sizes="56px"
                    className="object-top"
                  />
                );

                return (
                  <li key={item.id} className="group/row relative">
                    {isActive ? (
                      <motion.span
                        layoutId={`${hub.slug}-active-bar`}
                        aria-hidden="true"
                        transition={indicatorTransition}
                        className="absolute top-4 bottom-4 left-0 z-10 w-[2px] rounded-full bg-fg"
                      />
                    ) : null}

                    <div className="flex items-center justify-between gap-4 rounded-xl py-6 pr-2 pl-4 transition-colors duration-200 hover:bg-surface/55 sm:gap-6 sm:py-8 sm:pr-3 sm:pl-6">
                      {isActive ? (
                        <AppLink
                          href={item.href}
                          className="flex min-w-0 flex-1 items-start gap-3 text-left text-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:gap-5"
                        >
                          {rowCopy}
                        </AppLink>
                      ) : (
                        <button
                          type="button"
                          aria-pressed={false}
                          onClick={() => setActiveIndex(idx)}
                          className="flex min-w-0 flex-1 cursor-pointer items-start gap-3 text-left text-fg/80 transition-colors group-hover/row:text-fg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent sm:gap-5"
                        >
                          {rowCopy}
                        </button>
                      )}

                      {/* Right Thumbnail + Arrow Link */}
                      <div className="flex shrink-0 items-center gap-2.5 sm:gap-4">
                        {isActive ? (
                          <AppLink
                            href={item.href}
                            tabIndex={-1}
                            aria-hidden="true"
                            className="relative hidden h-12 w-12 overflow-hidden rounded-full border border-border-strong bg-surface transition-transform duration-300 ease-out group-hover/row:scale-105 sm:block sm:h-14 sm:w-14"
                          >
                            {thumbnailImage}
                          </AppLink>
                        ) : (
                          <button
                            type="button"
                            aria-label={`Preview ${item.title}`}
                            onClick={() => setActiveIndex(idx)}
                            className="relative hidden h-12 w-12 cursor-pointer overflow-hidden rounded-full border border-border bg-surface transition-transform duration-300 ease-out group-hover/row:scale-105 sm:block sm:h-14 sm:w-14"
                          >
                            {thumbnailImage}
                          </button>
                        )}

                        <AppLink
                          href={item.href}
                          aria-label={`Explore ${item.title}`}
                          className={cn(
                            "inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-colors duration-200 sm:h-10 sm:w-10",
                            isActive
                              ? "border-fg bg-fg text-fg-inverse"
                              : "border-border bg-surface-elevated text-fg group-hover/row:border-fg group-hover/row:bg-fg group-hover/row:text-fg-inverse hover:border-fg hover:bg-fg hover:text-fg-inverse",
                          )}
                        >
                          <ArrowUpRight className="h-4 w-4 transition-transform duration-300 ease-out group-hover/row:translate-x-0.5 group-hover/row:-translate-y-0.5" />
                        </AppLink>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ol>
          </nav>
        </div>
      </Container>
    </Section>
  );
}

