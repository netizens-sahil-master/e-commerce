import type { Product } from "@/entities/product/model/product.types";

export type WatchFilterKey = "chronograph" | "dress" | "field";

export interface WatchFinishPalette {
  dialHex: string;
  caseHex: string;
  strapHex: string;
  /** High-contrast color for the crisp 3D hour & minute hands and baton markers. */
  handsHex?: string;
  /** Subtle accent color for the second hand tip & inner dial ring. */
  accentHex?: string;
  /** Optional luminance multiplier for dial zone so light ivory/cream/champagne dials read bright & crisp. */
  dialBrightness?: number;
  /** Optional luminance multiplier for strap zone so cognac/olive/bracelet tones stay rich. */
  strapBrightness?: number;
  /** Optional material roughness factor (0..1) applied to the cloned watch material. */
  roughness?: number;
  /** Optional material metalness factor (0..1) applied to the cloned watch material. */
  metalness?: number;
}

export interface WatchShowcaseMeta {
  productId: string;
  refCode: string;
  filterKey: WatchFilterKey;
  movement: string;
  crystal: string;
  waterResistance: string;
  powerReserve: string;
  caseMaterial: string;
  strapNote: string;
  /** Optional 3D .glb watch model URL; automatically replaces default model when present. */
  glbSrc?: string;
  /** Product-matched PBR color palette applied to the 3D watch dial, case, and strap. */
  swatchFinish?: WatchFinishPalette;
}

export const watchesExtraProducts: Product[] = [
  {
    id: "prod-chrono-heritage-40",
    slug: "chrono-heritage-40",
    name: "Chrono Heritage 40",
    shortDescription:
      "Deep forest-green sunray dial, silver sub-dials, and cognac bridle strap.",
    description:
      "Balanced three-register chronograph housed in brushed 316L steel. Features a domed anti-reflective sapphire crystal, crisp baton indices, and a hand-stitched cognac leather strap.",
    categoryId: "watches",
    tags: ["watches", "chronograph", "bestseller"],
    basePrice: { amountMinor: 2190000, currency: "INR" },
    compareAtPrice: { amountMinor: 2550000, currency: "INR" },
    motionPreset: "precision",
    featured: true,
    isNew: true,
    rating: 4.9,
    reviewCount: 48,
    craftNote: "316L Brushed Steel · Domed Sapphire Crystal",
    fitNote: "40mm diameter · 11.4mm height · 20mm strap",
    media: [
      {
        id: "watch-green-main",
        type: "image",
        src: "/media/watches/watch-green-chrono.webp",
        alt: "Chrono Heritage 40 forest-green dial chronograph watch",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [
          { id: "38mm", label: "38 mm" },
          { id: "40mm", label: "40 mm" },
        ],
      },
      {
        id: "strap",
        name: "Strap",
        displayType: "swatch",
        values: [
          { id: "cognac", label: "Cognac Bridle", swatch: "#8b4f2d" },
          { id: "espresso", label: "Dark Espresso", swatch: "#3d2c22" },
        ],
      },
    ],
    variants: [
      {
        id: "watch-green-38-cognac",
        sku: "WTC-HER-38-COG",
        optionValueIds: { caseSize: "38mm", strap: "cognac" },
        mediaId: "watch-green-main",
        available: true,
      },
      {
        id: "watch-green-40-cognac",
        sku: "WTC-HER-40-COG",
        optionValueIds: { caseSize: "40mm", strap: "cognac" },
        mediaId: "watch-green-main",
        available: true,
      },
      {
        id: "watch-green-38-espresso",
        sku: "WTC-HER-38-ESP",
        optionValueIds: { caseSize: "38mm", strap: "espresso" },
        mediaId: "watch-green-main",
        price: { amountMinor: 2240000, currency: "INR" },
        available: true,
      },
      {
        id: "watch-green-40-espresso",
        sku: "WTC-HER-40-ESP",
        optionValueIds: { caseSize: "40mm", strap: "espresso" },
        mediaId: "watch-green-main",
        price: { amountMinor: 2240000, currency: "INR" },
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "316L Brushed Steel" },
      { group: "Crystal", label: "Glass", value: "Domed Sapphire" },
      { group: "Movement", label: "Caliber", value: "Automatic Chrono" },
      { group: "Rating", label: "Resistance", value: "5 ATM / 50m" },
    ],
  },
  {
    id: "prod-steel-field-39",
    slug: "steel-field-39",
    name: "Brushed Field 39",
    shortDescription:
      "Matte charcoal dial, luminous markers, and solid brushed steel bracelet.",
    description:
      "Built for effortless everyday clarity with a rotating brushed steel bezel, screw-down crown, high-contrast lume plots, and solid end-link steel bracelet.",
    categoryId: "watches",
    tags: ["watches", "field", "steel"],
    basePrice: { amountMinor: 1840000, currency: "INR" },
    motionPreset: "precision",
    featured: true,
    isNew: true,
    rating: 4.8,
    reviewCount: 34,
    craftNote: "Solid Steel Bracelet · Super-LumiNova Plots",
    fitNote: "39mm diameter · 10.8mm slim field profile",
    media: [
      {
        id: "watch-steel-main",
        type: "image",
        src: "/media/watches/watch-steel-black.webp",
        alt: "Brushed Field 39 stainless steel black dial watch",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [
          { id: "39mm", label: "39 mm" },
          { id: "41mm", label: "41 mm" },
        ],
      },
      {
        id: "strap",
        name: "Finish",
        displayType: "swatch",
        values: [
          { id: "brushed", label: "Brushed Steel", swatch: "#a5a7aa" },
          { id: "charcoal", label: "Charcoal Rubber", swatch: "#292a2c" },
        ],
      },
    ],
    variants: [
      {
        id: "watch-steel-39-brushed",
        sku: "WTC-FLD-39-STL",
        optionValueIds: { caseSize: "39mm", strap: "brushed" },
        mediaId: "watch-steel-main",
        available: true,
      },
      {
        id: "watch-steel-41-brushed",
        sku: "WTC-FLD-41-STL",
        optionValueIds: { caseSize: "41mm", strap: "brushed" },
        mediaId: "watch-steel-main",
        available: true,
      },
      {
        id: "watch-steel-39-charcoal",
        sku: "WTC-FLD-39-CHR",
        optionValueIds: { caseSize: "39mm", strap: "charcoal" },
        mediaId: "watch-steel-main",
        available: true,
      },
      {
        id: "watch-steel-41-charcoal",
        sku: "WTC-FLD-41-CHR",
        optionValueIds: { caseSize: "41mm", strap: "charcoal" },
        mediaId: "watch-steel-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "316L Stainless Steel" },
      { group: "Crystal", label: "Glass", value: "Flat Sapphire" },
      { group: "Movement", label: "Caliber", value: "Mechanical Automatic" },
      { group: "Rating", label: "Resistance", value: "10 ATM / 100m" },
    ],
  },
  {
    id: "prod-chronos-fluted-01",
    slug: "chronos-fluted-cognac",
    name: "Chronos Fluted 40",
    shortDescription:
      "Coin-fluted bezel chronograph with warm taupe dial and leather strap.",
    description:
      "Distinguished by its finely machined fluted steel bezel, tonal taupe sunray dial, and vegetable-tanned cognac leather strap.",
    categoryId: "watches",
    tags: ["watches", "chronograph", "bestseller"],
    basePrice: { amountMinor: 1990000, currency: "INR" },
    motionPreset: "precision",
    featured: false,
    isNew: false,
    rating: 4.9,
    reviewCount: 42,
    craftNote: "Fluted Steel Bezel · Vegetable-Tanned Leather",
    fitNote: "40mm diameter · 20mm quick-release strap",
    media: [
      {
        id: "watch-fluted-main",
        type: "image",
        src: "/media/category/watches.webp",
        alt: "Chronos Fluted 40 dress watch with cognac leather strap",
        width: 800,
        height: 800,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [
          { id: "38mm", label: "38 mm" },
          { id: "40mm", label: "40 mm" },
        ],
      },
      {
        id: "strap",
        name: "Strap",
        displayType: "swatch",
        values: [
          { id: "cognac", label: "Cognac Bridle", swatch: "#8b4f2d" },
          { id: "taupe", label: "Warm Taupe", swatch: "#8d7b68" },
        ],
      },
    ],
    variants: [
      {
        id: "watch-fluted-38-cognac",
        sku: "WTC-FLT-38-COG",
        optionValueIds: { caseSize: "38mm", strap: "cognac" },
        mediaId: "watch-fluted-main",
        available: true,
      },
      {
        id: "watch-fluted-40-cognac",
        sku: "WTC-FLT-40-COG",
        optionValueIds: { caseSize: "40mm", strap: "cognac" },
        mediaId: "watch-fluted-main",
        available: true,
      },
      {
        id: "watch-fluted-38-taupe",
        sku: "WTC-FLT-38-TPE",
        optionValueIds: { caseSize: "38mm", strap: "taupe" },
        mediaId: "watch-fluted-main",
        available: true,
      },
      {
        id: "watch-fluted-40-taupe",
        sku: "WTC-FLT-40-TPE",
        optionValueIds: { caseSize: "40mm", strap: "taupe" },
        mediaId: "watch-fluted-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "Fluted 316L Steel" },
      { group: "Crystal", label: "Glass", value: "Domed Sapphire" },
      { group: "Movement", label: "Caliber", value: "Precision Chrono" },
      { group: "Rating", label: "Resistance", value: "5 ATM / 50m" },
    ],
  },
  {
    id: "prod-solstice-gold-36",
    slug: "solstice-gold-36",
    name: "Solstice Dress 36",
    shortDescription:
      "Warm brushed champagne gold dress watch with ultra-minimal sunburst dial.",
    description:
      "Quiet evening proportions crafted with a satin champagne-gold finish, crisp baton hour markers, and an integrated brushed link bracelet.",
    categoryId: "watches",
    tags: ["watches", "dress"],
    basePrice: { amountMinor: 2350000, currency: "INR" },
    motionPreset: "precision",
    featured: false,
    isNew: true,
    rating: 4.8,
    reviewCount: 22,
    craftNote: "Satin Gold PVD · Integrated Link Bracelet",
    fitNote: "36mm slender dress silhouette · 7.9mm height",
    media: [
      {
        id: "watch-gold-main",
        type: "image",
        src: "/media/watches/watch-gold-dress.webp",
        alt: "Solstice Dress 36 brushed champagne gold watch",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [
          { id: "34mm", label: "34 mm" },
          { id: "36mm", label: "36 mm" },
        ],
      },
      {
        id: "strap",
        name: "Finish",
        displayType: "swatch",
        values: [
          { id: "champagne", label: "Champagne Gold", swatch: "#c8b082" },
        ],
      },
    ],
    variants: [
      {
        id: "watch-gold-34-champagne",
        sku: "WTC-SOL-34-GLD",
        optionValueIds: { caseSize: "34mm", strap: "champagne" },
        mediaId: "watch-gold-main",
        available: true,
      },
      {
        id: "watch-gold-36-champagne",
        sku: "WTC-SOL-36-GLD",
        optionValueIds: { caseSize: "36mm", strap: "champagne" },
        mediaId: "watch-gold-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "Brushed Gold PVD" },
      { group: "Crystal", label: "Glass", value: "AR Sapphire" },
      { group: "Movement", label: "Caliber", value: "Ultra-Slim Sweep" },
      { group: "Rating", label: "Resistance", value: "3 ATM / 30m" },
    ],
  },
  {
    id: "prod-titanium-pilot-39",
    slug: "titanium-pilot-39",
    name: "Titanium Pilot 39",
    shortDescription:
      "Matte brushed titanium case, warm cream dial, and olive canvas strap.",
    description:
      "Featherweight field-pilot architecture with crisp charcoal numerals, railway minute track, and a durable woven olive canvas strap.",
    categoryId: "watches",
    tags: ["watches", "field", "bestseller"],
    basePrice: { amountMinor: 1920000, currency: "INR" },
    motionPreset: "precision",
    featured: true,
    isNew: true,
    rating: 4.9,
    reviewCount: 27,
    craftNote: "Grade 5 Titanium · Woven Olive Canvas",
    fitNote: "39mm field diameter · Anti-glare matte finish",
    media: [
      {
        id: "watch-pilot-main",
        type: "image",
        src: "/media/watches/watch-titanium-pilot.webp",
        alt: "Titanium Pilot 39 warm cream dial field watch with olive strap",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [
          { id: "39mm", label: "39 mm" },
          { id: "41mm", label: "41 mm" },
        ],
      },
    ],
    variants: [
      {
        id: "watch-pilot-39-olive",
        sku: "WTC-PLT-39-OLV",
        optionValueIds: { caseSize: "39mm" },
        mediaId: "watch-pilot-main",
        available: true,
      },
      {
        id: "watch-pilot-41-olive",
        sku: "WTC-PLT-41-OLV",
        optionValueIds: { caseSize: "41mm" },
        mediaId: "watch-pilot-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "Matte Titanium" },
      { group: "Crystal", label: "Glass", value: "Flat Sapphire" },
      { group: "Movement", label: "Caliber", value: "Automatic Field" },
      { group: "Rating", label: "Resistance", value: "10 ATM / 100m" },
    ],
  },
  {
    id: "prod-chrono-edition-ii",
    slug: "chrono-heritage-reserve",
    name: "Chrono Reserve 41",
    shortDescription:
      "Numbered reserve chronograph featuring domed sapphire and cognac bridle.",
    description:
      "Collector edition three-register chronograph finished with chamfered steel lugs and a supple hand-stitched saddle strap.",
    categoryId: "watches",
    tags: ["watches", "chronograph"],
    basePrice: { amountMinor: 2450000, currency: "INR" },
    motionPreset: "precision",
    featured: false,
    isNew: true,
    rating: 4.9,
    reviewCount: 18,
    craftNote: "Numbered Edition · Domed Sapphire",
    fitNote: "41mm diameter · 20mm quick-release lugs",
    media: [
      {
        id: "watch-reserve-main",
        type: "image",
        src: "/media/watches/watch-green-chrono.webp",
        alt: "Chrono Reserve 41 collector edition chronograph watch",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [{ id: "41mm", label: "41 mm" }],
      },
    ],
    variants: [
      {
        id: "watch-reserve-41",
        sku: "WTC-RES-41-COG",
        optionValueIds: { caseSize: "41mm" },
        mediaId: "watch-reserve-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "316L Steel" },
      { group: "Crystal", label: "Glass", value: "Domed Sapphire" },
      { group: "Movement", label: "Caliber", value: "Auto Column Wheel" },
      { group: "Rating", label: "Resistance", value: "5 ATM / 50m" },
    ],
  },
  {
    id: "prod-field-noir-41",
    slug: "field-noir-41",
    name: "Field Noir 41",
    shortDescription:
      "Deep matte diver silhouette on brushed solid stainless steel bracelet.",
    description:
      "All-weather instrument watch pairing crisp luminous markers with a calibrated rotating bezel.",
    categoryId: "watches",
    tags: ["watches", "field"],
    basePrice: { amountMinor: 2050000, currency: "INR" },
    motionPreset: "precision",
    featured: false,
    isNew: false,
    rating: 4.8,
    reviewCount: 24,
    craftNote: "Solid End-Links · 100m Water Resistant",
    fitNote: "41mm balanced sport case",
    media: [
      {
        id: "watch-noir-main",
        type: "image",
        src: "/media/watches/watch-steel-black.webp",
        alt: "Field Noir 41 brushed steel diver watch",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [{ id: "41mm", label: "41 mm" }],
      },
    ],
    variants: [
      {
        id: "watch-noir-41",
        sku: "WTC-NOR-41-STL",
        optionValueIds: { caseSize: "41mm" },
        mediaId: "watch-noir-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "Brushed Steel" },
      { group: "Crystal", label: "Glass", value: "Flat Sapphire" },
      { group: "Movement", label: "Caliber", value: "Mechanical Auto" },
      { group: "Rating", label: "Resistance", value: "10 ATM / 100m" },
    ],
  },
  {
    id: "prod-atelier-gold-38",
    slug: "atelier-gold-38",
    name: "Solstice Grand 38",
    shortDescription:
      "Slightly larger 38mm brushed gold dress timepiece with sunburst dial.",
    description:
      "Refined evening watch pairing satin gold links with ultra-clean baton typography.",
    categoryId: "watches",
    tags: ["watches", "dress"],
    basePrice: { amountMinor: 2590000, currency: "INR" },
    motionPreset: "precision",
    featured: false,
    isNew: true,
    rating: 4.9,
    reviewCount: 15,
    craftNote: "Satin Gold PVD · Butterfly Clasp",
    fitNote: "38mm classic dress proportions",
    media: [
      {
        id: "watch-grand-main",
        type: "image",
        src: "/media/watches/watch-gold-dress.webp",
        alt: "Solstice Grand 38 brushed champagne gold watch",
        width: 960,
        height: 960,
      },
    ],
    optionGroups: [
      {
        id: "caseSize",
        name: "Case Size",
        displayType: "pills",
        values: [{ id: "38mm", label: "38 mm" }],
      },
    ],
    variants: [
      {
        id: "watch-grand-38",
        sku: "WTC-GRD-38-GLD",
        optionValueIds: { caseSize: "38mm" },
        mediaId: "watch-grand-main",
        available: true,
      },
    ],
    attributes: [
      { group: "Case", label: "Material", value: "Brushed Gold PVD" },
      { group: "Crystal", label: "Glass", value: "AR Sapphire" },
      { group: "Movement", label: "Caliber", value: "Ultra-Slim Sweep" },
      { group: "Rating", label: "Resistance", value: "3 ATM / 30m" },
    ],
  },
];

export const watchShowcaseMeta: WatchShowcaseMeta[] = [
  {
    productId: "prod-chrono-heritage-40",
    refCode: "REF. 01",
    filterKey: "chronograph",
    movement: "Automatic Chrono",
    crystal: "Domed Sapphire",
    waterResistance: "5 ATM",
    powerReserve: "48H",
    caseMaterial: "316L Steel",
    strapNote: "Cognac bridle leather",
    swatchFinish: {
      dialHex: "#174b30",
      caseHex: "#cfd3d8",
      strapHex: "#7f3e1c",
      handsHex: "#ece8dc",
      accentHex: "#c9a45c",
      dialBrightness: 1.22,
      strapBrightness: 1.32,
      roughness: 0.78,
      metalness: 0.65,
    },
  },
  {
    productId: "prod-steel-field-39",
    refCode: "REF. 02",
    filterKey: "field",
    movement: "Mechanical Auto",
    crystal: "Flat Sapphire",
    waterResistance: "10 ATM",
    powerReserve: "52H",
    caseMaterial: "Brushed Steel",
    strapNote: "Solid end-link bracelet",
    swatchFinish: {
      dialHex: "#1b1f24",
      caseHex: "#c4c9cf",
      strapHex: "#9aa0a7",
      handsHex: "#f0eee8",
      accentHex: "#c4623a",
      dialBrightness: 1.0,
      strapBrightness: 1.36,
      roughness: 0.68,
      metalness: 0.78,
    },
  },
  {
    productId: "prod-chronos-fluted-01",
    refCode: "REF. 03",
    filterKey: "chronograph",
    movement: "Precision Chrono",
    crystal: "Domed Sapphire",
    waterResistance: "5 ATM",
    powerReserve: "46H",
    caseMaterial: "Fluted Steel",
    strapNote: "Hand-stitched cognac calf",
    swatchFinish: {
      dialHex: "#ebe4d6",
      caseHex: "#c8ccd1",
      strapHex: "#874a26",
      handsHex: "#20242a",
      accentHex: "#8d5b2d",
      dialBrightness: 1.32,
      strapBrightness: 1.34,
      roughness: 0.8,
      metalness: 0.56,
    },
  },
  {
    productId: "prod-solstice-gold-36",
    refCode: "REF. 04",
    filterKey: "dress",
    movement: "Ultra-Slim Sweep",
    crystal: "AR Sapphire",
    waterResistance: "3 ATM",
    powerReserve: "42H",
    caseMaterial: "Champagne Gold",
    strapNote: "Integrated brushed links",
    swatchFinish: {
      dialHex: "#d8c296",
      caseHex: "#c19a52",
      strapHex: "#b38d47",
      handsHex: "#23201b",
      accentHex: "#8a682a",
      dialBrightness: 1.24,
      strapBrightness: 1.3,
      roughness: 0.62,
      metalness: 0.82,
    },
  },
  {
    productId: "prod-titanium-pilot-39",
    refCode: "REF. 05",
    filterKey: "field",
    movement: "Automatic Field",
    crystal: "Flat Sapphire",
    waterResistance: "10 ATM",
    powerReserve: "56H",
    caseMaterial: "Matte Titanium",
    strapNote: "Olive woven canvas",
    swatchFinish: {
      dialHex: "#e5dcc2",
      caseHex: "#9b988e",
      strapHex: "#495434",
      handsHex: "#1d221c",
      accentHex: "#b84f2c",
      dialBrightness: 1.3,
      strapBrightness: 1.28,
      roughness: 0.86,
      metalness: 0.5,
    },
  },
  {
    productId: "prod-chrono-edition-ii",
    refCode: "REF. 06",
    filterKey: "chronograph",
    movement: "Auto Column Wheel",
    crystal: "Domed Sapphire",
    waterResistance: "5 ATM",
    powerReserve: "60H",
    caseMaterial: "316L Steel",
    strapNote: "Hand-stitched cognac calf",
    swatchFinish: {
      dialHex: "#143f29",
      caseHex: "#c8cdd3",
      strapHex: "#6f3718",
      handsHex: "#f0ece0",
      accentHex: "#c8a35a",
      dialBrightness: 1.18,
      strapBrightness: 1.28,
      roughness: 0.78,
      metalness: 0.68,
    },
  },
  {
    productId: "prod-field-noir-41",
    refCode: "REF. 07",
    filterKey: "field",
    movement: "Mechanical Auto",
    crystal: "Flat Sapphire",
    waterResistance: "10 ATM",
    powerReserve: "52H",
    caseMaterial: "Brushed Steel",
    strapNote: "Solid end-link bracelet",
    swatchFinish: {
      dialHex: "#171a1e",
      caseHex: "#b8bec5",
      strapHex: "#8d939a",
      handsHex: "#f2f0ea",
      accentHex: "#c4623a",
      dialBrightness: 1.0,
      strapBrightness: 1.32,
      roughness: 0.7,
      metalness: 0.76,
    },
  },
  {
    productId: "prod-atelier-gold-38",
    refCode: "REF. 08",
    filterKey: "dress",
    movement: "Ultra-Slim Sweep",
    crystal: "AR Sapphire",
    waterResistance: "3 ATM",
    powerReserve: "44H",
    caseMaterial: "Satin Gold",
    strapNote: "Butterfly clasp bracelet",
    swatchFinish: {
      dialHex: "#dcc69a",
      caseHex: "#c6a057",
      strapHex: "#b8924b",
      handsHex: "#211d17",
      accentHex: "#8a682a",
      dialBrightness: 1.26,
      strapBrightness: 1.32,
      roughness: 0.6,
      metalness: 0.84,
    },
  },
];
