import { AppLink, Button, Container, Section } from "@/shared/ui";

export default function ProductNotFound() {
  return (
    <main className="flex min-h-[60vh] items-center">
      <Container>
        <Section className="mx-auto max-w-lg text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-fg-muted">
            Product Not Found
          </p>
          <h1 className="mt-3 font-serif text-3xl font-medium tracking-tight sm:text-4xl">
            We couldn&apos;t find that item
          </h1>
          <p className="mt-3 text-sm text-fg-muted">
            It may have been archived or the link might be incorrect.
          </p>
          <div className="mt-7 flex justify-center">
            <AppLink href="/">
              <Button variant="primary">Browse all products</Button>
            </AppLink>
          </div>
        </Section>
      </Container>
    </main>
  );
}

