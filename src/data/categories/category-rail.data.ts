export interface CategoryRailItem {
  id: string;
  name: string;
  subtitle: string;
  badge?: string;
  priceMinor: number;
  currency: "INR";
  cutoutSrc: string;
  glbSrc?: string;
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
    eyebrow: "NEW COLLECTION · CLOTHING",
    tagline: "Tailored Garments & Daily Wear",
    description:
      "Heavyweight European flax linen, structured overshirts, and extra-fine merino layers suspended on our studio rack.",
    displayMode: "hanger-rail",
    holderLabel: "Hanger Rail",
    items: [
      {
        id: "cloth-overshirt-black",
        name: "Relaxed Linen Overshirt — Midnight Black",
        subtitle: "220 GSM garment-washed European flax linen",
        badge: "NEW",
        priceMinor: 349900,
        currency: "INR",
        cutoutSrc: "/media/studio/products/linen-overshirt/cutout.webp",
        alt: "Relaxed Linen Overshirt in Midnight Black",
        productSlug: "linen-overshirt",
        variantId: "overshirt-m-black",
      },
      {
        id: "cloth-overshirt-sand",
        name: "Relaxed Linen Overshirt — Warm Sand",
        subtitle: "Breathable single-needle linen with corozo buttons",
        badge: "ONLY 3 LEFT",
        priceMinor: 349900,
        currency: "INR",
        cutoutSrc: "/media/studio/products/linen-overshirt/cutout-sand.webp",
        alt: "Relaxed Linen Overshirt in Warm Sand",
        productSlug: "linen-overshirt",
        variantId: "overshirt-m-sand",
      },
      {
        id: "cloth-overshirt-studio",
        name: "Atelier Flax Shirt — Classic Cut",
        subtitle: "Twin chest utility pockets · Relaxed drape",
        badge: "-18%",
        priceMinor: 349900,
        currency: "INR",
        cutoutSrc: "/media/studio/products/linen-overshirt/cutout-main.webp",
        alt: "Atelier Flax Shirt Classic Cut",
        productSlug: "linen-overshirt",
        variantId: "overshirt-l-black",
      },
      {
        id: "cloth-overshirt-back",
        name: "Tailored Yoke Linen Layer",
        subtitle: "Box-pleat back yoke for natural movement",
        priceMinor: 349900,
        currency: "INR",
        cutoutSrc: "/media/studio/products/linen-overshirt/cutout-alt.webp",
        alt: "Tailored Yoke Linen Layer back view",
        productSlug: "linen-overshirt",
        variantId: "overshirt-xl-black",
      },
      {
        id: "cloth-3d-product1",
        name: "Structured Studio Jacket",
        subtitle: "Sculpted 3D tailored outerwear · Limited Edition",
        badge: "3D MODEL",
        priceMinor: 499900,
        currency: "INR",
        cutoutSrc: "/media/studio/products/linen-overshirt/cutout.webp",
        glbSrc: "/media/products/product1.glb",
        alt: "Structured Studio Jacket 3D Model",
        productSlug: "linen-overshirt",
        variantId: "overshirt-m-black",
      },
    ],
  },
];

const batchTemplates: Omit<CategoryRailItem, "id">[] = [
  {
    name: "Atelier Flax Overshirt — Charcoal",
    subtitle: "220 GSM garment-washed European flax linen",
    badge: "ARCHIVE",
    priceMinor: 349900,
    currency: "INR",
    cutoutSrc: "/media/studio/products/linen-overshirt/cutout.webp",
    alt: "Atelier Flax Overshirt Charcoal",
    productSlug: "linen-overshirt",
    variantId: "overshirt-l-black",
  },
  {
    name: "Coastal Linen Layer — Warm Sand",
    subtitle: "Breathable single-needle linen with corozo buttons",
    badge: "NEW",
    priceMinor: 349900,
    currency: "INR",
    cutoutSrc: "/media/studio/products/linen-overshirt/cutout-sand.webp",
    alt: "Coastal Linen Layer Warm Sand",
    productSlug: "linen-overshirt",
    variantId: "overshirt-m-sand",
  },
  {
    name: "Field Utility Overshirt — Olive",
    subtitle: "Twin chest utility pockets · Relaxed drape",
    priceMinor: 349900,
    currency: "INR",
    cutoutSrc: "/media/studio/products/linen-overshirt/cutout-main.webp",
    alt: "Field Utility Overshirt Olive",
    productSlug: "linen-overshirt",
    variantId: "overshirt-l-black",
  },
  {
    name: "Pleated Yoke Workshirt — Obsidian",
    subtitle: "Box-pleat back yoke for natural movement",
    badge: "-15%",
    priceMinor: 349900,
    currency: "INR",
    cutoutSrc: "/media/studio/products/linen-overshirt/cutout-alt.webp",
    alt: "Pleated Yoke Workshirt Obsidian",
    productSlug: "linen-overshirt",
    variantId: "overshirt-xl-black",
  },
  {
    name: "Studio Tailored Jacket — Matte Black",
    subtitle: "Sculpted 3D tailored outerwear · Core Edition",
    badge: "3D MODEL",
    priceMinor: 499900,
    currency: "INR",
    cutoutSrc: "/media/studio/products/linen-overshirt/cutout.webp",
    glbSrc: "/media/products/product1.glb",
    alt: "Studio Tailored Jacket Matte Black",
    productSlug: "linen-overshirt",
    variantId: "overshirt-m-black",
  },
];

// Expand clothing collection to 25 pieces so 10 / 20 / 30 batch pagination works live out of the box
const baseClothing = categoryRailCollections[0];
for (let i = 0; i < 20; i++) {
  const tpl = batchTemplates[i % batchTemplates.length];
  baseClothing.items.push({
    ...tpl,
    id: `cloth-batch-${i + 6}`,
    name: `${tpl.name} #${String(i + 6).padStart(2, "0")}`,
  });
}

export function getCategoryRailBySlug(
  slug: string,
): CategoryRailCollection | undefined {
  return categoryRailCollections.find((col) => col.slug === slug);
}

export function getAllCategoryRailSlugs(): string[] {
  return categoryRailCollections.map((col) => col.slug);
}
