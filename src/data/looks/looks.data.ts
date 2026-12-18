export interface CategoryAttribute {
  label: string;
  value: string;
}

export interface EditorialLook {
  id: string;
  title: string;
  departmentTag: string;
  tagline: string;
  caption: string;
  highlights: string[];
  attributes: CategoryAttribute[];
  href: string;
  cutoutSrc: string;
  cutoutAltSrc: string;
  isFramedMedia?: boolean;
  image: {
    src: string;
    alt: string;
  };
}

export const looksData: EditorialLook[] = [
  {
    id: "cat-clothing",
    title: "Clothing",
    departmentTag: "Category 01 · Apparel",
    tagline: "Tailored Garments & Daily Wear",
    caption:
      "Breathable European linen, relaxed overshirts, and structured everyday silhouettes.",
    highlights: ["Overshirts", "Linen Staples", "Outerwear", "Tailored Tops"],
    attributes: [
      { label: "Focus", value: "Natural Fibers" },
      { label: "Craft", value: "Small-Batch Tailored" },
      { label: "Season", value: "All-Year Core" },
    ],
    href: "/categories/clothing",
    cutoutSrc: "/media/studio/categories/apparel.webp",
    cutoutAltSrc: "/media/studio/categories/apparel.webp",
    isFramedMedia: true,
    image: {
      src: "/media/studio/categories/apparel.webp",
      alt: "Clothing — natural-fiber apparel category",
    },
  },
  {
    id: "cat-spices",
    title: "Spices",
    departmentTag: "Category 02 · Pantry",
    tagline: "Single-Origin Harvests & Blends",
    caption:
      "Cold-milled Kashmiri chilies, whole aromatics, and stone-ground pantry essentials.",
    highlights: ["Whole Spices", "Single-Origin Chili", "Stone-Ground", "Pantry Jars"],
    attributes: [
      { label: "Origin", value: "Single-Estate" },
      { label: "Milling", value: "Cold Stone-Ground" },
      { label: "Storage", value: "Airtight Packs" },
    ],
    href: "/categories/spices",
    cutoutSrc: "/media/studio/categories/pantry.webp",
    cutoutAltSrc: "/media/studio/categories/pantry.webp",
    isFramedMedia: true,
    image: {
      src: "/media/studio/categories/pantry.webp",
      alt: "Spices — single-origin spices and pantry category",
    },
  },
  {
    id: "cat-electronics",
    title: "Electronics",
    departmentTag: "Category 03 · Studio Tech",
    tagline: "Minimalist Audio & Desk Hardware",
    caption:
      "Precision-engineered studio monitors, ambient desk lighting, and tactile workspace tools.",
    highlights: ["Studio Audio", "Desk Lighting", "Input Devices", "Workspace Tech"],
    attributes: [
      { label: "Focus", value: "Tactile Hardware" },
      { label: "Finish", value: "Anodized & Matte" },
      { label: "Design", value: "Studio-Grade" },
    ],
    href: "/categories/electronics",
    cutoutSrc: "/media/studio/banners/hero-studio-tech.webp",
    cutoutAltSrc: "/media/studio/banners/hero-studio-tech.webp",
    isFramedMedia: true,
    image: {
      src: "/media/studio/banners/hero-studio-tech.webp",
      alt: "Electronics — studio tech and desk hardware category",
    },
  },
  {
    id: "cat-home-objects",
    title: "Home Objects",
    departmentTag: "Category 04 · Living",
    tagline: "Stoneware, Vessels & Brew",
    caption:
      "High-fired matte ceramics, pour-over kettles, and sculptural objects for daily rituals.",
    highlights: ["Pour-Over Brew", "Stoneware", "Tabletop", "Ritual Vessels"],
    attributes: [
      { label: "Material", value: "High-Fired Ceramic" },
      { label: "Finish", value: "Matte Glaze" },
      { label: "Use", value: "Daily Rituals" },
    ],
    href: "/categories/home-objects",
    cutoutSrc: "/media/studio/categories/objects.webp",
    cutoutAltSrc: "/media/studio/categories/objects.webp",
    isFramedMedia: true,
    image: {
      src: "/media/studio/categories/objects.webp",
      alt: "Home Objects — ceramic and stoneware category",
    },
  },
  {
    id: "cat-bags",
    title: "Bags & Carry",
    departmentTag: "Category 05 · Carry",
    tagline: "Waxed Canvas & Leather Goods",
    caption:
      "Heavyweight dry-waxed cotton totes, structured daily carryalls, and bridle leather trim.",
    highlights: ["Canvas Totes", "Daily Carry", "Travel Bags", "Leather Trim"],
    attributes: [
      { label: "Fabric", value: "18 oz Waxed Canvas" },
      { label: "Hardware", value: "Solid Brass" },
      { label: "Straps", value: "Bridle Leather" },
    ],
    href: "/categories/bags-carry",
    cutoutSrc: "/media/studio/products/canvas-tote/main.webp",
    cutoutAltSrc: "/media/studio/products/canvas-tote/angle.webp",
    isFramedMedia: true,
    image: {
      src: "/media/studio/products/canvas-tote/main.webp",
      alt: "Bags and Carry — waxed canvas totes category",
    },
  },
  {
    id: "cat-accessories",
    title: "Accessories",
    departmentTag: "Category 06 · Knit & Wood",
    tagline: "Merino Knitwear & Crafted Accents",
    caption:
      "Extra-fine Australian merino rib knits, turned walnut pieces, and tactile finishing accents.",
    highlights: ["Merino Knits", "Headwear", "Turned Wood", "Seasonal Accents"],
    attributes: [
      { label: "Fiber", value: "Extra-Fine Merino" },
      { label: "Craft", value: "Ribbed & Turned" },
      { label: "Feel", value: "Soft & Durable" },
    ],
    href: "/categories/accessories",
    cutoutSrc: "/media/studio/products/merino-knit-beanie/olive.webp",
    cutoutAltSrc: "/media/studio/products/merino-knit-beanie/charcoal.webp",
    isFramedMedia: true,
    image: {
      src: "/media/studio/products/merino-knit-beanie/olive.webp",
      alt: "Accessories — merino knitwear and crafted accents category",
    },
  },
];
