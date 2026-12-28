import type { EditorialLook } from "@/data/looks/looks.data";
import type { PartnersShowcaseConfig } from "@/features/home/model/homepage.types";
import { HairlineRule } from "@/shared/animations";
import { Section } from "@/shared/ui";
import { CategoryExpandableCarousel } from "./CategoryExpandableCarousel";

export interface PartnersSectionProps {
  config: PartnersShowcaseConfig;
  partners: EditorialLook[];
}

/**
 * Curated Partners & Material Houses section on the homepage:
 * Reuses CategoryExpandableCarousel for smooth hover-expand editorial storytelling.
 */
export function PartnersSection({ config, partners }: PartnersSectionProps) {
  if (partners.length === 0) return null;

  return (
    <Section id={config.id} className="scroll-mt-20 overflow-x-clip bg-bg">
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        <HairlineRule className="mb-8" />
        <div className="max-w-xl">
          <p className="font-mono text-[11px] font-medium uppercase tracking-[0.22em] text-fg-muted">
            {config.eyebrow}
          </p>
          <h2 className="mt-1.5 font-sans text-2xl font-extrabold uppercase tracking-[-0.03em] text-fg sm:text-3xl">
            {config.title}
          </h2>
          <p className="mt-1.5 text-sm text-fg-muted">{config.subtitle}</p>
        </div>

        <div className="mt-6">
          <CategoryExpandableCarousel categories={partners} />
        </div>
      </div>
    </Section>
  );
}

