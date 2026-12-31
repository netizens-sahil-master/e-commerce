import { Suspense } from "react";
import { notFound, redirect } from "next/navigation";
import {
  getAllWomensWearRailSlugs,
  getWomensWearRailBySlug,
} from "@/data/categories/category-rail.data";
import { ROUTES } from "@/shared/config/routes";

export interface LegacyWomensWearCategoryProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return getAllWomensWearRailSlugs().map((slug) => ({ slug }));
}

async function LegacyWomensWearCategoryRedirectContent({
  params,
}: LegacyWomensWearCategoryProps) {
  const { slug } = await params;

  if (!getWomensWearRailBySlug(slug)) {
    notFound();
  }

  return redirect(ROUTES.womensWearCategory(slug));
}

/**
 * Preserves legacy `/womens-wear/<clothing-slug>` URLs by redirecting to the
 * canonical department-scoped `/womens-wear/clothing/<slug>` route.
 */
export default function LegacyWomensWearCategoryRedirect(
  props: LegacyWomensWearCategoryProps,
) {
  return (
    <Suspense fallback={null}>
      <LegacyWomensWearCategoryRedirectContent {...props} />
    </Suspense>
  );
}
