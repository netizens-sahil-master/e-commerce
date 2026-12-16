export type ProductMediaType = "image" | "video";

export interface ProductMedia {
  id: string;
  type: ProductMediaType;
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** Required when type === "video" */
  poster?: string;
  objectPosition?: string;
}

