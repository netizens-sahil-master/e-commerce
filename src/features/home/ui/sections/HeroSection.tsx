"use client";

import { motion } from "motion/react";
import type { HeroSectionConfig } from "@/features/home/model/homepage.types";
import { animationConfig, MagneticInteraction } from "@/shared/animations";
import { AppImage, AppLink, Button, Container, MediaFrame } from "@/shared/ui";

export interface HeroSectionProps {
  config: HeroSectionConfig;
}

/**
 * Editorial above-the-fold hero with responsive desktop/mobile media and staggered copy.
 */
export function HeroSection({ config }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden bg-surface">
      <div className="relative">
        <MediaFrame ratio="16/9" className="hidden sm:block sm:max-h-[680px]">
          <AppImage
            src={config.desktopImage.src}
            alt={config.desktopImage.alt}
            fill
            priority
            sizes="100vw"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-fg/75 via-fg/35 to-fg/15"
            aria-hidden="true"
          />
        </MediaFrame>

        <MediaFrame ratio="3/4" className="sm:hidden">
          <AppImage
            src={config.mobileImage.src}
            alt={config.mobileImage.alt}
            fill
            priority
            sizes="100vw"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-fg/80 via-fg/40 to-fg/15"
            aria-hidden="true"
          />
        </MediaFrame>

        <div className="absolute inset-0 flex items-end">
          <Container className="pb-10 sm:pb-16 lg:pb-20">
            <motion.div
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: {
                  transition: {
                    staggerChildren: animationConfig.stagger.base,
                  },
                },
              }}
              className="max-w-2xl text-fg-inverse"
            >
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: animationConfig.duration.base,
                      ease: animationConfig.ease.editorial,
                    },
                  },
                }}
                className="text-xs font-medium uppercase tracking-[0.22em] text-fg-inverse/80"
              >
                {config.eyebrow}
              </motion.p>
              <motion.h1
                variants={{
                  hidden: { opacity: 0, y: 16 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: animationConfig.duration.hero,
                      ease: animationConfig.ease.editorial,
                    },
                  },
                }}
                className="mt-3 font-serif text-3xl leading-[1.08] font-medium tracking-tight sm:text-5xl lg:text-6xl"
              >
                {config.title}
              </motion.h1>
              <motion.p
                variants={{
                  hidden: { opacity: 0, y: 14 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: animationConfig.duration.slow,
                      ease: animationConfig.ease.editorial,
                    },
                  },
                }}
                className="mt-4 max-w-xl text-sm leading-relaxed text-fg-inverse/85 sm:text-base"
              >
                {config.subtitle}
              </motion.p>
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  visible: {
                    opacity: 1,
                    y: 0,
                    transition: {
                      duration: animationConfig.duration.base,
                      ease: animationConfig.ease.editorial,
                    },
                  },
                }}
                className="mt-6"
              >
                <MagneticInteraction>
                  <AppLink href={config.ctaHref}>
                    <Button
                      variant="secondary"
                      size="lg"
                      className="bg-bg text-fg hover:bg-surface"
                    >
                      {config.ctaLabel}
                    </Button>
                  </AppLink>
                </MagneticInteraction>
              </motion.div>
            </motion.div>
          </Container>
        </div>
      </div>
    </section>
  );
}

