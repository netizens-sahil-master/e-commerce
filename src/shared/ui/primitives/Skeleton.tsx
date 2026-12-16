import type { HTMLAttributes } from "react";
import { cn } from "@/shared/lib/utils";

export type SkeletonProps = HTMLAttributes<HTMLDivElement>;

/**
 * Subtle loading placeholder using semantic surface tokens.
 */
export function Skeleton({ className, ...props }: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-sm bg-surface", className)}
      {...props}
    />
  );
}

