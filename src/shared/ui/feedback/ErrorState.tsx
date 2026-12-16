import type { ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface ErrorStateProps {
  title?: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

/**
 * Recoverable error-state feedback block.
 */
export function ErrorState({
  title = "Something went wrong",
  description = "We encountered an unexpected issue. Please try again.",
  action,
  className,
}: ErrorStateProps) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center rounded-md border border-danger/30 bg-danger/5 px-6 py-12 text-center",
        className,
      )}
    >
      <p className="font-serif text-xl font-medium text-fg">{title}</p>
      <p className="mt-2 max-w-md text-sm text-fg-muted">{description}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

