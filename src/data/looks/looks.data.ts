import { ROUTES } from "@/shared/config/routes";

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
    id: "cat-womens-wear",
    title: "Women's Wear",
    departmentTag: "Category 01 · Apparel",
    tagline: "Tailored Coats, Knitwear & Dresses",
    caption:
      "Soft merino knits, belted wool coats, and effortless everyday silhouettes crafted in natural fibers.",
    highlights: ["Wool Coats", "Knitwear", "Tailored Tops", "Dresses"],
    attributes: [
      { label: "Focus", value: "Natural Fibers" },
      { label: "Craft", value: "Small-Batch Tailored" },
      { label: "Season", value: "All-Year Core" },
    ],
    href: ROUTES.womensWear,
    cutoutSrc: "/media/category/womans-wear.webp",
    cutoutAltSrc: "/media/category/womans-wear.webp",
    isFramedMedia: true,
    image: {
      src: "/media/category/womans-wear.webp",
      alt: "Women's Wear — tailored coat and knitwear category",
    },
  },
  {
    id: "cat-mens-wear",
    title: "Men's Wear",
    departmentTag: "Category 02 · Apparel",
    tagline: "Overshirts, Shirts & Tailoring",
    caption:
      "Structured cotton overshirts, breathable linen layers, and refined daily tailoring built to last.",
    highlights: ["Overshirts", "Casual Shirts", "Suiting", "Outerwear"],
    attributes: [
      { label: "Fabric", value: "Cotton & Linen" },
      { label: "Fit", value: "Relaxed Tailored" },
      { label: "Season", value: "All-Year Core" },
    ],
    href: ROUTES.mensWear,
    cutoutSrc: "/media/category/mens-wear.webp",
    cutoutAltSrc: "/media/category/mens-wear.webp",
    isFramedMedia: true,
    image: {
      src: "/media/category/mens-wear.webp",
      alt: "Men's Wear — structured overshirt and tailoring category",
    },
  },
  {
    id: "cat-watches",
    title: "Watches & Timepieces",
    departmentTag: "Category 03 · Accessories",
    tagline: "Minimal Dials & Leather Straps",
    caption:
      "Classic stainless steel timepieces paired with supple vegetable-tanned leather straps.",
    highlights: ["Minimal Dials", "Leather Straps", "Daily Classics", "Gift Sets"],
    attributes: [
      { label: "Case", value: "Brushed Steel" },
      { label: "Strap", value: "Full-Grain Leather" },
      { label: "Style", value: "Timeless Dress" },
    ],
    href: ROUTES.category("clothing"),
    cutoutSrc: "/media/category/watches.webp",
    cutoutAltSrc: "/media/category/watches.webp",
    isFramedMedia: true,
    image: {
      src: "/media/category/watches.webp",
      alt: "Watches and Timepieces — leather strap wristwatch category",
    },
  },
  {
    id: "cat-footwear",
    title: "Footwear",
    departmentTag: "Category 04 · Shoes",
    tagline: "Suede Trainers & Leather Classics",
    caption:
      "Low-profile suede sneakers and crisp leather everyday shoes finished with cushioned soles.",
    highlights: ["Suede Sneakers", "Court Trainers", "Daily Classics", "Neutral Tones"],
    attributes: [
      { label: "Upper", value: "Suede & Leather" },
      { label: "Sole", value: "Cushioned Rubber" },
      { label: "Comfort", value: "All-Day Wear" },
    ],
    href: ROUTES.category("clothing"),
    cutoutSrc: "/media/category/footwears.webp",
    cutoutAltSrc: "/media/category/footwears.webp",
    isFramedMedia: true,
    image: {
      src: "/media/category/footwears.webp",
      alt: "Footwear — minimalist suede and leather sneakers category",
    },
  },
  {
    id: "cat-kids-wear",
    title: "Kids' Wear",
    departmentTag: "Category 05 · Apparel",
    tagline: "Soft Knits & Play-Ready Basics",
    caption:
      "Breathable cotton tees, cozy ribbed sweaters, and relaxed trousers designed for movement.",
    highlights: ["Ribbed Knits", "Cotton Basics", "Easy Trousers", "Neutral Sets"],
    attributes: [
      { label: "Fabric", value: "Organic Cotton" },
      { label: "Feel", value: "Soft & Breathable" },
      { label: "Care", value: "Easy Machine Wash" },
    ],
    href: ROUTES.category("clothing"),
    cutoutSrc: "/media/category/kidswear.webp",
    cutoutAltSrc: "/media/category/kidswear.webp",
    isFramedMedia: true,
    image: {
      src: "/media/category/kidswear.webp",
      alt: "Kids' Wear — soft cotton knits and everyday basics category",
    },
  },
  {
    id: "cat-bags",
    title: "Bags & Carry",
    departmentTag: "Category 06 · Carry",
    tagline: "Waxed Canvas & Leather Goods",
    caption:
      "Heavyweight dry-waxed cotton totes, structured daily carryalls, and bridle leather trim.",
    highlights: ["Canvas Totes", "Daily Carry", "Travel Bags", "Leather Trim"],
    attributes: [
      { label: "Fabric", value: "18 oz Waxed Canvas" },
      { label: "Hardware", value: "Solid Brass" },
      { label: "Straps", value: "Bridle Leather" },
    ],
    href: ROUTES.category("clothing"),
    cutoutSrc: "/media/category/bags.webp",
    cutoutAltSrc: "/media/category/bags.webp",
    isFramedMedia: true,
    image: {
      src: "/media/category/bags.webp",
      alt: "Bags and Carry — waxed canvas tote bags category",
    },
  },
];
