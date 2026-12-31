"use client";

import { usePathname } from "next/navigation";
import { isNavRouteActive } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site.config";
import { handleSamePageScroll } from "@/shared/lib/scroll";
import { cn } from "@/shared/lib/utils";
import { AppLink, Drawer, Stack } from "@/shared/ui";

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Accessible slide-over mobile navigation drawer.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  const pathname = usePathname();

  return (
    <Drawer open={open} onClose={onClose} title={siteConfig.name} side="left">
      <nav aria-label="Mobile navigation" className="p-5">
        <Stack gap="sm">
          {siteConfig.navLinks.map((item) => {
            const isActive = isNavRouteActive(pathname, item.href);
            return (
              <AppLink
                key={item.href + item.label}
                href={item.href}
                onClick={(event) => {
                  handleSamePageScroll(event, item.href, pathname);
                  onClose();
                }}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "rounded-sm px-2 py-2.5 font-serif text-2xl font-medium transition-colors hover:bg-surface",
                  isActive ? "bg-surface text-fg" : "text-fg/80",
                )}
              >
                {item.label}
              </AppLink>
            );
          })}
        </Stack>
        <p className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-fg-muted">
          {siteConfig.tagline}
        </p>
      </nav>
    </Drawer>
  );
}

