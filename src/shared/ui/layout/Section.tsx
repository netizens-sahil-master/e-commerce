import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface SectionProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
}

/**
 * Vertical rhythm section wrapper.
 */
export function Section({ className, children, ...props }: SectionProps) {
  return (
    <section
      className={cn("overflow-x-clip py-12 sm:py-16 lg:py-24", className)}
      {...props}
    >
      {children}
    </section>
  );
}

