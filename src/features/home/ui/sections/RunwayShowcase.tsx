"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import type { EditorialLook } from "@/data/looks/looks.data";
import type { RunwayShowcaseConfig } from "@/features/home/model/homepage.types";
import { Reveal, TextReveal } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { AppImage, AppLink, Container, Grid, MediaFrame, Section } from "@/shared/ui";

export interface RunwayShowcaseProps {
  config: RunwayShowcaseConfig;
  looks: EditorialLook[];
}

/**
 * Optional lookbook showcase: scroll-linked horizontal rail on desktop,
 * clean responsive grid fallback on mobile and reduced-motion.
 */
export function RunwayShowcase({ config, looks }: RunwayShowcaseProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { scrollYProgress } = useScroll({
    target: trackRef,
    offset: ["start end", "end start"],
  });

  const x = useTransform(scrollYProgress, [0, 1], ["4%", "-24%"]);
  const useHorizontalRail = isDesktop && !prefersReducedMotion;

  return (
    <Section id={config.id} className="scroll-mt-20 overflow-hidden bg-surface/30">
      <Container>
        <div className="max-w-2xl">
          <Reveal>
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
              {config.eyebrow}
            </p>
          </Reveal>
          <TextReveal className="mt-2">
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              {config.title}
            </h2>
          </TextReveal>
          <Reveal delay={0.1}>
            <p className="mt-2 text-sm text-fg-muted">{config.subtitle}</p>
          </Reveal>
        </div>
      </Container>

      <div ref={trackRef} className="mt-10">
        {useHorizontalRail ? (
          <motion.div
            style={{ x }}
            className="flex gap-6 px-10"
          >
            {looks.map((look) => (
              <AppLink
                key={look.id}
                href={look.href}
                className="group w-[320px] shrink-0 overflow-hidden rounded-md border border-border/60 bg-surface-elevated transition-colors hover:border-border-strong xl:w-[360px]"
              >
                <MediaFrame ratio="4/5">
                  <AppImage
                    src={look.image.src}
                    alt={look.image.alt}
                    fill
                    sizes="360px"
                    className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </MediaFrame>
                <div className="p-4">
                  <h3 className="font-serif text-lg font-medium text-fg">
                    {look.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-fg-muted">
                    {look.caption}
                  </p>
                </div>
              </AppLink>
            ))}
          </motion.div>
        ) : (
          <Container>
            <Grid cols={4}>
              {looks.map((look) => (
                <AppLink
                  key={look.id}
                  href={look.href}
                  className="group overflow-hidden rounded-md border border-border/60 bg-surface-elevated transition-colors hover:border-border-strong"
                >
                  <MediaFrame ratio="4/5">
                    <AppImage
                      src={look.image.src}
                      alt={look.image.alt}
                      fill
                      sizes="(max-width: 768px) 100vw, 25vw"
                    />
                  </MediaFrame>
                  <div className="p-4">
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
          </Container>
        )}
      </div>
    </Section>
  );
}

