import { AppLink, Button, Container, Section } from "@/shared/ui";

export default function NotFound() {
  return (
    <main className="flex min-h-[70vh] items-center">
      <Container>
        <Section className="mx-auto max-w-lg text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-fg-muted">
            404 — Not Found
          </p>
          <h1 className="mt-3 font-serif text-4xl font-medium tracking-tight sm:text-5xl">
            Page not found
          </h1>
          <p className="mt-4 text-sm text-fg-muted">
            The page or product you are looking for may have moved or is no
            longer available.
          </p>
          <div className="mt-8 flex justify-center">
            <AppLink href="/">
              <Button variant="primary">Return to storefront</Button>
            </AppLink>
          </div>
        </Section>
      </Container>
    </main>
  );
}

