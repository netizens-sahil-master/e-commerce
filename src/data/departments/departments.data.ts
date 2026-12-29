import { ROUTES } from "@/shared/config/routes";

export interface MainDepartment {
  id: string;
  slug: string;
  name: string;
  watermark: string;
  subCategoriesLabel: string;
  description: string;
  href: string;
  imageSrc: string;
  imageAlt: string;
  available: boolean;
}

/**
 * Single source of truth for the 3 core storefront departments displayed in
 * the homepage Monumental Depth Carousel.
 */
export const mainDepartments: MainDepartment[] = [
  {
    id: "dept-mens-wear",
    slug: "mens-wear",
    name: "Men's Wear",
    watermark: "MEN'S",
    subCategoriesLabel: "CLOTHING · WATCHES · FOOTWEAR · BAGS",
    description: "Tailored silhouettes, European flax linen, and everyday essentials.",
    href: ROUTES.mensWear,
    imageSrc: "/media/category/mens-wear.webp",
    imageAlt: "Men's Wear — structured linen overshirt and tailored essentials",
    available: true,
  },
  {
    id: "dept-womens-wear",
    slug: "womens-wear",
    name: "Women's Wear",
    watermark: "WOMEN'S",
    subCategoriesLabel: "CLOTHING · WATCHES · FOOTWEAR · BAGS",
    description: "Architectural tailoring, fluid drapes, and small-batch seasonal edits.",
    href: ROUTES.womensWear,
    imageSrc: "/media/category/womans-wear.webp",
    imageAlt: "Women's Wear — ivory tailored blazer and fluid knitwear",
    available: true,
  },
  {
    id: "dept-kids-wear",
    slug: "kids-wear",
    name: "Kids' Wear",
    watermark: "KIDS'",
    subCategoriesLabel: "CLOTHING · FOOTWEAR · BAGS",
    description: "Soft organic cotton knits and play-ready everyday essentials.",
    href: ROUTES.kidsWear,
    imageSrc: "/media/category/kidswear.webp",
    imageAlt: "Kids' Wear — soft organic cotton knitwear and everyday basics",
    available: false,
  },
];

/** Default active department centered on first load (Women's Wear). */
export const DEFAULT_DEPARTMENT_INDEX = 1;

export function getDepartmentBySlug(slug: string): MainDepartment | undefined {
  return mainDepartments.find((department) => department.slug === slug);
}

