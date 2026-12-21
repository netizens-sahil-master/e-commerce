import type { CategoryRailItem } from "@/data/categories/category-rail.data";
import type { Product } from "@/entities/product/model/product.types";

export interface ShowcaseView {
  id: string;
  indexLabel: string;
  label: string;
  src: string;
  alt: string;
}

const MAX_IMAGE_VIEWS = 4;

/**
 * Builds showcase views strictly from real available product/variant images:
 * - View 01 is the active garment/variant image.
 * - Additional distinct real images from `backCutoutSrc` and `product.media`
 *   are included up to 4 views—never fabricating cropped duplicates.
 */
export function buildShowcaseViews({
  item,
  product,
  primaryImage,
}: {
  item: CategoryRailItem;
  product?: Product;
  primaryImage: { id: string; src: string; alt: string };
}): ShowcaseView[] {
  const views: ShowcaseView[] = [
    {
      id: `full-${primaryImage.id}`,
      indexLabel: "01",
      label: "Front",
      src: primaryImage.src,
      alt: primaryImage.alt,
    },
  ];

  const seenSrcs = new Set<string>([primaryImage.src]);

  if (item.backCutoutSrc && !seenSrcs.has(item.backCutoutSrc)) {
    seenSrcs.add(item.backCutoutSrc);
    views.push({
      id: `back-${item.id}`,
      indexLabel: String(views.length + 1).padStart(2, "0"),
      label: "Back",
      src: item.backCutoutSrc,
      alt: `${item.alt} back view`,
    });
  }

  if (product) {
    for (const mediaItem of product.media) {
      if (views.length >= MAX_IMAGE_VIEWS) break;
      if (mediaItem.type === "image" && !seenSrcs.has(mediaItem.src)) {
        seenSrcs.add(mediaItem.src);
        const isBack = mediaItem.id.toLowerCase().includes("back");
        views.push({
          id: `media-${mediaItem.id}`,
          indexLabel: String(views.length + 1).padStart(2, "0"),
          label: isBack
            ? "Back"
            : `View ${String(views.length + 1).padStart(2, "0")}`,
          src: mediaItem.src,
          alt: mediaItem.alt,
        });
      }
    }
  }

  return views;
}
