import type { Category } from "@/entities/category/model/category.types";
import { categorySchema } from "@/entities/product/model/product.schema";

const rawCategories: Category[] = [
  {
    id: "womens-wear",
    slug: "womens-wear",
    name: "Women's Wear",
    description: "Tailored coats, merino knitwear, and everyday silhouettes.",
    image: {
      src: "/media/category/womans-wear.webp",
      alt: "Women's Wear — tailored coat and knitwear category",
    },
  },
  {
    id: "mens-wear",
    slug: "mens-wear",
    name: "Men's Wear",
    description: "Overshirts, casual shirts, suiting, and refined outerwear.",
    image: {
      src: "/media/category/mens-wear.webp",
      alt: "Men's Wear — structured overshirt and tailoring category",
    },
  },
  {
    id: "watches",
    slug: "watches",
    name: "Watches & Timepieces",
    description: "Minimal stainless steel dials paired with leather straps.",
    image: {
      src: "/media/category/watches.webp",
      alt: "Watches and Timepieces — leather strap wristwatch category",
    },
  },
  {
    id: "footwear",
    slug: "footwear",
    name: "Footwear",
    description: "Low-profile suede trainers and crisp leather classics.",
    image: {
      src: "/media/category/footwears.webp",
      alt: "Footwear — minimalist suede and leather sneakers category",
    },
  },
  {
    id: "kids-wear",
    slug: "kids-wear",
    name: "Kids' Wear",
    description: "Soft cotton knits and play-ready everyday essentials.",
    image: {
      src: "/media/category/kidswear.webp",
      alt: "Kids' Wear — soft cotton knits and everyday basics category",
    },
  },
  {
    id: "bags",
    slug: "bags",
    name: "Bags & Carry",
    description: "Dry-waxed canvas totes and structured daily carryalls.",
    image: {
      src: "/media/category/bags.webp",
      alt: "Bags and Carry — waxed canvas tote bags category",
    },
  },
];

export const categoriesData: Category[] = rawCategories.map((category) =>
  categorySchema.parse(category),
);
