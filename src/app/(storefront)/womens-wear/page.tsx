import type { Metadata } from "next";
import {
  DEFAULT_WOMENS_RUNWAY_INDEX,
  womensWearRunwayLooks,
} from "@/data/womens-wear/womens-wear.data";
import type { CategoryArcItem } from "@/features/category-arc/model/category-arc.types";
import { CategoryArcExperience } from "@/features/category-arc/ui/CategoryArcExperience";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Women's Wear",
  description:
    "Explore Women's Wear categories — Festive Co-ord Sets, Maxi Dresses, Kurta & Ethnic Sets, Sarees, Blazers & Suiting, Coats & Knitwear, and Indo-Western Capes.",
};

const womensArcItems: CategoryArcItem[] = womensWearRunwayLooks.map((look) => ({
  id: look.id,
  title: look.categoryName,
  tagline: look.description,
  href: look.href,
  imageSrc: look.garmentImageSrc ?? look.imageSrc,
  imageAlt: look.garmentImageAlt ?? look.imageAlt,
}));

export default function WomensWearPage() {
  return (
    <main className="flex-1">
      <CategoryArcExperience
        eyebrow="Women's Wear · Curated Categories"
        subtitle="Browse our womenswear silhouettes — spin to explore or click to open."
        items={womensArcItems}
        initialIndex={DEFAULT_WOMENS_RUNWAY_INDEX}
        ctaLabel="Explore Category →"
        backHref={ROUTES.home}
        backLabel="Home"
      />
    </main>
  );
}
