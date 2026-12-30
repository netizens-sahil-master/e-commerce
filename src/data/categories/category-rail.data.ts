import type { Product } from "@/entities/product/model/product.types";
import { ROUTES } from "@/shared/config/routes";
import { mensWearRingLooks } from "@/data/mens-wear/mens-wear.data";
import { mensWearExtraProducts } from "@/data/products/mens-wear-products.data";
import { womensWearExtraProducts } from "@/data/products/womens-wear-products.data";
import { womensWearRunwayLooks } from "@/data/womens-wear/womens-wear.data";

export const CATEGORY_RAIL_ITEMS_PER_BATCH = 5;

export type CategoryGarmentType =
  | "shirt"
  | "kurta"
  | "tshirt"
  | "suit"
  | "hoodie"
  | "jacket";

export interface CategoryRailItem {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  priceMinor: number;
  currency: "INR";
  cutoutSrc: string;
  backCutoutSrc?: string;
  glbSrc?: string;
  garmentType?: CategoryGarmentType;
  alt: string;
  productSlug: string;
  variantId?: string;
}

export type CategoryDisplayMode = "hanger-rail";

export interface CategoryRailCollection {
  slug: string;
  title: string;
  eyebrow: string;
  tagline: string;
  description: string;
  displayMode: CategoryDisplayMode;
  holderLabel: string;
  items: CategoryRailItem[];
}

export const categoryRailCollections: CategoryRailCollection[] = [
  {
    slug: "clothing",
    title: "Clothing",
    eyebrow: "NEW COLLECTIONS · CLOTHING",
    tagline: "Tailored Garments & Daily Wear",
    description:
      "Heavyweight European flax linen, structured overshirts, and extra-fine merino layers suspended on our studio rack.",
    displayMode: "hanger-rail",
    holderLabel: "Hanger Rail",
    items: [
      {
        id: "cloth-multi-color-shirt",
        name: "Artisanal Multi-Color Shirt",
        subtitle: "180 GSM yarn-dyed cotton with tonal color-block paneling",
        badge: "NEW",
        priceMinor: 389900,
        currency: "INR",
        cutoutSrc: "/media/products/multi-color-shirt.webp",
        garmentType: "shirt",
        alt: "Artisanal Multi-Color Shirt",
        productSlug: "multi-color-shirt",
        variantId: "multi-shirt-m",
      },
      {
        id: "cloth-designer-tshirt",
        name: "Atelier Graphic Designer Tee",
        subtitle: "260 GSM heavyweight organic cotton jersey in warm ecru",
        badge: "NEW",
        priceMinor: 219900,
        currency: "INR",
        cutoutSrc: "/media/products/designer-tshirt.webp",
        garmentType: "tshirt",
        alt: "Atelier Graphic Designer Tee",
        productSlug: "designer-tshirt",
        variantId: "designer-tee-m",
      },
      {
        id: "cloth-suit-green",
        name: "Tailored Emerald Wool Suit",
        subtitle: "Super 120s merino wool · Half-canvas notch-lapel tailoring",
        badge: "TAILORED",
        priceMinor: 1299900,
        currency: "INR",
        cutoutSrc: "/media/products/suit-green.webp",
        garmentType: "suit",
        alt: "Tailored Emerald Wool Suit",
        productSlug: "suit-green",
        variantId: "suit-green-m",
      },
      {
        id: "cloth-kurta-designer",
        name: "Embroidered Designer Kurta",
        subtitle: "Hand-loomed mulberry silk-cotton with tonal threadwork",
        badge: "ARTISAN",
        priceMinor: 549900,
        currency: "INR",
        cutoutSrc: "/media/products/kurta-designer.webp",
        garmentType: "kurta",
        alt: "Embroidered Designer Kurta",
        productSlug: "kurta-designer",
        variantId: "kurta-designer-m",
      },
      {
        id: "cloth-suit-white",
        name: "Ivory Double-Breasted Suit",
        subtitle: "Linen-wool hopsack weave with structured peak lapels",
        badge: "LIMITED",
        priceMinor: 1349900,
        currency: "INR",
        cutoutSrc: "/media/products/suit-white.webp",
        garmentType: "suit",
        alt: "Ivory Double-Breasted Suit",
        productSlug: "suit-white",
        variantId: "suit-white-m",
      },
      {
        id: "cloth-woolen-jacket",
        name: "Heavyweight Melton Woolen Jacket",
        subtitle: "480 GSM virgin melton wool with storm-flap collar",
        badge: "-16%",
        priceMinor: 799900,
        currency: "INR",
        cutoutSrc: "/media/products/woolen-jacket.webp",
        garmentType: "jacket",
        alt: "Heavyweight Melton Woolen Jacket",
        productSlug: "woolen-jacket",
        variantId: "woolen-jacket-m",
      },
      {
        id: "cloth-hoodie",
        name: "Structured Loopback Studio Hoodie",
        subtitle: "440 GSM sage organic French terry · Double-lined hood",
        badge: "CORE",
        priceMinor: 429900,
        currency: "INR",
        cutoutSrc: "/media/products/hoodie.webp",
        garmentType: "hoodie",
        alt: "Structured Loopback Studio Hoodie",
        productSlug: "hoodie",
        variantId: "hoodie-m",
      },
      {
        id: "cloth-3d-product1",
        name: "Structured Studio Jacket — Matte Black",
        subtitle: "Sculpted 3D tailored outerwear · Core GLB Edition",
        badge: "3D MODEL",
        priceMinor: 499900,
        currency: "INR",
        cutoutSrc: "/media/studio/products/linen-overshirt/cutout.webp",
        alt: "Structured Studio Jacket in Matte Black",
        productSlug: "linen-overshirt",
        variantId: "overshirt-m-black",
      },
    ],
  },
];

export function getCategoryRailBySlug(
  slug: string,
): CategoryRailCollection | undefined {
  return categoryRailCollections.find((col) => col.slug === slug);
}

export function getAllCategoryRailSlugs(): string[] {
  return categoryRailCollections.map((col) => col.slug);
}

/**
 * Maps each Men's Wear category slug strictly to standalone garment cutout
 * items (existing clothing rail items + dedicated Men's Wear products).
 * Never references full-body model images on the hanger.
 */
const MENS_WEAR_RAIL_ITEM_IDS: Record<string, readonly string[]> = {
  shirts: [
    "cloth-multi-color-shirt",
    "prod-autumn-floral-shirt",
    "prod-sage-linen-shirt",
    "prod-striped-poplin-shirt",
  ],
  "t-shirts": [
    "cloth-designer-tshirt",
    "prod-slate-boxy-tee",
    "prod-sand-pocket-tee",
  ],
  "suits-blazers": [
    "cloth-suit-green",
    "cloth-suit-white",
    "prod-charcoal-merino-blazer",
    "prod-ice-blue-jacquard-blazer",
  ],
  kurta: [
    "cloth-kurta-designer",
    "prod-sage-linen-kurta",
    "prod-navy-silk-kurta",
    "prod-champagne-zari-silk-kurta",
  ],
  "overshirts-jackets": [
    "cloth-woolen-jacket",
    "cloth-3d-product1",
    "prod-olive-chore-overshirt",
    "prod-plum-floral-embroidered-jacket",
  ],
  "hoodies-sweatshirts": [
    "cloth-hoodie",
    "prod-charcoal-terry-hoodie",
    "prod-navy-zip-hoodie",
    "prod-olive-charcoal-fleece-hoodie",
  ],
  "pants-trousers": [
    "prod-oat-pleated-linen-trouser",
    "prod-charcoal-wool-trouser",
    "prod-raw-indigo-selvedge-denim",
  ],
  sherwani: [
    "prod-champagne-brocade-sherwani",
    "prod-emerald-velvet-sherwani",
    "prod-ivory-raw-silk-sherwani",
  ],
};

const MENS_WEAR_EXTRA_GARMENT_TYPES: Record<string, CategoryGarmentType> = {
  "prod-autumn-floral-shirt": "shirt",
  "prod-sage-linen-shirt": "shirt",
  "prod-striped-poplin-shirt": "shirt",
  "prod-slate-boxy-tee": "tshirt",
  "prod-sand-pocket-tee": "tshirt",
  "prod-charcoal-merino-blazer": "suit",
  "prod-ice-blue-jacquard-blazer": "suit",
  "prod-sage-linen-kurta": "kurta",
  "prod-navy-silk-kurta": "kurta",
  "prod-champagne-zari-silk-kurta": "kurta",
  "prod-olive-chore-overshirt": "jacket",
  "prod-plum-floral-embroidered-jacket": "jacket",
  "prod-charcoal-terry-hoodie": "hoodie",
  "prod-navy-zip-hoodie": "hoodie",
  "prod-olive-charcoal-fleece-hoodie": "hoodie",
  "prod-champagne-brocade-sherwani": "kurta",
  "prod-emerald-velvet-sherwani": "kurta",
  "prod-ivory-raw-silk-sherwani": "kurta",
};

function productToRailItem(
  product: Product,
  garmentType?: CategoryGarmentType,
): CategoryRailItem {
  const primaryMedia = product.media[0];
  return {
    id: product.id,
    name: product.name,
    subtitle: product.shortDescription ?? product.description,
    badge: product.isNew ? "NEW" : undefined,
    priceMinor: product.basePrice.amountMinor,
    currency: "INR",
    cutoutSrc: primaryMedia?.src ?? "",
    ...(garmentType ? { garmentType } : {}),
    alt: primaryMedia?.alt ?? product.name,
    productSlug: product.slug,
    variantId: product.variants[0]?.id,
  };
}

function getItemsByIds(
  itemMap: ReadonlyMap<string, CategoryRailItem>,
  ids: readonly string[],
): CategoryRailItem[] {
  return ids
    .map((id) => itemMap.get(id))
    .filter((item): item is CategoryRailItem => item !== undefined);
}

const MENS_WEAR_RAIL_ITEM_BY_ID: ReadonlyMap<string, CategoryRailItem> =
  new Map(
    [
      ...(categoryRailCollections[0]?.items ?? []),
      ...mensWearExtraProducts.map((product) =>
        productToRailItem(product, MENS_WEAR_EXTRA_GARMENT_TYPES[product.id]),
      ),
    ].map((item) => [item.id, item]),
  );

interface DepartmentCollectionSeed {
  slug: string;
  categoryName: string;
  description: string;
  items: CategoryRailItem[];
}

function buildDepartmentCollection(
  departmentLabel: string,
  entry: DepartmentCollectionSeed,
): CategoryRailCollection {
  return {
    slug: entry.slug,
    title: entry.categoryName,
    eyebrow: `${departmentLabel.toUpperCase()} · ${entry.categoryName.toUpperCase()}`,
    tagline: entry.categoryName,
    description: entry.description,
    displayMode: "hanger-rail",
    holderLabel: "Hanger Rail",
    items: entry.items,
  };
}

export function getAllMensWearRailSlugs(): string[] {
  return mensWearRingLooks.map((look) => look.slug);
}

export function getMensWearRailBySlug(
  slug: string,
): CategoryRailCollection | undefined {
  const look = mensWearRingLooks.find((item) => item.slug === slug);
  if (!look) return undefined;
  const itemIds = MENS_WEAR_RAIL_ITEM_IDS[look.slug] ?? [];
  return buildDepartmentCollection("Men's Wear", {
    slug: look.slug,
    categoryName: look.categoryName,
    description: look.description,
    items: getItemsByIds(MENS_WEAR_RAIL_ITEM_BY_ID, itemIds),
  });
}

const WOMENS_WEAR_RAIL_ITEM_IDS: Record<string, readonly string[]> = {
  "festive-coord-sets": [
    "prod-mustard-mirror-coord",
    "prod-emerald-bandhani-coord",
  ],
  "maxi-dresses": [
    "prod-coral-eyelet-maxi-dress",
    "prod-indigo-blockprint-maxi",
  ],
  "kurta-sets": [
    "prod-maroon-chanderi-kurta-set",
    "prod-sage-chanderi-anarkali-set",
  ],
  sarees: [
    "prod-royal-teal-banarasi-saree",
    "prod-wine-satin-silk-saree",
  ],
  "blazers-suiting": [
    "prod-camel-tailored-blazer-suit",
    "prod-charcoal-pinstripe-suit",
  ],
  "coats-knitwear": [
    "prod-burgundy-belted-wool-coat",
    "prod-camel-ribbed-cashmere-cardigan",
  ],
  "indo-western": [
    "prod-navy-embroidered-cape-set",
    "prod-ivory-gold-dhoti-cape-set",
  ],
};

const WOMENS_WEAR_RAIL_ITEM_BY_ID: ReadonlyMap<string, CategoryRailItem> =
  new Map(
    womensWearExtraProducts.map((product) => [
      product.id,
      productToRailItem(product),
    ]),
  );

export function getAllWomensWearRailSlugs(): string[] {
  return womensWearRunwayLooks.map((look) => look.slug);
}

export function getWomensWearRailBySlug(
  slug: string,
): CategoryRailCollection | undefined {
  const look = womensWearRunwayLooks.find((item) => item.slug === slug);
  if (!look) return undefined;
  const itemIds = WOMENS_WEAR_RAIL_ITEM_IDS[look.slug] ?? [];
  const productItems = getItemsByIds(WOMENS_WEAR_RAIL_ITEM_BY_ID, itemIds);
  const items: CategoryRailItem[] =
    productItems.length > 0
      ? productItems
      : look.garmentImageSrc
        ? [
            {
              id: look.id,
              name: look.categoryName,
              subtitle: look.description,
              priceMinor: 0,
              currency: "INR",
              cutoutSrc: look.garmentImageSrc,
              alt: look.garmentImageAlt ?? look.categoryName,
              productSlug: look.slug,
            },
          ]
        : [];
  return buildDepartmentCollection("Women's Wear", {
    slug: look.slug,
    categoryName: look.categoryName,
    description: look.description,
    items,
  });
}

function buildProductSlugToHrefMap(): ReadonlyMap<string, string> {
  const map = new Map<string, string>();
  const sources: ReadonlyArray<{
    itemIdsBySlug: Record<string, readonly string[]>;
    itemMap: ReadonlyMap<string, CategoryRailItem>;
    buildHref: (slug: string) => string;
  }> = [
    {
      itemIdsBySlug: WOMENS_WEAR_RAIL_ITEM_IDS,
      itemMap: WOMENS_WEAR_RAIL_ITEM_BY_ID,
      buildHref: ROUTES.womensWearCategory,
    },
    {
      itemIdsBySlug: MENS_WEAR_RAIL_ITEM_IDS,
      itemMap: MENS_WEAR_RAIL_ITEM_BY_ID,
      buildHref: ROUTES.mensWearCategory,
    },
  ];

  for (const source of sources) {
    for (const [slug, itemIds] of Object.entries(source.itemIdsBySlug)) {
      const href = source.buildHref(slug);
      for (const item of getItemsByIds(source.itemMap, itemIds)) {
        if (!map.has(item.productSlug)) {
          map.set(item.productSlug, href);
        }
      }
    }
  }

  return map;
}

const PRODUCT_SLUG_TO_RAIL_HREF = buildProductSlugToHrefMap();

const DEPARTMENT_ROOT_HREFS: Readonly<Record<string, string>> = {
  "mens-wear": ROUTES.mensWear,
  "womens-wear": ROUTES.womensWear,
  "kids-wear": ROUTES.kidsWear,
};

/**
 * Resolves the fallback collection/hanger-rail route for a product when no explicit
 * `sourceHref` was recorded in persisted cart state. Scales naturally as new
 * departments (e.g. kids-wear) and sub-collections are added to ROUTES and rails.
 */
export function getProductRailHref(
  productSlug: string,
  categoryId: string,
): string {
  const railHref = PRODUCT_SLUG_TO_RAIL_HREF.get(productSlug);
  if (railHref) return railHref;
  return DEPARTMENT_ROOT_HREFS[categoryId] ?? ROUTES.category(categoryId);
}
