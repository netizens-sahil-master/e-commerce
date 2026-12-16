import { siteConfig } from "@/shared/config/site.config";
import { Badge, Container, Section } from "@/shared/ui";

export default function HomePageRoute() {
  return (
    <main className="flex-1">
      <Section>
        <Container className="max-w-3xl">
          <Badge variant="neutral">Phase 0 — Foundation Ready</Badge>
          <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
            {siteConfig.name}
          </h1>
          <p className="mt-4 text-base text-fg-muted sm:text-lg">
            {siteConfig.tagline}
          </p>
        </Container>
      </Section>
    </main>
  );
}

