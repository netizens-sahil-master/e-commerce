import { ROUTES } from "@/shared/config/routes";
import { AppLink, Container, EmptyState, Section } from "@/shared/ui";

export default function CategoryNotFound() {
  return (
    <main className="flex-1">
      <Section>
        <Container>
          <EmptyState
            title="Category not found"
            description="The category department you are looking for does not exist or has moved."
            action={
              <AppLink
                href={ROUTES.lookbook}
                className="inline-flex h-11 items-center justify-center rounded-pill bg-accent px-6 text-sm font-medium text-accent-fg transition-opacity hover:opacity-90"
              >
                Back to Category Wheel
              </AppLink>
            }
          />
        </Container>
      </Section>
    </main>
  );
}

