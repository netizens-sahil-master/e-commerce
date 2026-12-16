import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export interface ExternalLinkProps
  extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

/**
 * Safe external anchor opening in a new tab with noopener noreferrer.
 */
export function ExternalLink({
  className,
  children,
  rel = "noopener noreferrer",
  target = "_blank",
  ...props
}: ExternalLinkProps) {
  return (
    <a
      target={target}
      rel={rel}
      className={cn(
        "transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        className,
      )}
      {...props}
    >
      {children}
    </a>
  );
}

