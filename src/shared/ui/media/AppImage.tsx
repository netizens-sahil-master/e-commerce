import Image, { type ImageProps } from "next/image";
import { cn } from "@/shared/lib/utils";

export type AppImageProps = ImageProps;

/**
 * Framework adapter around next/image with centralized sizes and cover defaults.
 */
export function AppImage({
  className,
  sizes = "(max-width: 768px) 100vw, (max-width: 1280px) 50vw, 33vw",
  draggable = false,
  alt,
  ...props
}: AppImageProps) {
  return (
    <Image
      alt={alt}
      sizes={sizes}
      draggable={draggable}
      className={cn("object-cover select-none", className)}
      {...props}
    />
  );
}

