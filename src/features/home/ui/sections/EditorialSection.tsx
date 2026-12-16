import type { EditorialSectionConfig } from "@/features/home/model/homepage.types";
import {
  MagneticInteraction,
  Parallax,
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
 * Split editorial spotlight featuring ambient AppVideo with parallax and reduced-motion fallback.
 */
export function EditorialSection({ config }: EditorialSectionProps) {
  return (
    <Section id={config.id} className="scroll-mt-20">
      <Container>
        <div className="grid items-center gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <Parallax offset={18}>
              <MediaFrame ratio="4/5" className="rounded-md">
                <AppVideo
                  src={config.videoSrc}
                  poster={config.posterSrc}
                  alt={config.mediaAlt}
                />
              </MediaFrame>
            </Parallax>
          </div>

          <div className="lg:col-span-6">
            <Reveal>
              <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
                {config.eyebrow}
              </p>
            </Reveal>
            <TextReveal className="mt-3">
              <h2 className="font-serif text-3xl leading-tight font-medium tracking-tight sm:text-4xl lg:text-5xl">
                {config.title}
              </h2>
            </TextReveal>
            <Reveal delay={0.1}>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-fg-muted sm:text-base">
                {config.body}
              </p>
            </Reveal>
            <Reveal delay={0.16} className="mt-7">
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

