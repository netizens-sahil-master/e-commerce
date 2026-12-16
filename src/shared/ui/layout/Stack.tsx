import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface StackProps extends HTMLAttributes<HTMLDivElement> {
  gap?: "xs" | "sm" | "md" | "lg";
  children: ReactNode;
}

const gapClasses: Record<NonNullable<StackProps["gap"]>, string> = {
  xs: "gap-1.5",
  sm: "gap-3",
  md: "gap-5",
  lg: "gap-8",
};

/**
 * Vertical flex stack with consistent spacing.
 */
export function Stack({
  gap = "md",
  className,
  children,
  ...props
}: StackProps) {
  return (
    <div className={cn("flex flex-col", gapClasses[gap], className)} {...props}>
      {children}
    </div>
  );
}

