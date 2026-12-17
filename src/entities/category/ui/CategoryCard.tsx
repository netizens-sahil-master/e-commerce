import { ArrowUpRight } from "lucide-react";
import type { Category } from "@/entities/category/model/category.types";
import { cn } from "@/shared/lib/utils";
import { AppImage, AppLink, MediaFrame } from "@/shared/ui";

export interface CategoryCardProps {
  category: Category;
  href?: string;
  className?: string;
}

/**
 * Frameless studio category tile with crisp upright framing linking to discovery.
 */
export function CategoryCard({
  category,
  href = "/#categories",
  className,
}: CategoryCardProps) {
  return (
    <AppLink
      href={href}
      className={cn("group block h-full", className)}
    >
      <MediaFrame ratio="4/5" className="rounded-2xl bg-surface">
        <AppImage
          src={category.image.src}
          alt={category.image.alt}
          fill
          className="transition-transform duration-500 ease-out group-hover:scale-[1.025]"
        />
      </MediaFrame>
      <div className="flex items-start justify-between gap-3 pt-3.5">
        <div>
          <h3 className="font-serif text-xl font-medium text-fg underline-offset-4 group-hover:underline">
            {category.name}
          </h3>
          <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-fg-muted">
            {category.description}
          </p>
        </div>
        <ArrowUpRight
          aria-hidden="true"
          className="mt-1 h-4 w-4 shrink-0 text-fg-muted transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-fg"
        />
      </div>
    </AppLink>
  );
}
