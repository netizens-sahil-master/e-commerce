import { mensWearRingLooks } from "@/data/mens-wear/mens-wear.data";
import { watchesExtraProducts } from "@/data/products/watches-products.data";
import { womensWearRunwayLooks } from "@/data/womens-wear/womens-wear.data";
import { ROUTES } from "@/shared/config/routes";

export type DepartmentHubSlug = "mens-wear" | "womens-wear" | "kids-wear";

export interface DepartmentDisciplineItem {
  id: string;
  indexLabel: string;
  eyebrow: string;
  badgeLabel: string;
  previewTag: string;
  isMultiCategory: boolean;
  title: string;
  description: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
}

export interface DepartmentHubConfig {
  slug: DepartmentHubSlug;
  breadcrumbLabel: string;
  title: string;
  subtitle: string;
  disciplines: DepartmentDisciplineItem[];
}

const watchCount = watchesExtraProducts.length;
const mensClothingCount = mensWearRingLooks.length;
const womensClothingCount = womensWearRunwayLooks.length;

const DEPARTMENT_HUBS: Record<DepartmentHubSlug, DepartmentHubConfig> = {
  "mens-wear": {
    slug: "mens-wear",
    breadcrumbLabel: "Men's Wear",
    title: "Men's Wear",
    subtitle:
      "Choose a discipline below — step inside Clothing to browse individual garment categories, or open Watches, Footwear, and Bags directly.",
    disciplines: [
      {
        id: "mens-clothing",
        indexLabel: "01",
        eyebrow: "Explore Sub-Categories",
        badgeLabel: `${mensClothingCount} Categories`,
        previewTag: "Multi-Category",
        isMultiCategory: true,
        title: "Clothing",
        description:
          "Tailored shirts, structured overshirts, knitwear, suiting, and occasion ethnic silhouettes.",
        href: ROUTES.mensWearClothing,
        imageSrc: "/media/category/mens-wear.webp",
        imageAlt: "Men's Clothing — structured olive overshirt and natural linen shirt",
      },
      {
        id: "mens-watches",
        indexLabel: "02",
        eyebrow: "Direct Collection",
        badgeLabel: `${watchCount} Styles`,
        previewTag: "Direct Collection",
        isMultiCategory: false,
        title: "Watches",
        description:
          "Brushed steel chronographs and minimal leather dress timepieces.",
        href: ROUTES.mensWearWatches,
        imageSrc: "/media/category/watches.webp",
        imageAlt: "Men's Watches — minimal wristwatch with leather strap",
      },
      {
        id: "mens-footwear",
        indexLabel: "03",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Direct Collection",
        isMultiCategory: false,
        title: "Footwear",
        description:
          "Low-profile suede trainers, penny loafers, and refined leather staples.",
        href: ROUTES.mensWearFootwear,
        imageSrc: "/media/category/footwears.webp",
        imageAlt: "Men's Footwear — minimalist suede and leather sneakers",
      },
      {
        id: "mens-bags",
        indexLabel: "04",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Direct Collection",
        isMultiCategory: false,
        title: "Bags",
        description:
          "Waxed canvas totes, structured carryalls, and solid-brass hardware.",
        href: ROUTES.mensWearBags,
        imageSrc: "/media/category/bags.webp",
        imageAlt: "Men's Bags — heavyweight waxed canvas tote bag",
      },
    ],
  },
  "womens-wear": {
    slug: "womens-wear",
    breadcrumbLabel: "Women's Wear",
    title: "Women's Wear",
    subtitle:
      "Choose a discipline below — step inside Clothing to browse individual garment categories, or open Watches, Footwear, and Bags directly.",
    disciplines: [
      {
        id: "womens-clothing",
        indexLabel: "01",
        eyebrow: "Explore Sub-Categories",
        badgeLabel: `${womensClothingCount} Categories`,
        previewTag: "Multi-Category",
        isMultiCategory: true,
        title: "Clothing",
        description:
          "Fluid dresses, festive co-ords, kurta sets, sarees, tailoring, and seasonal outerwear.",
        href: ROUTES.womensWearClothing,
        imageSrc: "/media/category/womans-wear.webp",
        imageAlt: "Women's Clothing — tailored wool coat and soft knitwear",
      },
      {
        id: "womens-watches",
        indexLabel: "02",
        eyebrow: "Direct Collection",
        badgeLabel: `${watchCount} Styles`,
        previewTag: "Direct Collection",
        isMultiCategory: false,
        title: "Watches",
        description:
          "Minimal dials, brushed steel cases, and vegetable-tanned leather straps.",
        href: ROUTES.womensWearWatches,
        imageSrc: "/media/category/watches.webp",
        imageAlt: "Women's Watches — minimal wristwatch with leather strap",
      },
      {
        id: "womens-footwear",
        indexLabel: "03",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Direct Collection",
        isMultiCategory: false,
        title: "Footwear",
        description:
          "Soft suede trainers, sculptural leather flats, and calm neutral staples.",
        href: ROUTES.womensWearFootwear,
        imageSrc: "/media/category/footwears.webp",
        imageAlt: "Women's Footwear — minimalist suede and leather sneakers",
      },
      {
        id: "womens-bags",
        indexLabel: "04",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Direct Collection",
        isMultiCategory: false,
        title: "Bags",
        description:
          "Structured leather totes, sculpted crossbody bags, and waxed canvas carryalls.",
        href: ROUTES.womensWearBags,
        imageSrc: "/media/category/bags.webp",
        imageAlt: "Women's Bags — heavyweight waxed canvas tote bag",
      },
    ],
  },
  "kids-wear": {
    slug: "kids-wear",
    breadcrumbLabel: "Kids' Wear",
    title: "Kids' Wear",
    subtitle:
      "Soft organic cotton knits and play-ready everyday essentials — explore each upcoming discipline below.",
    disciplines: [
      {
        id: "kids-clothing",
        indexLabel: "01",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Launching Soon",
        isMultiCategory: false,
        title: "Clothing",
        description:
          "Organic cotton knits, breathable jersey tees, and relaxed everyday trousers.",
        href: ROUTES.kidsWearClothing,
        imageSrc: "/media/category/kidswear.webp",
        imageAlt: "Kids' Clothing — soft organic cotton knitwear",
      },
      {
        id: "kids-footwear",
        indexLabel: "02",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Launching Soon",
        isMultiCategory: false,
        title: "Footwear",
        description:
          "Lightweight cushioned trainers and easy slip-ons built for all-day play.",
        href: ROUTES.kidsWearFootwear,
        imageSrc: "/media/category/footwears.webp",
        imageAlt: "Kids' Footwear — minimalist cushioned sneakers",
      },
      {
        id: "kids-bags",
        indexLabel: "03",
        eyebrow: "Direct Collection",
        badgeLabel: "Launching Soon",
        previewTag: "Launching Soon",
        isMultiCategory: false,
        title: "Bags",
        description:
          "Durable waxed canvas backpacks and compact everyday carry essentials.",
        href: ROUTES.kidsWearBags,
        imageSrc: "/media/category/bags.webp",
        imageAlt: "Kids' Bags — durable waxed canvas bags",
      },
    ],
  },
};

export function getDepartmentHubConfig(
  slug: DepartmentHubSlug,
): DepartmentHubConfig {
  return DEPARTMENT_HUBS[slug];
}

