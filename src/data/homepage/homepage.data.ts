import type { HomeSectionConfig } from "@/features/home/model/homepage.types";

export const homepageData: HomeSectionConfig[] = [
  {
    type: "hero",
    id: "hero",
    eyebrow: "Atelier Flexible · Small-Batch Goods",
    title: "Objects & garments shaped for slow living.",
    subtitle:
      "Small-batch European linen apparel, single-origin Kashmiri pantry staples, and high-fired stoneware — curated for tactile daily rituals.",
    ctaLabel: "Explore Collection",
    ctaHref: "/#lookbook",
    desktopImage: {
      src: "/media/studio/banners/hero-desktop.webp",
      alt: "Editorial collection banner",
    },
    mobileImage: {
      src: "/media/studio/banners/hero-mobile.webp",
      alt: "Editorial collection mobile banner",
    },
  },
  {
    type: "runway-showcase",
    id: "lookbook",
    eyebrow: "MAIN CATEGORIES · CURATED DEPARTMENTS",
    title: "EXPLORE BY CATEGORY.",
    subtitle: "Browse our core departments — spin to explore or click to open.",
  },
  {
    type: "material-craft",
    id: "material-craft",
    eyebrow: "05 // MATERIALITY & CRAFT",
  },
  {
    type: "testimonials-3d",
    id: "community",
    eyebrow: "SECTION 05 // COMMUNITY VOICES",
    title: "EXPERIENCE IN THREE DIMENSIONS.",
  },
  {
    type: "featured-products",
    id: "featured",
    eyebrow: "Curated Index",
    title: "Curated Index",
    subtitle: "Discover our signature pieces across apparel, pantry, and home.",
  },
];
