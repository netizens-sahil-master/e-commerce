export interface MensWearCategoryLook {
  id: string;
  slug: string;
  categoryName: string;
  description: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  imageFit: "contain" | "cover";
}

/**
 * Men's Wear category types featured on the interactive orbital carousel (/mens-wear).
 * Clicking the active garment or its explore link opens the collection page.
 */
export const mensWearRingLooks: MensWearCategoryLook[] = [
  {
    id: "mens-shirts",
    slug: "shirts",
    categoryName: "Shirts",
    description: "Crisp yarn-dyed cotton, relaxed linen weaves & tonal panels.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/shirts-v3.webp",
    imageAlt: "Men's Wear — Shirts",
    imageFit: "contain",
  },
  {
    id: "mens-trousers",
    slug: "pants-trousers",
    categoryName: "Trousers & Pants",
    description: "Wide pleated linen trousers, raw selvedge denim & daily chinos.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/pents-v2.webp",
    imageAlt: "Men's Wear — Trousers and Pants",
    imageFit: "contain",
  },
  {
    id: "mens-overshirts",
    slug: "overshirts-jackets",
    categoryName: "Overshirts & Jackets",
    description: "Structured wool overshirts, chore jackets & transitional layers.",
    href: "/categories/clothing",
    imageSrc: "/media/products/woolen-jacket.webp",
    imageAlt: "Men's Wear — Overshirts and Jackets",
    imageFit: "contain",
  },
  {
    id: "mens-suits",
    slug: "suits-blazers",
    categoryName: "Suits & Blazers",
    description: "Super 120s merino wool suiting with natural shoulder roll.",
    href: "/categories/clothing",
    imageSrc: "/media/products/suit-green.webp",
    imageAlt: "Men's Wear — Suits and Blazers",
    imageFit: "contain",
  },
  {
    id: "mens-kurta",
    slug: "kurta",
    categoryName: "Kurta & Ethnic",
    description: "Silk-cotton embroidered kurtas crafted for festive calm.",
    href: "/categories/clothing",
    imageSrc: "/media/products/kurta-designer.webp",
    imageAlt: "Men's Wear — Kurta and Ethnic",
    imageFit: "contain",
  },
  {
    id: "mens-tshirts",
    slug: "t-shirts",
    categoryName: "T-Shirts & Knits",
    description: "Boxy 260 GSM organic cotton tees built to hold structure.",
    href: "/categories/clothing",
    imageSrc: "/media/products/designer-tshirt.webp",
    imageAlt: "Men's Wear — T-Shirts and Knits",
    imageFit: "contain",
  },
  {
    id: "mens-hoodies",
    slug: "hoodies-sweatshirts",
    categoryName: "Hoodies & Sweatshirts",
    description: "Structured 440 GSM loopback French terry with double-lined hood.",
    href: "/categories/clothing",
    imageSrc: "/media/products/hoodie.webp",
    imageAlt: "Men's Wear — Hoodies and Sweatshirts",
    imageFit: "contain",
  },
  {
    id: "mens-sherwani",
    slug: "sherwani",
    categoryName: "Sherwani",
    description: "Structured bandhgala silhouettes & regal double-breasted sets.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/sherwani.webp",
    imageAlt: "Men's Wear — Sherwani",
    imageFit: "contain",
  },
];

/** Default initial active index: Overshirts & Jackets */
export const DEFAULT_MENS_RING_INDEX = 2;
