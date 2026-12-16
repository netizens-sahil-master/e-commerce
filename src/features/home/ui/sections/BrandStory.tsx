import type { BrandStoryConfig } from "@/features/home/model/homepage.types";
import { Reveal, Stagger, StaggerItem, TextReveal } from "@/shared/animations";
import { Container, Grid, Section } from "@/shared/ui";

export interface BrandStoryProps {
  config: BrandStoryConfig;
}

/**
 * Minimalist brand story and core craft pillars section.
 */
export function BrandStory({ config }: BrandStoryProps) {
  return (
    <Section id={config.id} className="scroll-mt-20 border-t border-border">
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
            <p className="mt-4 text-sm leading-relaxed text-fg-muted sm:text-base">
              {config.body}
            </p>
          </Reveal>
        </div>

        <Stagger className="mt-10">
          <Grid cols={3}>
            {config.pillars.map((pillar) => (
              <StaggerItem key={pillar.title}>
                <div className="h-full rounded-md border border-border bg-surface-elevated p-6">
                  <h3 className="font-serif text-xl font-medium text-fg">
                    {pillar.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                    {pillar.description}
                  </p>
                </div>
              </StaggerItem>
            ))}
          </Grid>
        </Stagger>
      </Container>
    </Section>
  );
}

