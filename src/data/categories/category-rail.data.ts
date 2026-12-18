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

export function getCategoryRailBySlug(
  slug: string,
): CategoryRailCollection | undefined {
  return categoryRailCollections.find((col) => col.slug === slug);
}

export function getAllCategoryRailSlugs(): string[] {
  return categoryRailCollections.map((col) => col.slug);
}
