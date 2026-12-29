import type { Product } from "@/entities/product/model/product.types";

interface WomensWearProductSeed {
  id: string;
  slug: string;
  skuPrefix: string;
  name: string;
  shortDescription: string;
  description: string;
  tags: string[];
  priceMinor: number;
  compareAtPriceMinor?: number;
  imageSrc: string;
  imageAlt: string;
  colorId: string;
  colorLabel: string;
  colorSwatch: string;
  craftNote: string;
  fitNote: string;
  fabric: string;
  detailLabel: string;
  detailValue: string;
  isNew?: boolean;
  rating: number;
  reviewCount: number;
  sizes?: Array<{ id: string; label: string }>;
}

const DEFAULT_WOMENS_SIZES = [
  { id: "s", label: "S" },
  { id: "m", label: "M" },
  { id: "l", label: "L" },
];

const FREE_SIZE_SAREE = [{ id: "free", label: "Free Size" }];

function buildWomensProduct(seed: WomensWearProductSeed): Product {
  const sizes = seed.sizes ?? DEFAULT_WOMENS_SIZES;
  const mediaId = `${seed.slug}-main`;

  return {
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    shortDescription: seed.shortDescription,
    description: seed.description,
    categoryId: "womens-wear",
    tags: seed.tags,
    basePrice: { amountMinor: seed.priceMinor, currency: "INR" },
    ...(seed.compareAtPriceMinor
      ? {
          compareAtPrice: {
            amountMinor: seed.compareAtPriceMinor,
            currency: "INR",
          },
        }
      : {}),
    motionPreset: "turn",
    ...(seed.isNew ? { isNew: true } : {}),
    rating: seed.rating,
    reviewCount: seed.reviewCount,
    craftNote: seed.craftNote,
    fitNote: seed.fitNote,
    media: [
      {
        id: mediaId,
        type: "image",
        src: seed.imageSrc,
        alt: seed.imageAlt,
        width: 864,
        height: 1152,
      },
    ],
    optionGroups: [
      {
        id: "size",
        name: "Size",
        displayType: "pills",
        values: sizes,
      },
      {
        id: "color",
        name: "Color",
        displayType: "swatch",
        values: [
          {
            id: seed.colorId,
            label: seed.colorLabel,
            swatch: seed.colorSwatch,
          },
        ],
      },
    ],
    variants: sizes.map((size) => ({
      id: `${seed.slug}-${size.id}`,
      sku: `${seed.skuPrefix}-${size.label.toUpperCase().replace(/\s+/g, "")}`,
      optionValueIds: { size: size.id, color: seed.colorId },
      mediaId,
      available: true,
    })),
    attributes: [
      { group: "Material", label: "Fabric", value: seed.fabric },
      { group: "Craft", label: seed.detailLabel, value: seed.detailValue },
      { group: "Care", label: "Care", value: "Gentle dry clean recommended" },
    ],
  };
}

/**
 * Type-specific Women's Wear products backed by standalone ghost-mannequin studio cutouts
 * under `public/media/studio/products/womens-wear/`.
 */
export const womensWearExtraProducts: Product[] = [
  // Festive Co-ord Sets
  buildWomensProduct({
    id: "prod-mustard-mirror-coord",
    slug: "mustard-mirror-coord",
    skuPrefix: "WFC-MMC",
    name: "Mustard Mirror-Work Jacket Co-ord",
    shortDescription:
      "Cropped embroidered silk-cotton jacket paired with flared pleated palazzos.",
    description:
      "A radiant mustard yellow festive co-ord set featuring a notched-collar cropped jacket finished with antique mirror-work and floral resham embroidery, styled with sweeping pleated palazzo trousers.",
    tags: ["festive", "coord", "festive-coord-sets", "mirror-work", "silk"],
    priceMinor: 749900,
    compareAtPriceMinor: 899900,
    imageSrc:
      "/media/studio/products/womens-wear/festive-coord-sets/mustard-mirror-coord.webp",
    imageAlt: "Mustard Mirror-Work Jacket Co-ord front cutout",
    colorId: "mustard-gold",
    colorLabel: "Mustard Gold",
    colorSwatch: "#c89624",
    craftNote: "Hand Mirror-Work · Resham Floral Embroidery",
    fitNote: "Cropped structured jacket · High-waisted flared palazzo",
    fabric: "Chanderi Silk-Cotton Blend",
    detailLabel: "Embroidery",
    detailValue: "Antique mirror & floral resham threadwork",
    isNew: true,
    rating: 4.9,
    reviewCount: 28,
  }),

  // Maxi Dresses
  buildWomensProduct({
    id: "prod-coral-eyelet-maxi-dress",
    slug: "coral-eyelet-maxi-dress",
    skuPrefix: "WMD-CEM",
    name: "Coral Terracotta Eyelet Maxi Dress",
    shortDescription:
      "Tiered cotton-silk maxi dress with smocked bodice & eyelet embroidery.",
    description:
      "Breezy coral terracotta maxi dress shaped with a flattering square neckline, soft puffed half sleeves, a smocked bodice, and three tiered ruffles finished with delicate tonal eyelet embroidery.",
    tags: ["dress", "maxi", "maxi-dresses", "eyelet", "summer"],
    priceMinor: 499900,
    compareAtPriceMinor: 589900,
    imageSrc:
      "/media/studio/products/womens-wear/maxi-dresses/coral-eyelet-maxi-dress.webp",
    imageAlt: "Coral Terracotta Eyelet Maxi Dress front cutout",
    colorId: "coral-terracotta",
    colorLabel: "Coral Terracotta",
    colorSwatch: "#d4735e",
    craftNote: "Tonal Eyelet Embroidery · Smocked Bodice",
    fitNote: "Fitted smocked bust · Flowing ankle-length skirt",
    fabric: "100% Cotton-Silk Voile",
    detailLabel: "Hem",
    detailValue: "Three-tier ruffled eyelet hem",
    isNew: true,
    rating: 4.8,
    reviewCount: 34,
  }),
  buildWomensProduct({
    id: "prod-indigo-blockprint-maxi",
    slug: "indigo-blockprint-maxi",
    skuPrefix: "WMD-IBM",
    name: "Indigo Block-Print Belted Maxi Dress",
    shortDescription:
      "Hand block-printed organic cotton maxi with bishop sleeves & tie belt.",
    description:
      "Deep indigo cotton maxi dress printed by hand with delicate ivory botanical motifs. Designed with a mandarin tie-neck collar, airy three-quarter bishop sleeves, matching fabric waist belt, and sweeping tiered skirt.",
    tags: ["dress", "maxi", "maxi-dresses", "block-print", "cotton"],
    priceMinor: 469900,
    imageSrc:
      "/media/studio/products/womens-wear/maxi-dresses/indigo-blockprint-maxi.webp",
    imageAlt: "Indigo Block-Print Belted Maxi Dress front cutout",
    colorId: "indigo-blue",
    colorLabel: "Deep Indigo",
    colorSwatch: "#24344d",
    craftNote: "Hand Block-Printed · Organic Cotton",
    fitNote: "Relaxed silhouette with removable waist tie belt",
    fabric: "100% Organic Cambric Cotton",
    detailLabel: "Print",
    detailValue: "Jaipur botanical ivory block print",
    isNew: true,
    rating: 4.9,
    reviewCount: 22,
  }),

  // Kurta & Ethnic Sets
  buildWomensProduct({
    id: "prod-maroon-chanderi-kurta-set",
    slug: "maroon-chanderi-kurta-set",
    skuPrefix: "WKS-MCK",
    name: "Maroon Chanderi Gota-Patti Kurta Set",
    shortDescription:
      "Straight Chanderi silk kurta with antique-gold neckline & matching pants.",
    description:
      "Deep maroon Chanderi silk straight kurta accented with intricate antique-gold gota patti neckline embroidery, delicate woven butti motifs, embroidered three-quarter cuffs, and tailored matching trousers.",
    tags: ["kurta", "ethnic", "kurta-sets", "chanderi", "festive"],
    priceMinor: 649900,
    compareAtPriceMinor: 759900,
    imageSrc:
      "/media/studio/products/womens-wear/kurta-sets/maroon-chanderi-kurta-set.webp",
    imageAlt: "Maroon Chanderi Gota-Patti Kurta Set front cutout",
    colorId: "deep-maroon",
    colorLabel: "Deep Maroon",
    colorSwatch: "#6e2228",
    craftNote: "Antique-Gold Gota Patti · Woven Butti Motifs",
    fitNote: "Classic straight silhouette · True to size",
    fabric: "Luminous Chanderi Silk",
    detailLabel: "Neckline",
    detailValue: "Embroidered split round collar",
    isNew: true,
    rating: 4.9,
    reviewCount: 41,
  }),
  buildWomensProduct({
    id: "prod-sage-chanderi-anarkali-set",
    slug: "sage-chanderi-anarkali-set",
    skuPrefix: "WKS-SCA",
    name: "Sage Zardozi Chanderi Anarkali Set",
    shortDescription:
      "Flared kalidar Chanderi Anarkali kurta with zardozi yoke & straight pants.",
    description:
      "Graceful muted sage green Anarkali kurta crafted in airy Chanderi with fine silver-gold zardozi floral embroidery across the keyhole yoke, embroidered cuffs, zari-edged kalidar flare, and matching fitted trousers.",
    tags: ["kurta", "anarkali", "kurta-sets", "zardozi", "ethnic"],
    priceMinor: 799900,
    imageSrc:
      "/media/studio/products/womens-wear/kurta-sets/sage-chanderi-anarkali-set.webp",
    imageAlt: "Sage Zardozi Chanderi Anarkali Set front cutout",
    colorId: "muted-sage",
    colorLabel: "Muted Sage",
    colorSwatch: "#8b9d86",
    craftNote: "Hand Zardozi Yoke · Kalidar Zari Flare",
    fitNote: "Fitted yoke flaring softly to mid-calf hem",
    fabric: "Hand-Woven Chanderi Silk-Cotton",
    detailLabel: "Silhouette",
    detailValue: "Flared kalidar Anarkali with trousers",
    isNew: true,
    rating: 5.0,
    reviewCount: 19,
  }),

  // Sarees
  buildWomensProduct({
    id: "prod-royal-teal-banarasi-saree",
    slug: "royal-teal-banarasi-saree",
    skuPrefix: "WSR-RTB",
    name: "Royal Teal Banarasi Katan Silk Saree",
    shortDescription:
      "Pure Katan silk Banarasi saree with antique-gold floral zari pallu.",
    description:
      "Woven in rich royal teal Katan silk with luminous antique-gold zari floral borders, crisp vertical pleats, delicate woven butti scattered across the drape, and a matching teal silk blouse piece.",
    tags: ["saree", "sarees", "banarasi", "silk", "wedding"],
    priceMinor: 1499900,
    compareAtPriceMinor: 1799900,
    imageSrc:
      "/media/studio/products/womens-wear/sarees/royal-teal-banarasi-saree.webp",
    imageAlt: "Royal Teal Banarasi Katan Silk Saree front cutout",
    colorId: "royal-teal",
    colorLabel: "Royal Teal",
    colorSwatch: "#0f5c73",
    craftNote: "Handloom Banarasi Zari · Pure Katan Silk",
    fitNote: "Includes 0.8m matching unstitched silk blouse piece",
    fabric: "100% Pure Katan Silk",
    detailLabel: "Length",
    detailValue: "5.5m drape + 0.8m blouse piece",
    sizes: FREE_SIZE_SAREE,
    isNew: true,
    rating: 5.0,
    reviewCount: 37,
  }),
  buildWomensProduct({
    id: "prod-wine-satin-silk-saree",
    slug: "wine-satin-silk-saree",
    skuPrefix: "WSR-WSS",
    name: "Wine Satin-Silk Scalloped Zari Saree",
    shortDescription:
      "Fluid deep wine saree bordered with scalloped antique-gold sequins.",
    description:
      "Evening-ready satin-silk designer saree in deep wine burgundy featuring glossy liquid pleats, an ornate scalloped antique-gold sequin and zari border, and a coordinated embroidered blouse.",
    tags: ["saree", "sarees", "evening", "satin-silk", "festive"],
    priceMinor: 1199900,
    imageSrc:
      "/media/studio/products/womens-wear/sarees/wine-satin-silk-saree.webp",
    imageAlt: "Wine Satin-Silk Scalloped Zari Saree front cutout",
    colorId: "wine-burgundy",
    colorLabel: "Wine Burgundy",
    colorSwatch: "#571c2b",
    craftNote: "Scalloped Sequin-Zari Border · Liquid Satin Drape",
    fitNote: "Includes 0.8m matching embroidered blouse piece",
    fabric: "Fluid Satin-Silk Blend",
    detailLabel: "Border",
    detailValue: "Scalloped antique-gold zari & sequin edge",
    sizes: FREE_SIZE_SAREE,
    isNew: true,
    rating: 4.9,
    reviewCount: 25,
  }),

  // Blazers & Suiting
  buildWomensProduct({
    id: "prod-camel-tailored-blazer-suit",
    slug: "camel-tailored-blazer-suit",
    skuPrefix: "WBS-CTB",
    name: "Camel Wool-Linen Tailored Blazer Suit",
    shortDescription:
      "Peak-lapel single-breasted blazer with wide-leg matching trousers.",
    description:
      "Sharp warm camel tailoring crafted in breathable wool-linen twill. Features peak lapels, dark tortoise buttons, flap waist pockets, and crisp high-waisted wide-leg matching trousers.",
    tags: ["blazer", "suit", "blazers-suiting", "tailored", "linen"],
    priceMinor: 1149900,
    compareAtPriceMinor: 1349900,
    imageSrc:
      "/media/studio/products/womens-wear/blazers-suiting/camel-tailored-blazer-suit.webp",
    imageAlt: "Camel Wool-Linen Tailored Blazer Suit front cutout",
    colorId: "warm-camel",
    colorLabel: "Warm Camel",
    colorSwatch: "#b08b63",
    craftNote: "Half-Canvas Peak Lapels · Tortoise Buttons",
    fitNote: "Tailored shoulder · High-waisted wide-leg drape",
    fabric: "Wool-Linen Fine Twill",
    detailLabel: "Construction",
    detailValue: "Single-breasted blazer & wide-leg trouser set",
    isNew: true,
    rating: 4.9,
    reviewCount: 31,
  }),
  buildWomensProduct({
    id: "prod-charcoal-pinstripe-suit",
    slug: "charcoal-pinstripe-suit",
    skuPrefix: "WBS-CPS",
    name: "Charcoal Pinstripe Double-Breasted Suit",
    shortDescription:
      "Structured pinstripe power blazer with satin peak lapels & wide trousers.",
    description:
      "Architectural charcoal slate suiting patterned in fine pinstripes. Cut with padded shoulders, satin-faced peak lapels, horn double-breasted buttons, and matching full-length creased trousers.",
    tags: ["blazer", "suit", "blazers-suiting", "pinstripe", "wool"],
    priceMinor: 1299900,
    imageSrc:
      "/media/studio/products/womens-wear/blazers-suiting/charcoal-pinstripe-suit.webp",
    imageAlt: "Charcoal Pinstripe Double-Breasted Suit front cutout",
    colorId: "charcoal-slate",
    colorLabel: "Charcoal Slate",
    colorSwatch: "#383b40",
    craftNote: "Satin Peak Lapels · Double-Breasted Horn Closure",
    fitNote: "Structured power shoulder · Relaxed tailored trouser",
    fabric: "Super 110s Pinstripe Wool",
    detailLabel: "Pattern",
    detailValue: "Fine chalk-stripe charcoal weave",
    isNew: true,
    rating: 4.9,
    reviewCount: 24,
  }),

  // Coats & Knitwear
  buildWomensProduct({
    id: "prod-burgundy-belted-wool-coat",
    slug: "burgundy-belted-wool-coat",
    skuPrefix: "WCK-BBW",
    name: "Burgundy Belted Cashmere-Wool Coat",
    shortDescription:
      "Double-breasted longline trench coat in brushed cashmere-wool.",
    description:
      "Deep burgundy longline outerwear tailored with crisp notched lapels, a classic storm flap, dark horn buttons, belted cuff tabs, and a matching tonal tie waist belt for sculpted warmth.",
    tags: ["coat", "outerwear", "coats-knitwear", "wool", "winter"],
    priceMinor: 1399900,
    compareAtPriceMinor: 1649900,
    imageSrc:
      "/media/studio/products/womens-wear/coats-knitwear/burgundy-belted-wool-coat.webp",
    imageAlt: "Burgundy Belted Cashmere-Wool Coat front cutout",
    colorId: "deep-burgundy",
    colorLabel: "Deep Burgundy",
    colorSwatch: "#561d25",
    craftNote: "Brushed Cashmere-Wool · Tonal Waist Belt",
    fitNote: "Relaxed longline cut ideal over knitwear",
    fabric: "80% Merino Wool · 20% Cashmere",
    detailLabel: "Closure",
    detailValue: "Double-breasted horn buttons & tie belt",
    isNew: true,
    rating: 5.0,
    reviewCount: 29,
  }),

  // Indo-Western Capes
  buildWomensProduct({
    id: "prod-navy-embroidered-cape-set",
    slug: "navy-embroidered-cape-set",
    skuPrefix: "WIW-NEC",
    name: "Midnight Navy Embroidered Cape Set",
    shortDescription:
      "Gold-embroidered bustier, flared crepe pants & sheer chiffon cape.",
    description:
      "Contemporary midnight navy Indo-Western three-piece ensemble pairing an antique-gold embroidered sleeveless bustier with high-waisted flared crepe trousers and a sweeping sheer chiffon cape jacket bordered in gold motifs.",
    tags: ["indo-western", "cape", "festive", "evening", "embroidery"],
    priceMinor: 1099900,
    compareAtPriceMinor: 1299900,
    imageSrc:
      "/media/studio/products/womens-wear/indo-western/navy-embroidered-cape-set.webp",
    imageAlt: "Midnight Navy Embroidered Cape Set front cutout",
    colorId: "midnight-navy",
    colorLabel: "Midnight Navy",
    colorSwatch: "#182235",
    craftNote: "Antique-Gold Zari Bustier · Sheer Chiffon Cape",
    fitNote: "Structured bodice with fluid wide-leg trousers",
    fabric: "Crepe & Sheer Georgette Chiffon",
    detailLabel: "Pieces",
    detailValue: "3-piece embroidered bustier, cape & trouser set",
    isNew: true,
    rating: 4.9,
    reviewCount: 21,
  }),
];

