import type { BrandStoryConfig } from "@/features/home/model/homepage.types";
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
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-fg-muted">
            {config.eyebrow}
          </p>
          <h2 className="mt-2 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            {config.title}
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-fg-muted sm:text-base">
            {config.body}
          </p>
        </div>

        <Grid cols={3} className="mt-10">
          {config.pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-md border border-border bg-surface-elevated p-6"
            >
              <h3 className="font-serif text-xl font-medium text-fg">
                {pillar.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-fg-muted">
                {pillar.description}
              </p>
            </div>
          ))}
        </Grid>
      </Container>
    </Section>
  );
}

