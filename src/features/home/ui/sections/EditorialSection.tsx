"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import type { EditorialSectionConfig } from "@/features/home/model/homepage.types";
import {
  animationConfig,
  HairlineRule,
  Reveal,
  TextReveal,
} from "@/shared/animations";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, AppVideo, Button, Section } from "@/shared/ui";

export interface EditorialSectionProps {
  config: EditorialSectionConfig;
}

interface MaterialStudyItem {
  id: string;
  label: string;
  origin: string;
  spec: string;
  notes: string;
  href: string;
  ctaLabel: string;
  mediaType: "video" | "image";
  src: string;
  poster?: string;
  alt: string;
}

const MATERIAL_STUDIES: MaterialStudyItem[] = [
  {
    id: "flax",
    label: "01 Flax Linen",
    origin: "Normandy · 220 GSM",
    spec: "Garment-Washed · Corozo Nut",
    notes:
      "Heavyweight European flax woven for structured drape and breathable year-round wear, softening with every wash.",
    href: "/products/linen-overshirt",
    ctaLabel: "Explore Linen Overshirt",
    mediaType: "video",
    src: "/media/studio/products/linen-overshirt/showcase.mp4",
    poster: "/media/studio/products/linen-overshirt/poster.webp",
    alt: "Relaxed Linen Overshirt ambient material showcase",
  },
  {
    id: "pampore",
    label: "02 Pampore Chili",
    origin: "Kashmir · Cold-Milled",
    spec: "Single-Origin · Zero Additives",
    notes:
      "Sun-dried heirloom pods stone-milled at low temperature to preserve deep crimson color and sweet smoky aromatics.",
    href: "/products/kashmiri-chili-masala",
    ctaLabel: "Explore Kashmiri Chili",
    mediaType: "video",
    src: "/media/studio/products/kashmiri-chili-masala/pouring.mp4",
    poster: "/media/studio/products/kashmiri-chili-masala/poster.webp",
    alt: "Single-Origin Kashmiri Chili pouring material study",
  },
  {
    id: "stoneware",
    label: "03 Stoneware",
    origin: "High-Fired · 1260°C",
    spec: "Matte Glaze · Walnut Lid",
    notes:
      "Dense iron-rich clay body paired with a precision gooseneck spout and hand-turned walnut knob for steady pour control.",
    href: "/products/ceramic-pourover-kettle",
    ctaLabel: "Explore Pour-Over Kettle",
    mediaType: "image",
    src: "/media/studio/products/ceramic-pourover-kettle/angle.webp",
    alt: "Stoneware Pour-Over Kettle craft detail",
  },
];

/**
 * Full-bleed interactive Material Study section:
 * edge-to-edge 50/50 split with live material switching across video & craft stills.
 */
export function EditorialSection({ config }: EditorialSectionProps) {
  const [activeId, setActiveId] = useState<string>(MATERIAL_STUDIES[0]!.id);
  const activeStudy =
    MATERIAL_STUDIES.find((item) => item.id === activeId) ?? MATERIAL_STUDIES[0]!;

  return (
    <Section
      id={config.id}
      className="scroll-mt-20 border-y border-border/70 bg-surface/55 py-0 lg:py-0"
    >
      <div className="grid min-h-[78vh] items-stretch lg:grid-cols-12">
        <div className="relative min-h-[420px] overflow-hidden bg-surface lg:col-span-6 lg:min-h-[78vh]">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStudy.id}
              initial={{ opacity: 0, scale: 1.02 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{
                duration: animationConfig.duration.slow,
                ease: animationConfig.ease.editorial,
              }}
              className="absolute inset-0"
            >
              {activeStudy.mediaType === "video" ? (
                <AppVideo
                  src={activeStudy.src}
                  poster={activeStudy.poster ?? config.posterSrc}
                  alt={activeStudy.alt}
                />
              ) : (
                <AppImage
                  src={activeStudy.src}
                  alt={activeStudy.alt}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              )}
            </motion.div>
          </AnimatePresence>

          <div className="pointer-events-none absolute bottom-5 left-5 z-10 rounded-xl bg-bg/90 px-4 py-2.5 backdrop-blur-sm">
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-fg-muted">
              {activeStudy.origin}
            </p>
            <p className="mt-0.5 font-mono text-xs font-medium text-fg">
              {activeStudy.spec}
            </p>
          </div>
        </div>

        <div className="flex flex-col justify-center px-5 py-12 sm:px-8 lg:col-span-6 lg:px-14 lg:py-16 xl:px-20">
          <Reveal>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              {config.eyebrow}
            </p>
          </Reveal>
          <TextReveal className="mt-3">
            <h2 className="font-serif text-3xl leading-tight font-medium tracking-tight sm:text-4xl lg:text-5xl">
              {config.title}
            </h2>
          </TextReveal>
          <HairlineRule delay={0.12} className="mt-5 max-w-28" />

          {/* Interactive Material Study Switcher */}
          <div
            role="tablist"
            aria-label="Material studies"
            className="mt-7 flex flex-wrap gap-2"
          >
            {MATERIAL_STUDIES.map((study) => {
              const isSelected = study.id === activeStudy.id;
              return (
                <button
                  key={study.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(study.id)}
                  className={cn(
                    "relative rounded-pill border px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors",
                    isSelected
                      ? "border-accent text-accent-fg"
                      : "border-border-strong bg-bg/60 text-fg-muted hover:border-fg hover:text-fg",
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="material-study-pill"
                      transition={animationConfig.spring.pill}
                      className="absolute inset-0 rounded-pill bg-accent"
                    />
                  )}
                  <span className="relative z-10">{study.label}</span>
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeStudy.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{
                duration: animationConfig.duration.base,
                ease: animationConfig.ease.editorial,
              }}
              className="mt-6"
            >
              <p className="max-w-lg text-sm leading-relaxed text-fg-muted sm:text-base">
                {activeStudy.notes}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <AppLink href={activeStudy.href}>
                  <Button variant="primary" size="md">
                    <span>{activeStudy.ctaLabel}</span>
                    <ArrowUpRight className="ml-1.5 h-4 w-4" aria-hidden="true" />
                  </Button>
                </AppLink>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </Section>
  );
}
