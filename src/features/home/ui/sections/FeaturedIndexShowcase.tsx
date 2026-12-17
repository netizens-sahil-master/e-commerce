"use client";

import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { Product } from "@/entities/product/model/product.types";
import { animationConfig, HairlineRule } from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";

export interface FeaturedIndexShowcaseProps {
  products: Product[];
}

interface ServiceStage {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  activeLabel: string;
  badge: string;
  imageSrc: string;
  imageAlt: string;
}

interface ServiceFaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  timeframe: string;
}

const SERVICE_STAGES: ServiceStage[] = [
  {
    id: "stage-dispatch",
    code: "01 / DISPATCH",
    title: "Express Dispatch",
    subtitle: "Courier delivery station",
    activeLabel: "24–48H CARBON-NEUTRAL DISPATCH",
    badge: "24–48 hrs",
    imageSrc: "/media/faqs/service1-cutout.webp?v=2",
    imageAlt:
      "3D architectural diorama of OMNI express dispatch van and parcel on travertine plinth",
  },
  {
    id: "stage-returns",
    code: "02 / RETURNS & EXCHANGES",
    title: "Home Return Pickup",
    subtitle: "Interactive doorstep courier",
    activeLabel: "DOORSTEP RETURN & EXCHANGE",
    badge: "30 Days",
    imageSrc: "/media/faqs/service2-cutout.webp?v=2",
    imageAlt:
      "3D architectural diorama of 30-day doorstep return and exchange pickup service",
  },
  {
    id: "stage-care",
    code: "03 / CARE JOURNAL",
    title: "Material Care Desk",
    subtitle: "Multi-category advisory",
    activeLabel: "TECH, WOOD, LINEN & PANTRY CARE",
    badge: "Care Guide",
    imageSrc: "/media/faqs/service3-cutout.webp?v=2",
    imageAlt:
      "3D architectural diorama of atelier care desk with linen, ceramic, and cleaning guide",
  },
  {
    id: "stage-editions",
    code: "04 / STUDIO EDITIONS",
    title: "Traceable Batching",
    subtitle: "Quality assurance ledger",
    activeLabel: "NUMBERED BATCH INSPECTION",
    badge: "Batch 01",
    imageSrc: "/media/faqs/service4-cutout.webp?v=2",
    imageAlt:
      "3D architectural diorama of quality assurance seal and small-batch inspection ledger",
  },
];

const SERVICE_FAQS: ServiceFaqItem[] = [
  {
    id: "faq-dispatch",
    category: "Dispatch",
    question:
      "How does complimentary expedited shipping work across Electronics, Masalas & Furniture?",
    answer:
      "Every order is inspected at our studio, sealed in plastic-free archival packaging (with shock-safe cushioning for audio electronics and airtight protection for pantry masalas), and dispatched within 24 hours via express courier.",
    timeframe: "24–48 hrs",
  },
  {
    id: "faq-returns",
    category: "Returns & Exchanges",
    question:
      "Can I exchange Apparel sizes or return Furniture & Home Goods from home?",
    answer:
      "Yes. All Apparel, Home Goods, Electronics, and Furniture include a 30-day home trial. Schedule a complimentary doorstep courier pickup from your account for instant size exchanges or full refunds.",
    timeframe: "30 Days",
  },
  {
    id: "faq-care",
    category: "Care Journal",
    question:
      "How should I care for Tech Audio, Cold-Milled Spices, Solid Oak & Stoneware?",
    answer:
      "Store masalas in cool, dark airtight jars; wipe matte audio hardware with a dry microfiber cloth; nourish solid oak annually with food-safe beeswax; and hand-rinse high-fired stoneware with mild soap.",
    timeframe: "Care Guide",
  },
  {
    id: "faq-editions",
    category: "Studio Editions",
    question: "Why are OMNI releases produced in small traceable batches?",
    answer:
      "Small-batch production ensures every textile mill, ceramic kiln, furniture workshop, and spice harvest is individually verified for longevity—eliminating mass-market waste.",
    timeframe: "Batch 01",
  },
];

/**
 * Two-column Service Ecosystem & FAQ Section:
 * Left: Composite high-res 4-stage Overview diorama that smoothly transitions to a
 *       focused single 3D diorama when hovering/clicking an FAQ row or stage pill.
 * Right: Clean numbered FAQ accordion + Live Concierge Support modal trigger.
 */
export function FeaturedIndexShowcase({
  products,
}: FeaturedIndexShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeStageIndex, setActiveStageIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  if (products.length === 0) return null;

  const activeStage =
    activeStageIndex !== null ? SERVICE_STAGES[activeStageIndex] : null;

  return (
    <div className="mt-6 grid items-start gap-8 border-t border-border/80 pt-8 sm:pt-10 lg:grid-cols-12 lg:gap-12">
      {/* Left Column: Overview -> Focused 3D Service Diorama Stage */}
      <motion.div
        initial={
          prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }
        }
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.14 }}
        transition={{
          duration: prefersReducedMotion ? 0.15 : 0.55,
          delay: prefersReducedMotion ? 0 : 0.08,
          ease: animationConfig.ease.editorial,
        }}
        className="min-w-0 lg:sticky lg:top-24 lg:col-span-5"
      >
        <div className="overflow-hidden rounded-2xl border border-[#cfc6b6]/80 bg-gradient-to-br from-[#f0ebe1] via-[#e5ddd0] to-[#d7cebe] p-3.5 text-[#171614] shadow-sm sm:rounded-3xl sm:p-5 lg:p-6">
          {/* Top Ecosystem Pill */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex max-w-full items-center rounded-full border border-[#171614]/15 bg-white/85 px-2.5 py-1 font-mono text-[9px] font-medium uppercase tracking-[0.14em] text-[#171614] shadow-2xs backdrop-blur-sm sm:px-3 sm:text-[10px] sm:tracking-[0.18em]">
              <span className="truncate">
                OMNI SERVICE ECOSYSTEM · LIVE WORKFLOW
              </span>
            </span>
            <span className="font-mono text-[10px] font-medium tabular-nums text-[#171614]/65">
              {activeStageIndex !== null
                ? `${String(activeStageIndex + 1).padStart(2, "0")} / ${String(SERVICE_STAGES.length).padStart(2, "0")}`
                : "ALL 04"}
            </span>
          </div>

          {/* Responsive Stage Viewport (Pre-mounted Instant Crossfade: Overview <-> Focused Diorama) */}
          <div className="relative mt-3 aspect-[4/3] w-full overflow-hidden rounded-xl sm:mt-4 sm:aspect-[16/11] sm:rounded-2xl">
            {/* Layer 0: Overview 2x2 Diorama Cluster */}
            <motion.div
              animate={{
                opacity: activeStageIndex === null ? 1 : 0,
                scale: activeStageIndex === null ? 1 : 0.96,
              }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.28,
                ease: animationConfig.ease.editorial,
              }}
              style={{ willChange: "transform, opacity" }}
              className={cn(
                "absolute inset-0 flex h-full w-full items-center justify-center p-2 sm:p-3",
                activeStageIndex === null
                  ? "z-10 pointer-events-auto"
                  : "z-0 pointer-events-none",
              )}
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-3 left-1/2 h-16 w-4/5 -translate-x-1/2 rounded-full bg-[#b9ae9a]/40 blur-2xl"
              />
              <div className="relative h-full w-full">
                <AppImage
                  src="/media/faqs/service-overview-cutout.webp"
                  alt="OMNI 4-stage service ecosystem overview: Express Dispatch, Home Return Pickup, Care Advisory, and Traceable Batching"
                  fill
                  unoptimized
                  priority
                  sizes="(min-width: 1024px) 900px, 100vw"
                  className="object-contain object-center select-none drop-shadow-[0_18px_24px_rgba(24,20,14,0.18)]"
                />
              </div>
              <div className="absolute inset-0 grid grid-cols-2 grid-rows-2">
                {SERVICE_STAGES.map((stage, index) => (
                  <button
                    key={stage.id}
                    type="button"
                    aria-label={`Inspect ${stage.title}`}
                    onClick={() => {
                      setActiveStageIndex(index);
                      setExpandedIndex(index);
                    }}
                    className="h-full w-full cursor-pointer bg-transparent transition-colors hover:bg-white/5 focus:outline-none"
                  />
                ))}
              </div>
            </motion.div>

            {/* Layers 1–4: Pre-mounted Focused Single Dioramas (zero load/decode gap) */}
            {SERVICE_STAGES.map((stage, index) => {
              const isSelected = activeStageIndex === index;
              return (
                <motion.div
                  key={stage.id}
                  animate={{
                    opacity: isSelected ? 1 : 0,
                    scale: isSelected ? 1 : 0.94,
                    y: isSelected ? 0 : 8,
                  }}
                  transition={{
                    duration: prefersReducedMotion ? 0.12 : 0.28,
                    ease: animationConfig.ease.editorial,
                  }}
                  style={{ willChange: "transform, opacity" }}
                  onClick={() => setActiveStageIndex(null)}
                  className={cn(
                    "absolute inset-0 flex h-full w-full items-center justify-center",
                    isSelected
                      ? "z-20 cursor-pointer pointer-events-auto"
                      : "z-0 pointer-events-none",
                  )}
                >
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-4 left-1/2 h-16 w-48 -translate-x-1/2 rounded-full bg-white/40 blur-xl sm:w-64"
                  />

                  <div className="relative h-[90%] w-[90%]">
                    <AppImage
                      src={stage.imageSrc}
                      alt={stage.imageAlt}
                      fill
                      unoptimized
                      priority
                      sizes="(min-width: 1024px) 900px, 100vw"
                      className="object-contain object-center select-none drop-shadow-[0_18px_24px_rgba(24,20,14,0.2)]"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Bottom Interactive Stage Pills */}
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-[#171614]/10 pt-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setActiveStageIndex(null)}
                className={cn(
                  "rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                  activeStageIndex === null
                    ? "bg-[#171614] font-semibold text-white"
                    : "bg-white/75 text-[#171614]/70 hover:bg-white hover:text-[#171614]",
                )}
              >
                Overview
              </button>
              {SERVICE_STAGES.map((stage, index) => {
                const isSelected = index === activeStageIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => {
                      setActiveStageIndex(index);
                      setExpandedIndex(index);
                    }}
                    className={cn(
                      "rounded-full px-2.5 py-1 font-mono text-[10px] uppercase tracking-wider transition-colors",
                      isSelected
                        ? "bg-[#171614] font-semibold text-white"
                        : "bg-white/75 text-[#171614]/70 hover:bg-white hover:text-[#171614]",
                    )}
                  >
                    {stage.badge}
                  </button>
                );
              })}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#171614]/65">
              {activeStage ? activeStage.title : "4-Stage Ecosystem"}
            </span>
          </div>
        </div>
      </motion.div>

      {/* Right Column: Clean Numbered FAQ Accordion + Concierge CTA */}
      <div className="lg:col-span-7">
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.5,
            ease: animationConfig.ease.editorial,
          }}
          className="mb-3 flex items-end justify-between gap-4"
        >
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-fg-muted">
              Service & Client Care
            </p>
            <h2 className="mt-1 font-sans text-2xl font-extrabold uppercase tracking-tight text-fg sm:text-3xl">
              HOW OMNI WORKS.
            </h2>
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted/75 lg:inline">
            Click any topic to explore
          </span>
        </motion.div>
        <HairlineRule className="mb-2" />

        <div
          onMouseLeave={() => setHoveredIndex(null)}
          className="divide-y divide-border/80 border-b border-border/80"
        >
          {SERVICE_FAQS.map((item, index) => {
            const isHighlighted =
              index === hoveredIndex || index === activeStageIndex;
            const isExpanded = index === expandedIndex;

            return (
              <motion.div
                key={item.id}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={animationConfig.viewport}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.45,
                  delay: prefersReducedMotion ? 0 : index * 0.05,
                  ease: animationConfig.ease.editorial,
                }}
                className="relative"
              >
                {isHighlighted && (
                  <motion.div
                    layoutId="curated-index-active-bg"
                    transition={animationConfig.spring.pill}
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 rounded-2xl bg-surface/90"
                  />
                )}
                {isHighlighted && (
                  <motion.div
                    layoutId="curated-index-active-bar"
                    transition={animationConfig.spring.pill}
                    aria-hidden="true"
                    className="pointer-events-none absolute top-3 bottom-3 left-0 w-0.5 rounded-full bg-[#0a0a0a]"
                  />
                )}

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onMouseEnter={() => setHoveredIndex(index)}
                  onClick={() => {
                    const willCollapse = expandedIndex === index;
                    setExpandedIndex(willCollapse ? null : index);
                    setActiveStageIndex(willCollapse ? null : index);
                  }}
                  className="group relative z-10 w-full px-3 py-4 text-left transition-transform duration-300 hover:-translate-y-0.5 sm:px-5 sm:py-5"
                >
                  <div className="flex items-center gap-3.5 sm:gap-6">
                    <span
                      className={cn(
                        "w-6 shrink-0 font-mono text-xs tabular-nums transition-colors duration-200",
                        isHighlighted
                          ? "font-semibold text-fg"
                          : "text-fg-muted",
                      )}
                    >
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <div className="min-w-0 flex-1">
                      <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fg-muted">
                        {item.category}
                      </p>
                      <h3
                        className={cn(
                          "mt-0.5 font-sans text-base font-semibold tracking-tight transition-transform duration-300 sm:text-lg",
                          isHighlighted
                            ? "translate-x-1 text-fg"
                            : "text-fg/85 group-hover:text-fg",
                        )}
                      >
                        {item.question}
                      </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden rounded-full border border-border bg-bg px-2.5 py-0.5 font-mono text-[10px] font-medium text-fg-muted tabular-nums sm:inline-block">
                        {item.timeframe}
                      </span>
                      <span
                        className={cn(
                          "inline-flex h-7 w-7 items-center justify-center rounded-full border transition-colors",
                          isExpanded
                            ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                            : "border-border text-fg-muted group-hover:border-fg group-hover:text-fg",
                        )}
                      >
                        {isExpanded ? (
                          <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                      </span>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{
                          duration: 0.32,
                          ease: animationConfig.ease.editorial,
                        }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 pl-9.5 text-sm leading-relaxed text-fg-muted sm:pl-12">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
