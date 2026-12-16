import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface ContainerProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
}

/**
 * Constrained max-width container with responsive horizontal padding (320px to 1600px+).
 */
export function Container({ className, children, ...props }: ContainerProps) {
  return (
    <div
      className={cn(
        "mx-auto w-full max-w-[1440px] px-4 sm:px-6 lg:px-10",
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

