import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  hasError?: boolean;
}

/**
 * Accessible native select primitive styled with semantic tokens.
 */
export const Select = forwardRef<HTMLSelectElement, SelectProps>(function Select(
  { className, hasError = false, children, ...props },
  ref,
) {
  return (
    <select
      ref={ref}
      aria-invalid={hasError || undefined}
      className={cn(
        "h-11 w-full rounded-sm border bg-surface-elevated px-3.5 text-sm text-fg transition-colors focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50",
        hasError ? "border-danger" : "border-border-strong",
        className,
      )}
      {...props}
    >
      {children}
    </select>
  );
});

