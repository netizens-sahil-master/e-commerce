export interface NavLinkItem {
  label: string;
  href: string;
}

export interface FooterColumn {
  title: string;
  links: NavLinkItem[];
}

export interface SiteConfig {
  name: string;
  tagline: string;
  description: string;
  currency: string;
  locale: string;
  navLinks: NavLinkItem[];
  footerColumns: FooterColumn[];
}

export const siteConfig: SiteConfig = {
  name: "Atelier Flexible",
  tagline: "Thoughtfully crafted essentials for everyday living.",
  description:
    "Category-agnostic editorial storefront built with Next.js App Router, FSD-lite architecture, and purposeful motion.",
  currency: "INR",
  locale: "en-IN",
  navLinks: [
    { label: "Shop", href: "/#featured" },
    { label: "Categories", href: "/#categories" },
    { label: "Story", href: "/#story" },
    { label: "Checkout", href: "/checkout" },
  ],
  footerColumns: [
    {
      title: "Explore",
      links: [
        { label: "Featured", href: "/#featured" },
        { label: "Categories", href: "/#categories" },
        { label: "Brand Story", href: "/#story" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Checkout Demo", href: "/checkout" },
        { label: "Shipping & Returns", href: "/#story" },
      ],
    },
  ],
};

