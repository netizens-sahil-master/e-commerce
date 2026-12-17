import type { Category } from "@/entities/category/model/category.types";
import { categorySchema } from "@/entities/product/model/product.schema";

const rawCategories: Category[] = [
  {
    id: "apparel",
    slug: "apparel",
    name: "Apparel",
    description: "Breathable natural-fiber garments tailored for daily wear.",
    image: {
      src: "/media/studio/categories/apparel.webp",
      alt: "Editorial natural-fiber apparel collection",
    },
  },
  {
    id: "pantry",
    slug: "pantry",
    name: "Pantry & Spices",
    description: "Single-origin harvests stone-ground in small batches.",
    image: {
      src: "/media/studio/categories/pantry.webp",
      alt: "Single-origin Kashmiri spices and pantry staples",
    },
  },
  {
    id: "objects",
    slug: "objects",
    name: "Home Objects",
    description: "Tactile ceramic and stoneware essentials for slow rituals.",
    image: {
      src: "/media/studio/categories/objects.webp",
      alt: "Minimalist stoneware and pour-over home objects",
    },
  },
];

export const categoriesData: Category[] = rawCategories.map((category) =>
  categorySchema.parse(category),
);

