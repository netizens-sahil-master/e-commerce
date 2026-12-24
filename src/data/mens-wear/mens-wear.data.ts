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
 * Men's Wear category types featured on the studio turntable showcase (/mens-wear).
 * Clicking the active look or its explore link opens the collection page.
 */
export const mensWearRingLooks: MensWearCategoryLook[] = [
  {
    id: "mens-shirts",
    slug: "shirts",
    categoryName: "Shirts",
    description: "Crisp yarn-dyed cotton, relaxed linen weaves & tonal panels.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-shirts.webp",
    imageAlt: "Model wearing Men's Wear striped linen shirt and tailored trousers",
    imageFit: "contain",
  },
  {
    id: "mens-trousers",
    slug: "pants-trousers",
    categoryName: "Trousers & Pants",
    description: "Wide pleated linen trousers, raw selvedge denim & daily chinos.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-trousers.webp",
    imageAlt: "Model wearing Men's Wear wide pleated linen trousers",
    imageFit: "contain",
  },
  {
    id: "mens-overshirts",
    slug: "overshirts-jackets",
    categoryName: "Overshirts & Jackets",
    description: "Structured wool overshirts, chore jackets & transitional layers.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-overshirts.webp",
    imageAlt: "Model wearing Men's Wear dark slate wool chore overshirt",
    imageFit: "contain",
  },
  {
    id: "mens-suits",
    slug: "suits-blazers",
    categoryName: "Suits & Blazers",
    description: "Super 120s merino wool suiting with natural shoulder roll.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-suits.webp",
    imageAlt: "Model wearing Men's Wear forest-green merino wool suit",
    imageFit: "contain",
  },
  {
    id: "mens-kurta",
    slug: "kurta",
    categoryName: "Kurta & Ethnic",
    description: "Silk-cotton embroidered kurtas crafted for festive calm.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-kurta.webp",
    imageAlt: "Model wearing Men's Wear warm taupe embroidered silk-cotton kurta",
    imageFit: "contain",
  },
  {
    id: "mens-tshirts",
    slug: "t-shirts",
    categoryName: "T-Shirts & Knits",
    description: "Boxy 260 GSM organic cotton tees built to hold structure.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-tshirts.webp",
    imageAlt: "Model wearing Men's Wear boxy heavyweight washed-espresso t-shirt",
    imageFit: "contain",
  },
  {
    id: "mens-hoodies",
    slug: "hoodies-sweatshirts",
    categoryName: "Hoodies & Sweatshirts",
    description: "Structured 440 GSM loopback French terry with double-lined hood.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-hoodies.webp",
    imageAlt: "Model wearing Men's Wear forest-olive heavyweight hoodie",
    imageFit: "contain",
  },
  {
    id: "mens-sherwani",
    slug: "sherwani",
    categoryName: "Sherwani",
    description: "Structured bandhgala silhouettes & regal double-breasted sets.",
    href: "/categories/clothing",
    imageSrc: "/media/studio/categories/mens-wear/models/model-sherwani.webp",
    imageAlt: "Model wearing Men's Wear warm ivory bandhgala sherwani",
    imageFit: "contain",
  },
];

/** Default initial active index: Overshirts & Jackets */
export const DEFAULT_MENS_RING_INDEX = 2;
