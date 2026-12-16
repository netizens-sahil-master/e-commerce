import { Skeleton } from "@/shared/ui/primitives/Skeleton";
import { cn } from "@/shared/lib/utils";

export interface LoadingStateProps {
  label?: string;
  className?: string;
}

/**
 * Accessible loading skeleton block.
 */
export function LoadingState({
  label = "Loading content",
  className,
}: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-label={label}
      className={cn("space-y-4 py-8", className)}
    >
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-64 w-full" />
      <span className="sr-only">{label}</span>
    </div>
  );
}

