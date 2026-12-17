import type { EditorialSectionConfig } from "@/features/home/model/homepage.types";
import {
  HairlineRule,
  ImageReveal,
  MagneticInteraction,
  Reveal,
  TextReveal,
} from "@/shared/animations";
import {
  AppLink,
  AppVideo,
  Button,
  Container,
  MediaFrame,
  Section,
} from "@/shared/ui";

export interface EditorialSectionProps {
  config: EditorialSectionConfig;
}

/**
 * Split editorial spotlight featuring ambient AppVideo with curtain reveal,
 * desktop parallax, and reduced-motion poster fallback.
 */
export function EditorialSection({ config }: EditorialSectionProps) {
  return (
    <Section id={config.id} className="scroll-mt-20 bg-surface/55">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <ImageReveal variant="curtain" className="rounded-2xl">
              <MediaFrame ratio="4/5" className="rounded-2xl bg-surface">
                <AppVideo
                  src={config.videoSrc}
                  poster={config.posterSrc}
                  alt={config.mediaAlt}
                />
              </MediaFrame>
            </ImageReveal>
          </div>

          <div className="lg:col-span-6">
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
            <Reveal delay={0.1}>
              <p className="mt-5 max-w-lg text-sm leading-relaxed text-fg-muted sm:text-base">
                {config.body}
              </p>
            </Reveal>
            <Reveal delay={0.14}>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-widest text-fg-muted/85">
                220 GSM Flax · Cold-Milled Pampore · High-Fired Stoneware
              </p>
            </Reveal>
            <Reveal delay={0.18} className="mt-7">
              <MagneticInteraction>
                <AppLink href={config.ctaHref}>
                  <Button variant="primary" size="md">
                    {config.ctaLabel}
                  </Button>
                </AppLink>
              </MagneticInteraction>
            </Reveal>
          </div>
        </div>
      </Container>
    </Section>
  );
}
