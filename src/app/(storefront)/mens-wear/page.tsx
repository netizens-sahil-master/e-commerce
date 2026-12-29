import type { Metadata } from "next";
import {
  DEFAULT_MENS_RING_INDEX,
  mensWearRingLooks,
} from "@/data/mens-wear/mens-wear.data";
import type { CategoryArcItem } from "@/features/category-arc/model/category-arc.types";
import { CategoryArcExperience } from "@/features/category-arc/ui/CategoryArcExperience";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Men's Wear",
  description:
    "Browse every silhouette across our Men's Wear collection — Shirts, Trousers & Pants, Overshirts & Jackets, Kurta & Ethnic, Sherwani, Suits & Blazers, T-Shirts & Knits, and Hoodies & Sweatshirts.",
};

const MENS_CUTOUT_OVERRIDES: Record<string, string> = {
  "mens-shirts": "/media/products/multi-color-shirt.webp",
  "mens-overshirts": "/media/products/woolen-jacket.webp",
  "mens-suits": "/media/products/suit-green.webp",
  "mens-kurta": "/media/products/kurta-designer.webp",
  "mens-tshirts": "/media/products/designer-tshirt.webp",
  "mens-hoodies": "/media/products/hoodie.webp",
  "mens-sherwani": "/media/products/suit-white.webp",
};

const mensArcItems: CategoryArcItem[] = mensWearRingLooks.map((look) => ({
  id: look.id,
  title: look.categoryName,
  tagline: look.description,
  href: look.href,
  imageSrc: MENS_CUTOUT_OVERRIDES[look.id] ?? look.imageSrc,
  imageAlt: look.imageAlt,
}));

export default function MensWearPage() {
  return (
    <main className="flex-1">
      <CategoryArcExperience
        eyebrow="Men's Wear · Curated Categories"
        subtitle="Browse our menswear silhouettes — spin to explore or click to open."
        items={mensArcItems}
        initialIndex={DEFAULT_MENS_RING_INDEX}
        ctaLabel="Explore Category →"
        backHref={ROUTES.home}
        backLabel="Home"
      />
    </main>
  );
}
