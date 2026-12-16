"use client";

import { useEffect } from "react";
import { Button, Container, ErrorState, Section } from "@/shared/ui";

export interface ErrorBoundaryProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: ErrorBoundaryProps) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] items-center">
      <Container>
        <Section className="mx-auto max-w-lg">
          <ErrorState
            title="Something went wrong"
            description="An unexpected error occurred while rendering this view."
            action={
              <Button variant="primary" onClick={reset}>
                Try again
              </Button>
            }
          />
        </Section>
      </Container>
    </main>
  );
}

