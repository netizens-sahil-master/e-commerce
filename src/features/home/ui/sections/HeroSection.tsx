"use client";

import { ArrowDownRight } from "lucide-react";
import { motion } from "motion/react";
import type { HeroSectionConfig } from "@/features/home/model/homepage.types";
import {
  animationConfig,
  HairlineRule,
  ImageReveal,
  MagneticInteraction,
  TextReveal,
} from "@/shared/animations";
import { AppImage, AppLink, Button, Container, MediaFrame } from "@/shared/ui";

export interface HeroSectionProps {
  config: HeroSectionConfig;
}

/**
 * Asymmetric studio hero with upright crisp photography, masked headline reveal,
 * and immediate primary actions.
 */
export function HeroSection({ config }: HeroSectionProps) {
  const words = config.title.split(" ");
  const splitIdx = Math.max(1, Math.ceil(words.length / 2));
  const titleLead = words.slice(0, splitIdx).join(" ");
  const titleAccent = words.slice(splitIdx).join(" ");

  return (
    <section
      id={config.id}
      className="relative overflow-x-clip border-b border-border/70 bg-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-6 hidden select-none justify-center overflow-hidden lg:flex"
      >
        <span className="font-serif text-[13rem] leading-none tracking-tighter text-fg/[0.025] xl:text-[16rem]">
          ATELIER
        </span>
      </div>

      <Container className="relative py-8 sm:py-12 lg:py-16">
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:hidden">
            <ImageReveal variant="settle" immediate className="rounded-2xl">
              <MediaFrame ratio="3/4" className="rounded-2xl bg-surface">
                <AppImage
                  src={config.mobileImage.src}
                  alt={config.mobileImage.alt}
                  fill
                  priority
                  sizes="100vw"
                />
              </MediaFrame>
            </ImageReveal>
          </div>

          <div className="lg:col-span-6">
            <div className="flex items-center gap-4">
              <motion.p
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: animationConfig.duration.base,
                  ease: animationConfig.ease.editorial,
                }}
                className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-fg-muted"
              >
                {config.eyebrow}
              </motion.p>
              <HairlineRule immediate className="max-w-20" />
            </div>

            <TextReveal immediate delay={0.04} className="mt-4">
              <h1 className="font-serif text-4xl leading-[1.04] font-medium tracking-tight text-fg sm:text-5xl lg:text-6xl xl:text-[4rem]">
                {titleLead}{" "}
                <span className="italic font-normal text-fg/85">
                  {titleAccent}
                </span>
              </h1>
            </TextReveal>

            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: animationConfig.duration.slow,
                ease: animationConfig.ease.editorial,
                delay: 0.14,
              }}
              className="mt-5 max-w-lg text-sm leading-relaxed text-fg-muted sm:text-base"
            >
              {config.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: animationConfig.duration.base,
                ease: animationConfig.ease.editorial,
                delay: 0.2,
              }}
              className="mt-7 flex flex-wrap items-center gap-4"
            >
              <MagneticInteraction>
                <AppLink href={config.ctaHref}>
                  <Button variant="primary" size="lg">
                    {config.ctaLabel}
                  </Button>
                </AppLink>
              </MagneticInteraction>

              <AppLink
                href="/#lookbook"
                className="inline-flex items-center gap-1.5 rounded-pill border border-border-strong bg-surface-elevated px-5 py-3 text-xs font-medium uppercase tracking-wider text-fg transition-colors hover:border-fg"
              >
                <span>Orbital Lookbook</span>
                <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
              </AppLink>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: animationConfig.duration.slow }}
              className="mt-8 hidden items-center gap-6 border-t border-border/70 pt-5 font-mono text-[11px] uppercase tracking-widest text-fg-muted sm:flex"
            >
              <span>01 Apparel</span>
              <span>02 Pantry & Spices</span>
              <span>03 Home Objects</span>
            </motion.div>
          </div>

          <div className="hidden lg:col-span-6 lg:block">
            <div className="relative">
              <ImageReveal
                variant="settle"
                immediate
                className="rounded-2xl bg-surface"
              >
                <MediaFrame ratio="4/5" className="max-h-[600px] rounded-2xl bg-surface">
                  <AppImage
                    src={config.desktopImage.src}
                    alt={config.desktopImage.alt}
                    fill
                    priority
                    sizes="50vw"
                  />
                </MediaFrame>
              </ImageReveal>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  delay: 0.26,
                  duration: animationConfig.duration.base,
                  ease: animationConfig.ease.editorial,
                }}
                className="pointer-events-none absolute -bottom-4 left-6 rounded-xl bg-accent px-4 py-2.5 text-accent-fg shadow-lg"
              >
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-accent-fg/75">
                  Edition 01
                </p>
                <p className="mt-0.5 font-serif text-sm font-medium">
                  Tactile Studio Archive
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
