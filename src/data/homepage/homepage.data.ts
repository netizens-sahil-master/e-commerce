import type { HomeSectionConfig } from "@/features/home/model/homepage.types";

export const homepageData: HomeSectionConfig[] = [
  {
    type: "hero",
    id: "hero",
    eyebrow: "Curated Everyday Goods",
    title: "Objects & garments shaped for slow living.",
    subtitle:
      "A category-agnostic storefront showcasing breathable linen apparel, single-origin pantry staples, and wheel-thrown stoneware.",
    ctaLabel: "Explore Collection",
    ctaHref: "/#categories",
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
    eyebrow: "Seasonal Lookbook",
    title: "Studies in form and texture",
    subtitle: "Explore pieces in the orbital ring or switch cleanly to grid view.",
  },
  {
    type: "category-showcase",
    id: "categories",
    eyebrow: "Browse by Category",
    title: "Filter the collection",
    subtitle:
      "Every category shares the same adaptive catalog and variant architecture.",
  },
  {
    type: "editorial",
    id: "editorial",
    eyebrow: "Material Study",
    title: "Designed in tactile batches, never mass-produced.",
    body: "From 220 GSM European flax linen to cold-milled Pampore chili and high-fired stoneware, each release prioritizes provenance, longevity, and honest craft.",
    ctaLabel: "View Linen Overshirt",
    ctaHref: "/products/linen-overshirt",
    videoSrc: "/media/studio/products/linen-overshirt/showcase.mp4",
    posterSrc: "/media/studio/products/linen-overshirt/poster.webp",
    mediaAlt: "Relaxed Linen Overshirt ambient material showcase",
  },
  {
    type: "featured-products",
    id: "featured",
    eyebrow: "Highlights",
    title: "Featured essentials",
    subtitle: "Discover our signature pieces across apparel, pantry, and home.",
  },
];

