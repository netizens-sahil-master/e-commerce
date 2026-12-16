import type { Category } from "@/entities/category/model/category.types";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, MediaFrame } from "@/shared/ui";

export interface CategoryCardProps {
  category: Category;
  href?: string;
  className?: string;
}

/**
 * Editorial category preview card linking to filtered discovery.
 */
export function CategoryCard({
  category,
  href = "/#categories",
  className,
}: CategoryCardProps) {
  return (
    <AppLink
      href={href}
      className={cn(
        "group block overflow-hidden rounded-md border border-border/60 bg-surface-elevated transition-colors hover:border-border-strong",
        className,
      )}
    >
      <MediaFrame ratio="4/5">
        <AppImage
          src={category.image.src}
          alt={category.image.alt}
          fill
          className="transition-transform duration-500 ease-out group-hover:scale-[1.03]"
        />
      </MediaFrame>
      <div className="p-4">
        <h3 className="font-serif text-xl font-medium text-fg">
          {category.name}
        </h3>
        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fg-muted">
          {category.description}
        </p>
      </div>
    </AppLink>
  );
}

