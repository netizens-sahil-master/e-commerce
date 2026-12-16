"use client";

import { siteConfig } from "@/shared/config/site.config";
import { AppLink, Drawer, Stack } from "@/shared/ui";

export interface MobileMenuProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Accessible slide-over mobile navigation drawer.
 */
export function MobileMenu({ open, onClose }: MobileMenuProps) {
  return (
    <Drawer open={open} onClose={onClose} title={siteConfig.name} side="left">
      <nav aria-label="Mobile navigation" className="p-5">
        <Stack gap="sm">
          {siteConfig.navLinks.map((item) => (
            <AppLink
              key={item.href + item.label}
              href={item.href}
              onClick={onClose}
              className="rounded-sm px-2 py-2.5 font-serif text-2xl font-medium text-fg hover:bg-surface"
            >
              {item.label}
            </AppLink>
          ))}
        </Stack>
        <p className="mt-8 border-t border-border pt-5 text-xs leading-relaxed text-fg-muted">
          {siteConfig.tagline}
        </p>
      </nav>
    </Drawer>
  );
}

