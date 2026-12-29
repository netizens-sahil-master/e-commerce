import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDepartmentBySlug } from "@/data/departments/departments.data";
import { ROUTES } from "@/shared/config/routes";
import {
  AppImage,
  AppLink,
  BackButton,
  Badge,
  Button,
  Container,
  MediaFrame,
  Section,
} from "@/shared/ui";

export const metadata: Metadata = {
  title: "Kids' Wear",
  description:
    "Soft organic cotton knits and play-ready everyday essentials — launching soon.",
};

export default function KidsWearPage() {
  const department = getDepartmentBySlug("kids-wear");
  if (!department) notFound();

  return (
    <Section className="pt-8 pb-20 sm:pt-12 sm:pb-28">
      <Container>
        <BackButton
          fallbackHref={ROUTES.departments}
          label="Departments"
          hoverLabel="Back to Departments"
        />

        <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated p-2">
              <MediaFrame ratio="3/4" className="rounded-xl bg-surface">
                <AppImage
                  src={department.imageSrc}
                  alt={department.imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover object-top"
                />
              </MediaFrame>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Badge variant="neutral">Coming Soon</Badge>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-fg sm:text-5xl">
              {department.name}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-fg-muted">
              {department.description} Our Kids&apos; Wear collection is
              currently in studio preparation — explore Men&apos;s and
              Women&apos;s collections in the meantime.
            </p>
            <p className="mt-4 font-mono text-[11px] tracking-[0.18em] text-fg-muted uppercase">
              {department.subCategoriesLabel}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <AppLink href={ROUTES.mensWear}>
                <Button variant="primary">Explore Men&apos;s Wear</Button>
              </AppLink>
              <AppLink href={ROUTES.womensWear}>
                <Button variant="secondary">Explore Women&apos;s Wear</Button>
              </AppLink>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

