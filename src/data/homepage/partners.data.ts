import type { EditorialLook } from "@/data/looks/looks.data";
import { ROUTES } from "@/shared/config/routes";

/**
 * Curated Atelier Partners & Material Houses rendered in the expandable focus carousel
 * on the homepage below the Curated Index section.
 */
export const partnersData: EditorialLook[] = [
  {
    id: "partner-biella-mills",
    title: "Biella Wool Mill",
    departmentTag: "Partner 01 · Textiles",
    tagline: "Super 120s merino & brushed camel wool — Italy",
    caption:
      "Family-run Piedmont mill weaving our double-faced outerwear and structured suiting fabrics.",
    highlights: ["Merino Wool", "Camel Hair", "Zero-Dye Core"],
    attributes: [
      { label: "Origin", value: "Biella, Italy" },
      { label: "Specialty", value: "Outerwear Cloth" },
    ],
    href: ROUTES.mensWear,
    cutoutSrc: "/media/studio/banners/material-wool.webp",
    cutoutAltSrc: "/media/studio/banners/material-wool.webp",
    image: {
      src: "/media/studio/banners/material-wool.webp",
      alt: "Biella Wool Mill — natural merino and camel wool textiles",
    },
  },
  {
    id: "partner-sartoria-nord",
    title: "Sartoria Nord",
    departmentTag: "Partner 02 · Tailoring",
    tagline: "Unstructured coats & horn-button finishing",
    caption:
      "Small-batch tailoring workshop crafting our clean lapels, soft shoulders, and hand-tacked hems.",
    highlights: ["Hand Finished", "Horn Buttons", "Small Batch"],
    attributes: [
      { label: "Origin", value: "Antwerp, BE" },
      { label: "Specialty", value: "Tailored Coats" },
    ],
    href: ROUTES.womensWear,
    cutoutSrc: "/media/studio/banners/hero-slide-03.webp",
    cutoutAltSrc: "/media/studio/banners/hero-slide-03.webp",
    image: {
      src: "/media/studio/banners/hero-slide-03.webp",
      alt: "Sartoria Nord — close-up of tailored wool lapel and horn button",
    },
  },
  {
    id: "partner-kobo-carry",
    title: "Kobo Leather",
    departmentTag: "Partner 03 · Leather & Carry",
    tagline: "Vegetable-tanned bridle straps & travel totes",
    caption:
      "Artisan leather atelier pairing heavyweight waxed canvas with full-grain saddlery trim.",
    highlights: ["Full-Grain", "Brass Hardware", "Travel Ready"],
    attributes: [
      { label: "Origin", value: "Kyoto, JP" },
      { label: "Specialty", value: "Carryalls & Trim" },
    ],
    href: ROUTES.category("clothing"),
    cutoutSrc: "/media/studio/banners/hero-slide-02.webp",
    cutoutAltSrc: "/media/studio/banners/hero-slide-02.webp",
    image: {
      src: "/media/studio/banners/hero-slide-02.webp",
      alt: "Kobo Leather — wool overcoat paired with structured leather weekender bag",
    },
  },
  {
    id: "partner-atelier-form",
    title: "Atelier Form",
    departmentTag: "Partner 04 · Spatial Design",
    tagline: "Warm stone architecture & gallery fixtures",
    caption:
      "Industrial and interior studio designing OMNI's physical travertine displays and flagship spaces.",
    highlights: ["Travertine", "Oak Fixtures", "Quiet Spaces"],
    attributes: [
      { label: "Origin", value: "Copenhagen, DK" },
      { label: "Specialty", value: "Retail Spaces" },
    ],
    href: ROUTES.womensWear,
    cutoutSrc: "/media/studio/banners/hero-furniture.webp",
    cutoutAltSrc: "/media/studio/banners/hero-furniture.webp",
    image: {
      src: "/media/studio/banners/hero-furniture.webp",
      alt: "Atelier Form — minimalist warm stone furniture and architectural studio",
    },
  },
  {
    id: "partner-chronos-lab",
    title: "Chronos Lab",
    departmentTag: "Partner 05 · Horology & Craft",
    tagline: "Brushed steel cases & precision hardware",
    caption:
      "Independent assembly studio calibrating minimal watch dials, sapphire crystals, and solid brass details.",
    highlights: ["38mm Steel", "Sapphire Glass", "Calibrated"],
    attributes: [
      { label: "Origin", value: "Geneva, CH" },
      { label: "Specialty", value: "Timepieces" },
    ],
    href: ROUTES.category("clothing"),
    cutoutSrc: "/media/studio/banners/hero-studio-tech.webp",
    cutoutAltSrc: "/media/studio/banners/hero-studio-tech.webp",
    image: {
      src: "/media/studio/banners/hero-studio-tech.webp",
      alt: "Chronos Lab — minimal precision studio objects and hardware",
    },
  },
  {
    id: "partner-maison-lin",
    title: "Maison Lin",
    departmentTag: "Partner 06 · Linen & Outerwear",
    tagline: "Breathable Belgian flax & seasonal silhouettes",
    caption:
      "Heritage linen house supplying our airy warm-weather overshirts, trousers, and relaxed tailoring.",
    highlights: ["Belgian Flax", "240 GSM", "Pre-Washed"],
    attributes: [
      { label: "Origin", value: "Ghent, BE" },
      { label: "Specialty", value: "Flax Linen" },
    ],
    href: ROUTES.mensWear,
    cutoutSrc: "/media/studio/banners/hero-slide-01.webp",
    cutoutAltSrc: "/media/studio/banners/hero-slide-01.webp",
    image: {
      src: "/media/studio/banners/hero-slide-01.webp",
      alt: "Maison Lin — architectural courtyard tailoring and linen outerwear",
    },
  },
];

