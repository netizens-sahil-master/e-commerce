import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Calm empty-state feedback block.
 */
export function EmptyState({
  title,
  description,
  action,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-border bg-surface/50 px-6 py-12 text-center",
        className,
      )}
    >
      <p className="font-serif text-xl font-medium text-fg">{title}</p>
      {description && (
        <p className="mt-2 max-w-sm text-sm text-fg-muted">{description}</p>
      )}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

