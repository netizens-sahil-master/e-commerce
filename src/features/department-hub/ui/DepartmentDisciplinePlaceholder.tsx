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

export interface DepartmentDisciplinePlaceholderProps {
  departmentName: string;
  disciplineName: string;
  description: string;
  imageSrc: string;
  imageAlt: string;
  backHref: string;
  backLabel: string;
  secondaryHref?: string;
  secondaryLabel?: string;
}

/**
 * Reusable editorial placeholder for department-scoped disciplines whose
 * dedicated product catalogs are still in studio preparation.
 */
export function DepartmentDisciplinePlaceholder({
  departmentName,
  disciplineName,
  description,
  imageSrc,
  imageAlt,
  backHref,
  backLabel,
  secondaryHref,
  secondaryLabel,
}: DepartmentDisciplinePlaceholderProps) {
  return (
    <Section className="pt-8 pb-20 sm:pt-12 sm:pb-28">
      <Container>
        <BackButton
          fallbackHref={backHref}
          label={`${departmentName} // ${disciplineName}`}
          hoverLabel={backLabel}
        />

        <div className="mt-8 grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated p-2">
              <MediaFrame ratio="3/4" className="rounded-xl bg-surface">
                <AppImage
                  src={imageSrc}
                  alt={imageAlt}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 40vw"
                  className="object-cover"
                />
              </MediaFrame>
            </div>
          </div>

          <div className="lg:col-span-7">
            <Badge variant="neutral">Launching Soon</Badge>
            <h1 className="mt-4 font-serif text-4xl font-medium tracking-tight text-fg sm:text-5xl">
              {departmentName} {disciplineName}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-fg-muted">
              {description}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <AppLink href={backHref}>
                <Button variant="primary">{backLabel}</Button>
              </AppLink>
              {secondaryHref && secondaryLabel ? (
                <AppLink href={secondaryHref}>
                  <Button variant="secondary">{secondaryLabel}</Button>
                </AppLink>
              ) : null}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

