import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface GridProps extends HTMLAttributes<HTMLDivElement> {
  cols?: 2 | 3 | 4;
  children: ReactNode;
}

const colClasses: Record<NonNullable<GridProps["cols"]>, string> = {
  2: "grid-cols-1 sm:grid-cols-2",
  3: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3",
  4: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-4",
};

/**
 * Responsive grid layout starting at 1 column on 320px+ mobile.
 */
export function Grid({ cols = 3, className, children, ...props }: GridProps) {
  return (
    <div
      className={cn("grid gap-5 sm:gap-6 lg:gap-8", colClasses[cols], className)}
      {...props}
    >
      {children}
    </div>
  );
}

