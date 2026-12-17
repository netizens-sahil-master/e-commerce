"use client";

import { useState } from "react";
import { Menu, ShoppingBag } from "lucide-react";
import { siteConfig } from "@/shared/config/site.config";
import { AppLink, Container, IconButton } from "@/shared/ui";
import { MobileMenu } from "./MobileMenu";

export interface HeaderProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

/**
 * Sticky storefront header with responsive mobile drawer and desktop nav.
 */
export function Header({ cartCount = 0, onOpenCart }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/80 bg-bg/90 backdrop-blur-md">
        <Container className="flex h-16 items-center justify-between gap-4">
          <div className="flex items-center gap-2 md:hidden">
            <IconButton
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </IconButton>
          </div>

          <AppLink
            href="/"
            className="truncate font-serif text-xl font-medium tracking-tight text-fg sm:text-2xl"
          >
            {siteConfig.name}
          </AppLink>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {siteConfig.navLinks.map((item) => (
              <AppLink
                key={item.href + item.label}
                href={item.href}
                className="text-xs font-medium uppercase tracking-widest text-fg-muted hover:text-fg"
              >
                {item.label}
              </AppLink>
            ))}
          </nav>

          <div className="flex items-center gap-1">
            {onOpenCart ? (
              <IconButton
                aria-label={`Open shopping bag (${cartCount} items)`}
                data-bag-target="true"
                onClick={onOpenCart}
                className="relative"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 flex h-4 min-w-4 items-center justify-center rounded-pill bg-accent px-1 text-[10px] font-medium text-accent-fg transition-transform duration-300">
                    {cartCount}
                  </span>
                )}
              </IconButton>
            ) : (
              <AppLink
                href="/checkout"
                aria-label="Go to checkout"
                data-bag-target="true"
                className="inline-flex h-10 w-10 items-center justify-center rounded-pill text-fg transition-colors hover:bg-surface"
              >
                <ShoppingBag className="h-5 w-5" />
              </AppLink>
            )}
          </div>
        </Container>
      </header>

      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
}

