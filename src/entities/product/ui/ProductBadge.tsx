import { Badge, type BadgeVariant } from "@/shared/ui";

export interface ProductBadgeProps {
  label: string;
  variant?: BadgeVariant;
  className?: string;
}

/**
 * Editorial status badge for product cards and detail headers.
 */
export function ProductBadge({
  label,
  variant = "neutral",
  className,
}: ProductBadgeProps) {
  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  );
}

