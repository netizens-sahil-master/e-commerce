import Link, { type LinkProps } from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface AppLinkProps
  extends LinkProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> {
  children: ReactNode;
}

/**
 * Framework adapter around next/link with consistent focus-visible styling.
 */
export function AppLink({ className, children, ...props }: AppLinkProps) {
  return (
    <Link
      className={cn(
        "transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
      {...props}
    >
      {children}
    </Link>
  );
}

