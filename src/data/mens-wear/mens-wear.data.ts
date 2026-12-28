import { ROUTES } from "@/shared/config/routes";

export interface MensWearCallout {
  label: string;
  sublabel?: string;
  side: "left" | "right";
}

export interface MensWearCategoryLook {
  id: string;
  slug: string;
  categoryName: string;
  description: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  imageFit: "contain" | "cover";
  highlights?: MensWearCallout[];
}

/**
 * Men's Wear category types featured on the linear depth carousel (/mens-wear).
 * Clicking the active look or its explore link opens the collection page.
 */
export const mensWearRingLooks: MensWearCategoryLook[] = [
  {
    id: "mens-shirts",
    slug: "shirts",
    categoryName: "Shirts",
    description: "Crisp yarn-dyed cotton, relaxed linen weaves & tonal panels.",
    href: ROUTES.mensWearCategory("shirts"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-shirts.webp",
    imageAlt: "Model wearing Men's Wear striped linen shirt and tailored trousers",
    imageFit: "contain",
    highlights: [
      { label: "Yarn-Dyed Linen", side: "left" },
      { label: "Relaxed Collar Roll", sublabel: "Single-Needle Stitch", side: "right" },
      { label: "Breathable Drape", side: "right" },
    ],
  },
  {
    id: "mens-trousers",
    slug: "pants-trousers",
    categoryName: "Trousers & Pants",
    description: "Wide pleated linen trousers, raw selvedge denim & daily chinos.",
    href: ROUTES.mensWearCategory("pants-trousers"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-trousers.webp",
    imageAlt: "Model wearing Men's Wear wide pleated linen trousers",
    imageFit: "contain",
    highlights: [
      { label: "Heavyweight Cotton Tee", side: "left" },
      { label: "Double Front Pleats", sublabel: "Relaxed Tapered Leg", side: "right" },
      { label: "Full Break Hem", side: "right" },
    ],
  },
  {
    id: "mens-overshirts",
    slug: "overshirts-jackets",
    categoryName: "Overshirts & Jackets",
    description: "Structured wool overshirts, chore jackets & transitional layers.",
    href: ROUTES.mensWearCategory("overshirts-jackets"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-overshirts.webp",
    imageAlt: "Model wearing Men's Wear dark slate wool chore overshirt",
    imageFit: "contain",
    highlights: [
      { label: "Brushed Wool Twill", side: "left" },
      { label: "Utility Patch Pockets", sublabel: "Layer-Ready Fit", side: "right" },
      { label: "Structured Straight Hem", side: "right" },
    ],
  },
  {
    id: "mens-suits",
    slug: "suits-blazers",
    categoryName: "Suits & Blazers",
    description: "Super 120s merino wool suiting with natural shoulder roll.",
    href: ROUTES.mensWearCategory("suits-blazers"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-suits.webp",
    imageAlt: "Model wearing Men's Wear forest-green merino wool suit",
    imageFit: "contain",
    highlights: [
      { label: "Super 120s Merino Wool", side: "left" },
      { label: "Natural Shoulder Roll", sublabel: "Slim Tailored Fit", side: "right" },
      { label: "Soft Unstructured Drape", side: "right" },
    ],
  },
  {
    id: "mens-kurta",
    slug: "kurta",
    categoryName: "Kurta & Ethnic",
    description: "Silk-cotton embroidered kurtas crafted for festive calm.",
    href: ROUTES.mensWearCategory("kurta"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-kurta.webp",
    imageAlt: "Model wearing Men's Wear warm taupe embroidered silk-cotton kurta",
    imageFit: "contain",
    highlights: [
      { label: "Silk-Cotton Blend", side: "left" },
      { label: "Tonal Thread Placket", sublabel: "Mandarin Collar", side: "right" },
      { label: "Tailored Side Slits", side: "right" },
    ],
  },
  {
    id: "mens-tshirts",
    slug: "t-shirts",
    categoryName: "T-Shirts & Knits",
    description: "Boxy 260 GSM organic cotton tees built to hold structure.",
    href: ROUTES.mensWearCategory("t-shirts"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-tshirts.webp",
    imageAlt: "Model wearing Men's Wear boxy heavyweight washed-espresso t-shirt",
    imageFit: "contain",
    highlights: [
      { label: "260 GSM Organic Cotton", side: "left" },
      { label: "Boxy Drop Shoulder", sublabel: "Garment Washed", side: "right" },
      { label: "Bound Rib Neckline", side: "right" },
    ],
  },
  {
    id: "mens-hoodies",
    slug: "hoodies-sweatshirts",
    categoryName: "Hoodies & Sweatshirts",
    description: "Structured 440 GSM loopback French terry with double-lined hood.",
    href: ROUTES.mensWearCategory("hoodies-sweatshirts"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-hoodies.webp",
    imageAlt: "Model wearing Men's Wear forest-olive heavyweight hoodie",
    imageFit: "contain",
    highlights: [
      { label: "440 GSM French Terry", side: "left" },
      { label: "Double-Lined Hood", sublabel: "No-Drawstring Clean", side: "right" },
      { label: "Dense Rib Cuffs", side: "right" },
    ],
  },
  {
    id: "mens-sherwani",
    slug: "sherwani",
    categoryName: "Sherwani",
    description: "Structured bandhgala silhouettes & regal double-breasted sets.",
    href: ROUTES.mensWearCategory("sherwani"),
    imageSrc: "/media/studio/categories/mens-wear/models/model-sherwani.webp",
    imageAlt: "Model wearing Men's Wear warm ivory bandhgala sherwani",
    imageFit: "contain",
    highlights: [
      { label: "Raw Silk Weave", side: "left" },
      { label: "Hand-Finished Buttons", sublabel: "Bandhgala Collar", side: "right" },
      { label: "Clean Tailored Fit", side: "right" },
    ],
  },
];

/** Default initial active index: Overshirts & Jackets */
export const DEFAULT_MENS_RING_INDEX = 2;
