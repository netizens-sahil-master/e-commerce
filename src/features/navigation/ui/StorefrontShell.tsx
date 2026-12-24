import type { ReactNode } from "react";
import { Footer } from "./Footer";
import { StorefrontHeaderShell } from "./StorefrontHeaderShell";

export interface StorefrontShellProps {
  children: ReactNode;
}

/**
 * Shared Server Component chrome wrapping storefront routes and root fallbacks
 * with the default navbar and footer.
 */
export function StorefrontShell({ children }: StorefrontShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-bg text-fg">
      <StorefrontHeaderShell />
      {children}
      <Footer />
    </div>
  );
}

