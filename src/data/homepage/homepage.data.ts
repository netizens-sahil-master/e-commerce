import type { HomeSectionConfig } from "@/features/home/model/homepage.types";
import { ROUTES } from "@/shared/config/routes";

export const homepageData: HomeSectionConfig[] = [
  {
    type: "hero",
    id: "hero",
    eyebrow: "Atelier Flexible · Small-Batch Apparel",
    title: "Garments & essentials shaped for slow living.",
    subtitle:
      "Small-batch women's, men's, and kids' clothing alongside refined footwear, leather watches, and everyday carry.",
    ctaLabel: "Explore Collection",
    ctaHref: ROUTES.lookbook,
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
    type: "featured-products",
    id: "featured",
    eyebrow: "Curated Index",
    title: "Curated Index",
    subtitle: "Discover our signature pieces across apparel, footwear, watches, and carry.",
  },
  {
    type: "partners-showcase",
    id: "partners",
    eyebrow: "ATELIER PARTNERS · MILLS & HOUSES",
    title: "CRAFTED WITH OUR PARTNERS.",
    subtitle:
      "Hover or swipe to explore the heritage mills, tailoring houses, and design studios behind every piece.",
  },
];
