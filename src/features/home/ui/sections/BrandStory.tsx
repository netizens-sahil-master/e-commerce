import type { BrandStoryConfig } from "@/features/home/model/homepage.types";
import {
  HairlineRule,
  Reveal,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/shared/animations";
import { Container, Grid, Section } from "@/shared/ui";

export interface BrandStoryProps {
  config: BrandStoryConfig;
}

/**
 * Minimalist architectural brand story and numbered craft pillars section.
 */
export function BrandStory({ config }: BrandStoryProps) {
  return (
    <Section id={config.id} className="scroll-mt-20 border-t border-border">
      <Container>
        <div className="max-w-2xl">
          <Reveal>
            <p className="font-mono text-[11px] font-medium uppercase tracking-[0.2em] text-fg-muted">
              {config.eyebrow}
            </p>
          </Reveal>
          <TextReveal className="mt-2">
            <h2 className="font-serif text-3xl font-medium tracking-tight sm:text-4xl">
              {config.title}
            </h2>
          </TextReveal>
          <Reveal delay={0.1}>
            <p className="mt-4 text-sm leading-relaxed text-fg-muted sm:text-base">
              {config.body}
            </p>
          </Reveal>
        </div>

        <Stagger className="mt-10">
          <Grid cols={3}>
            {config.pillars.map((pillar, index) => (
              <StaggerItem key={pillar.title}>
                <div className="flex h-full flex-col justify-between rounded-lg border border-border bg-surface-elevated/90 p-6 transition-colors hover:border-border-strong">
                  <div>
                    <div className="mb-4 flex items-center justify-between gap-3">
                      <span className="font-mono text-xs text-fg-muted">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <HairlineRule delay={index * 0.08} className="flex-1" />
                    </div>
                    <h3 className="font-serif text-xl font-medium text-fg">
                      {pillar.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                      {pillar.description}
                    </p>
                  </div>
                </div>
              </StaggerItem>
            ))}
          </Grid>
        </Stagger>
      </Container>
    </Section>
  );
}
