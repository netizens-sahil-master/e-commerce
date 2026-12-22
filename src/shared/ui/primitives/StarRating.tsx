import { Star } from "lucide-react";
import { cn } from "@/shared/lib/utils";

export const STAR_SCALE = [1, 2, 3, 4, 5] as const;

export type StarRatingSize = "sm" | "md";

const sizeClasses: Record<StarRatingSize, string> = {
  sm: "h-3.5 w-3.5",
  md: "h-4 w-4",
};

export interface StarRatingProps {
  rating: number;
  size?: StarRatingSize;
  decorative?: boolean;
  className?: string;
}

/**
 * Reusable whole-star rating display (1–5 scale).
 */
export function StarRating({
  rating,
  size = "md",
  decorative = false,
  className,
}: StarRatingProps) {
  const filledCount = Math.round(rating);
  const starSizeClass = sizeClasses[size];

  return (
    <div
      className={cn("flex items-center", size === "sm" ? "gap-0.5" : "gap-1", className)}
      {...(decorative
        ? { "aria-hidden": true as const }
        : {
            role: "img" as const,
            "aria-label": `${rating} out of ${STAR_SCALE.length} stars`,
          })}
    >
      {STAR_SCALE.map((star) => (
        <Star
          key={star}
          className={cn(
            starSizeClass,
            star <= filledCount
              ? "fill-neutral-950 text-neutral-950"
              : "text-border-strong",
          )}
          aria-hidden="true"
        />
      ))}
    </div>
  );
}

