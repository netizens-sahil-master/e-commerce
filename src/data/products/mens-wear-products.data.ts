import type { Product } from "@/entities/product/model/product.types";

interface MensWearProductSeed {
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
  /** Default sizing scale — apparel uses M/L/XL, trousers use 30/32/34. */
  sizes?: Array<{ id: string; label: string }>;
}

const DEFAULT_APPAREL_SIZES = [
  { id: "m", label: "M" },
  { id: "l", label: "L" },
  { id: "xl", label: "XL" },
];

const TROUSER_SIZES = [
  { id: "30", label: "30" },
  { id: "32", label: "32" },
  { id: "34", label: "34" },
];

function buildMensProduct(seed: MensWearProductSeed): Product {
  const sizes = seed.sizes ?? DEFAULT_APPAREL_SIZES;
  const mediaId = `${seed.slug}-main`;

  return {
    id: seed.id,
    slug: seed.slug,
    name: seed.name,
    shortDescription: seed.shortDescription,
    description: seed.description,
    categoryId: "mens-wear",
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
        width: 720,
        height: 960,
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
      sku: `${seed.skuPrefix}-${size.label}`,
      optionValueIds: { size: size.id, color: seed.colorId },
      mediaId,
      available: true,
    })),
    attributes: [
      { group: "Material", label: "Fabric", value: seed.fabric },
      { group: "Craft", label: seed.detailLabel, value: seed.detailValue },
      { group: "Care", label: "Care", value: "Gentle care recommended" },
    ],
  };
}

/**
 * Type-specific Men's Wear products backed by standalone ghost-mannequin studio cutouts
 * under `public/media/studio/products/mens-wear/`.
 */
export const mensWearExtraProducts: Product[] = [
  // Shirts
  buildMensProduct({
    id: "prod-autumn-floral-shirt",
    slug: "autumn-floral-shirt",
    skuPrefix: "MSH-ATF",
    name: "Autumn Floral Paisley Shirt",
    shortDescription: "Rust-terracotta printed cotton shirt with botanical motif.",
    description:
      "Statement long-sleeve cotton shirt patterned in warm rust, terracotta, and ochre botanical paisley, finished with a crisp button-down collar and pearlescent buttons.",
    tags: ["shirt", "shirts", "printed", "floral", "cotton"],
    priceMinor: 359900,
    compareAtPriceMinor: 429900,
    imageSrc: "/media/studio/products/mens-wear/shirts/autumn-floral-shirt.webp",
    imageAlt: "Autumn Floral Paisley Shirt front cutout",
    colorId: "rust-floral",
    colorLabel: "Rust Floral",
    colorSwatch: "linear-gradient(135deg, #a83c2a 0%, #d48342 100%)",
    craftNote: "All-Over Botanical Print · Button-Down Collar",
    fitNote: "Model is 6'0\" wearing size M · Tailored regular fit",
    fabric: "100% Printed Combed Cotton",
    detailLabel: "Pattern",
    detailValue: "Autumn maple & paisley motif",
    isNew: true,
    rating: 4.9,
    reviewCount: 26,
  }),
  buildMensProduct({
    id: "prod-sage-linen-shirt",
    slug: "sage-linen-shirt",
    skuPrefix: "MSH-SGL",
    name: "Sage Washed Linen Shirt",
    shortDescription: "Breathable European flax linen in muted botanical sage.",
    description:
      "Garment-washed European linen shirt featuring a natural slub weave, soft spread collar, and relaxed drape designed for warm-weather comfort.",
    tags: ["shirt", "shirts", "linen"],
    priceMinor: 369900,
    imageSrc: "/media/studio/products/mens-wear/shirts/sage-linen-shirt.webp",
    imageAlt: "Sage Washed Linen Shirt front cutout",
    colorId: "sage",
    colorLabel: "Muted Sage",
    colorSwatch: "#7d8b75",
    craftNote: "European Flax Certified · Enzyme Washed",
    fitNote: "Relaxed silhouette with soft shoulder drop",
    fabric: "100% European Flax Linen",
    detailLabel: "Finish",
    detailValue: "Natural slub weave",
    isNew: true,
    rating: 4.9,
    reviewCount: 21,
  }),
  buildMensProduct({
    id: "prod-striped-poplin-shirt",
    slug: "striped-poplin-shirt",
    skuPrefix: "MSH-STP",
    name: "Navy Striped Poplin Shirt",
    shortDescription: "Fine cream-and-navy vertical stripe dress shirt.",
    description:
      "Smooth long-staple cotton poplin shirting patterned with hairline vertical stripes, finished with a clean placket and crisp dress collar.",
    tags: ["shirt", "shirts", "poplin", "striped"],
    priceMinor: 349900,
    imageSrc: "/media/studio/products/mens-wear/shirts/striped-poplin-shirt.webp",
    imageAlt: "Navy Striped Poplin Shirt front cutout",
    colorId: "navy-stripe",
    colorLabel: "Cream & Navy Stripe",
    colorSwatch: "#1f2e45",
    craftNote: "Yarn-Dyed Stripes · Crisp Poplin Weave",
    fitNote: "Tailored regular fit suited for tucked or untucked wear",
    fabric: "100% Long-Staple Cotton Poplin",
    detailLabel: "Pattern",
    detailValue: "Vertical hairline stripe",
    rating: 4.7,
    reviewCount: 16,
  }),

  // T-Shirts
  buildMensProduct({
    id: "prod-slate-boxy-tee",
    slug: "slate-boxy-tee",
    skuPrefix: "MTS-SLB",
    name: "Slate Boxy Heavyweight Tee",
    shortDescription: "260 GSM drop-shoulder organic cotton jersey tee.",
    description:
      "Substantial 260 GSM combed organic cotton cut in a clean boxy silhouette with a dense bound rib collar that holds shape wash after wash.",
    tags: ["t-shirt", "t-shirts", "cotton", "boxy"],
    priceMinor: 189900,
    imageSrc: "/media/studio/products/mens-wear/t-shirts/slate-boxy-tee.webp",
    imageAlt: "Slate Boxy Heavyweight Tee front cutout",
    colorId: "slate-blue",
    colorLabel: "Slate Blue-Grey",
    colorSwatch: "#5d6a78",
    craftNote: "260 GSM Organic Cotton · Bound Rib Neck",
    fitNote: "Boxy drop-shoulder fit · True to size",
    fabric: "100% Organic Cotton Jersey",
    detailLabel: "Weight",
    detailValue: "260 GSM heavyweight",
    isNew: true,
    rating: 4.8,
    reviewCount: 34,
  }),
  buildMensProduct({
    id: "prod-sand-pocket-tee",
    slug: "sand-pocket-tee",
    skuPrefix: "MTS-SDP",
    name: "Warm Sand Pocket Tee",
    shortDescription: "Structured stone-beige cotton tee with chest pocket.",
    description:
      "Everyday heavyweight tee finished with a neat single chest pocket, matte garment-dyed tone, and twin-needle hem reinforcement.",
    tags: ["t-shirt", "t-shirts", "pocket-tee"],
    priceMinor: 199900,
    imageSrc: "/media/studio/products/mens-wear/t-shirts/sand-pocket-tee.webp",
    imageAlt: "Warm Sand Pocket Tee front cutout",
    colorId: "warm-sand",
    colorLabel: "Warm Sand",
    colorSwatch: "#cfc2ad",
    craftNote: "Garment-Dyed Matte Finish · Twin-Needle Hem",
    fitNote: "Relaxed straight cut · Easy daily layer",
    fabric: "100% Heavyweight Cotton",
    detailLabel: "Pocket",
    detailValue: "Single stitched chest pocket",
    rating: 4.7,
    reviewCount: 19,
  }),

  // Suits & Blazers
  buildMensProduct({
    id: "prod-charcoal-merino-blazer",
    slug: "charcoal-merino-blazer",
    skuPrefix: "MSB-CHB",
    name: "Charcoal Merino Tailored Blazer",
    shortDescription: "Super 120s merino wool single-breasted blazer.",
    description:
      "Refined single-breasted blazer tailored in deep charcoal Super 120s merino wool with natural shoulder roll, notch lapels, and dark horn buttons.",
    tags: ["suit", "blazer", "suits-blazers", "merino"],
    priceMinor: 1099900,
    compareAtPriceMinor: 1299900,
    imageSrc:
      "/media/studio/products/mens-wear/suits-blazers/charcoal-merino-blazer.webp",
    imageAlt: "Charcoal Merino Tailored Blazer front cutout",
    colorId: "charcoal",
    colorLabel: "Deep Charcoal",
    colorSwatch: "#2f3134",
    craftNote: "Half-Canvas Construction · Natural Horn Buttons",
    fitNote: "Modern tailored silhouette with structured drape",
    fabric: "Super 120s Merino Wool",
    detailLabel: "Lapel",
    detailValue: "Classic notch lapel",
    isNew: true,
    rating: 4.9,
    reviewCount: 24,
  }),

  // Kurta
  buildMensProduct({
    id: "prod-sage-linen-kurta",
    slug: "sage-linen-kurta",
    skuPrefix: "MKR-SGL",
    name: "Sage Hand-Loomed Linen Kurta",
    shortDescription: "Minimalist mandarin-collar kurta in muted sage linen.",
    description:
      "Hand-loomed breathable linen kurta with subtle wooden buttons, clean side slits, and refined tonal stitching made for understated festive wear.",
    tags: ["kurta", "ethnic", "linen"],
    priceMinor: 429900,
    imageSrc: "/media/studio/products/mens-wear/kurta/sage-linen-kurta.webp",
    imageAlt: "Sage Hand-Loomed Linen Kurta front cutout",
    colorId: "sage-linen",
    colorLabel: "Muted Sage",
    colorSwatch: "#8a9984",
    craftNote: "Hand-Loomed Weave · Wooden Placket Buttons",
    fitNote: "Straight relaxed silhouette with side slits",
    fabric: "100% Hand-Loomed Linen",
    detailLabel: "Collar",
    detailValue: "Clean mandarin collar",
    isNew: true,
    rating: 4.8,
    reviewCount: 18,
  }),
  buildMensProduct({
    id: "prod-navy-silk-kurta",
    slug: "navy-silk-kurta",
    skuPrefix: "MKR-NVS",
    name: "Midnight Navy Silk Festive Kurta",
    shortDescription: "Mulberry silk-blend kurta with subtle gold neckline trim.",
    description:
      "Evening-ready festive kurta woven from lustrous midnight navy silk-cotton with understated antique gold thread embroidery at the collar and cuffs.",
    tags: ["kurta", "ethnic", "silk", "festive"],
    priceMinor: 599900,
    imageSrc: "/media/studio/products/mens-wear/kurta/navy-silk-kurta.webp",
    imageAlt: "Midnight Navy Silk Festive Kurta front cutout",
    colorId: "midnight-navy",
    colorLabel: "Midnight Navy",
    colorSwatch: "#182235",
    craftNote: "Antique Gold Threadwork · Festive Drape",
    fitNote: "Tailored straight cut falling just above knee",
    fabric: "Mulberry Silk-Cotton Blend",
    detailLabel: "Work",
    detailValue: "Tonal gold neckline & cuff trim",
    isNew: true,
    rating: 4.9,
    reviewCount: 27,
  }),

  // Overshirts & Jackets
  buildMensProduct({
    id: "prod-olive-chore-overshirt",
    slug: "olive-chore-overshirt",
    skuPrefix: "MOJ-OLC",
    name: "Olive Wool-Twill Chore Overshirt",
    shortDescription: "Brushed utility overshirt with patch pockets.",
    description:
      "Structured transitional overshirt in muted olive brushed wool twill, anchored by deep patch pockets and matte corozo nut buttons.",
    tags: ["overshirt", "jacket", "overshirts-jackets", "wool"],
    priceMinor: 649900,
    imageSrc:
      "/media/studio/products/mens-wear/overshirts-jackets/olive-chore-overshirt.webp",
    imageAlt: "Olive Wool-Twill Chore Overshirt front cutout",
    colorId: "olive-drab",
    colorLabel: "Muted Olive",
    colorSwatch: "#555c43",
    craftNote: "Brushed Wool Twill · Corozo Nut Buttons",
    fitNote: "Layer-ready boxy cut over tees or knits",
    fabric: "Brushed Wool-Cotton Twill",
    detailLabel: "Pockets",
    detailValue: "Twin utility patch pockets",
    isNew: true,
    rating: 4.8,
    reviewCount: 22,
  }),

  // Hoodies & Sweatshirts
  buildMensProduct({
    id: "prod-charcoal-terry-hoodie",
    slug: "charcoal-terry-hoodie",
    skuPrefix: "MHD-CHT",
    name: "Charcoal 440 GSM Terry Hoodie",
    shortDescription: "No-drawstring pullover hoodie in heavyweight terry.",
    description:
      "Minimalist pullover hoodie constructed from 440 GSM loopback French terry featuring a double-lined hood, kangaroo pocket, and dense ribbing.",
    tags: ["hoodie", "hoodies-sweatshirts", "terry"],
    priceMinor: 449900,
    imageSrc:
      "/media/studio/products/mens-wear/hoodies-sweatshirts/charcoal-terry-hoodie.webp",
    imageAlt: "Charcoal 440 GSM Terry Hoodie front cutout",
    colorId: "charcoal-grey",
    colorLabel: "Charcoal Grey",
    colorSwatch: "#323437",
    craftNote: "440 GSM Loopback Terry · Double-Lined Hood",
    fitNote: "Structured boxy fit with dropped shoulders",
    fabric: "100% Organic French Terry",
    detailLabel: "Weight",
    detailValue: "440 GSM heavyweight fleece",
    isNew: true,
    rating: 4.9,
    reviewCount: 31,
  }),
  buildMensProduct({
    id: "prod-navy-zip-hoodie",
    slug: "navy-zip-hoodie",
    skuPrefix: "MHD-NVZ",
    name: "Navy Full-Zip Studio Hoodie",
    shortDescription: "Heavyweight full-zip hoodie with matte metal hardware.",
    description:
      "Everyday studio zip hoodie in deep navy loopback cotton with brushed matte metal zipper, structured hood, and split front welt pockets.",
    tags: ["hoodie", "hoodies-sweatshirts", "zip-hoodie"],
    priceMinor: 479900,
    imageSrc:
      "/media/studio/products/mens-wear/hoodies-sweatshirts/navy-zip-hoodie.webp",
    imageAlt: "Navy Full-Zip Studio Hoodie front cutout",
    colorId: "deep-navy",
    colorLabel: "Deep Navy",
    colorSwatch: "#1e2736",
    craftNote: "Brushed Metal Zip · Dense Rib Trim",
    fitNote: "Relaxed modern fit ideal for layering",
    fabric: "100% Heavyweight Loopback Cotton",
    detailLabel: "Closure",
    detailValue: "Matte brushed full zipper",
    rating: 4.8,
    reviewCount: 20,
  }),

  // Pants & Trousers
  buildMensProduct({
    id: "prod-oat-pleated-linen-trouser",
    slug: "oat-pleated-linen-trouser",
    skuPrefix: "MPT-OPL",
    name: "Oat Double-Pleated Linen Trousers",
    shortDescription: "Wide-leg tailored linen trousers with horn button waist.",
    description:
      "Airy warm oat-beige trousers cut with crisp double front pleats, a clean horn-button waistband, and a fluid straight-wide leg with subtle crease.",
    tags: ["pants", "trousers", "pants-trousers", "linen"],
    priceMinor: 419900,
    compareAtPriceMinor: 489900,
    imageSrc:
      "/media/studio/products/mens-wear/pants-trousers/oat-pleated-linen-trouser.webp",
    imageAlt: "Oat Double-Pleated Linen Trousers front cutout",
    colorId: "oat-beige",
    colorLabel: "Warm Oat Beige",
    colorSwatch: "#d2c5b0",
    craftNote: "Double Front Pleats · Horn Button Closure",
    fitNote: "High-waisted wide-leg relaxed drape",
    fabric: "100% Washed European Linen",
    detailLabel: "Leg",
    detailValue: "Wide-leg tailored crease",
    sizes: TROUSER_SIZES,
    isNew: true,
    rating: 4.9,
    reviewCount: 17,
  }),

  // Sherwani
  buildMensProduct({
    id: "prod-champagne-brocade-sherwani",
    slug: "champagne-brocade-sherwani",
    skuPrefix: "MSW-CPB",
    name: "Champagne Brocade Royal Sherwani",
    shortDescription: "Jacquard brocade sherwani with floral weave & pearl buttons.",
    description:
      "Regal champagne-gold jacquard brocade sherwani woven with subtle tonal floral motifs, structured mandarin collar, and pearl-toned front buttons.",
    tags: ["sherwani", "ethnic", "wedding", "brocade"],
    priceMinor: 1899900,
    compareAtPriceMinor: 2199900,
    imageSrc:
      "/media/studio/products/mens-wear/sherwani/champagne-brocade-sherwani.webp",
    imageAlt: "Champagne Brocade Royal Sherwani front cutout",
    colorId: "champagne-gold",
    colorLabel: "Champagne Gold",
    colorSwatch: "#c8b087",
    craftNote: "Woven Jacquard Brocade · Pearl-Toned Buttons",
    fitNote: "Tailored ceremonial silhouette · True to size",
    fabric: "Silk-Blend Jacquard Brocade",
    detailLabel: "Collar",
    detailValue: "Structured mandarin collar",
    isNew: true,
    rating: 5.0,
    reviewCount: 14,
  }),
];
