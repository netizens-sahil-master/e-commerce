import { ROUTES } from "@/shared/config/routes";

export interface WomensWearCategoryLook {
  id: string;
  slug: string;
  categoryName: string;
  description: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  imageFit: "contain" | "cover";
  /** Standalone ghost-mannequin garment cutout (no model, transparent background) for the vertical dial. */
  garmentImageSrc?: string;
  garmentImageAlt?: string;
}

/**
 * Women's Wear looks featured on the straight left-to-right runway walk (/womens-wear).
 * Studio full-body WebP assets live in `public/media/studio/categories/womens-wear/`.
 * Standalone ghost-mannequin garment cutouts live in `public/media/studio/categories/womens-wear/garments/`.
 */
export const womensWearRunwayLooks: WomensWearCategoryLook[] = [
  {
    id: "womens-festive-coord",
    slug: "festive-coord-sets",
    categoryName: "Festive Co-ord Sets",
    description: "Marigold tiered tops, block-printed palazzos & sheer forest-green layers.",
    href: ROUTES.womensWearCategory("festive-coord-sets"),
    imageSrc: "/media/studio/categories/womens-wear/festive-coord.webp",
    imageAlt: "Women's Wear — Festive Co-ord Sets",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/festive-coord.webp",
    garmentImageAlt: "Festive Co-ord Set garment",
  },
  {
    id: "womens-maxi-dresses",
    slug: "maxi-dresses",
    categoryName: "Maxi Dresses",
    description: "Airy sky-blue floral block-print cotton dresses with flutter sleeves.",
    href: ROUTES.womensWearCategory("maxi-dresses"),
    imageSrc: "/media/studio/categories/womens-wear/maxi-dress.webp",
    imageAlt: "Women's Wear — Maxi Dresses",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/maxi-dress.webp",
    garmentImageAlt: "Maxi Dress garment",
  },
  {
    id: "womens-kurta-sets",
    slug: "kurta-sets",
    categoryName: "Kurta & Ethnic Sets",
    description: "Rich terracotta silk-cotton kurtas finished with fine ivory threadwork.",
    href: ROUTES.womensWearCategory("kurta-sets"),
    imageSrc: "/media/studio/categories/womens-wear/kurta-set.webp",
    imageAlt: "Women's Wear — Kurta and Ethnic Sets",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/kurta-set.webp",
    garmentImageAlt: "Kurta and Ethnic Set garment",
  },
  {
    id: "womens-sarees",
    slug: "sarees",
    categoryName: "Sarees",
    description: "Fluid dusty-rose georgette silk draped with antique-gold zari borders.",
    href: ROUTES.womensWearCategory("sarees"),
    imageSrc: "/media/studio/categories/womens-wear/saree.webp",
    imageAlt: "Women's Wear — Sarees",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/saree.webp",
    garmentImageAlt: "Saree garment",
  },
  {
    id: "womens-blazer-suiting",
    slug: "blazers-suiting",
    categoryName: "Blazers & Suiting",
    description: "Ivory linen single-breasted tailoring paired with wide-leg trousers.",
    href: ROUTES.womensWearCategory("blazers-suiting"),
    imageSrc: "/media/studio/categories/womens-wear/blazer-suit.webp",
    imageAlt: "Women's Wear — Blazers and Suiting",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/blazer-suit.webp",
    garmentImageAlt: "Blazer and Suiting garment",
  },
  {
    id: "womens-coats-knits",
    slug: "coats-knitwear",
    categoryName: "Coats & Knitwear",
    description: "Longline warm-oatmeal wool trenches layered over ribbed-knit dresses.",
    href: ROUTES.womensWearCategory("coats-knitwear"),
    imageSrc: "/media/studio/categories/womens-wear/coat-knit.webp",
    imageAlt: "Women's Wear — Coats and Knitwear",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/coat-knit.webp",
    garmentImageAlt: "Coat and Knitwear garment",
  },
  {
    id: "womens-indo-western",
    slug: "indo-western",
    categoryName: "Indo-Western Capes",
    description: "Flowing dusty-sage pleated chiffon capes over sculpted ivory jumpsuits.",
    href: ROUTES.womensWearCategory("indo-western"),
    imageSrc: "/media/studio/categories/womens-wear/indo-western.webp",
    imageAlt: "Women's Wear — Indo-Western Capes",
    imageFit: "contain",
    garmentImageSrc: "/media/studio/categories/womens-wear/garments/indo-western.webp",
    garmentImageAlt: "Indo-Western Cape garment",
  },
];

/** Default hero look positioned front-right on first load */
export const DEFAULT_WOMENS_RUNWAY_INDEX = 0;
