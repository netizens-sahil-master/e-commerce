import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import {
  getAllMensWearRailSlugs,
  getMensWearRailBySlug,
} from "@/data/categories/category-rail.data";
import { ROUTES } from "@/shared/config/routes";

export interface LegacyMensWearCategoryProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllMensWearRailSlugs().map((slug) => ({ slug }));
}

async function LegacyMensWearCategoryRedirectContent({
  params,
}: LegacyMensWearCategoryProps) {
  const { slug } = await params;

  if (!getMensWearRailBySlug(slug)) {
    notFound();
  }

  return redirect(ROUTES.mensWearCategory(slug));
}

/**
 * Preserves legacy `/mens-wear/<clothing-slug>` URLs by redirecting to the
 * canonical department-scoped `/mens-wear/clothing/<slug>` route.
 */
export default function LegacyMensWearCategoryRedirect(
  props: LegacyMensWearCategoryProps,
) {
  return (
    <Suspense fallback={null}>
      <LegacyMensWearCategoryRedirectContent {...props} />
    </Suspense>
  );
}
