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
  name: "NEXUS / SHOP",
  tagline: "A fluid curation of modern essentials, architectural furniture, and apparel crafted for everyday rhythm.",
  description:
    "Modern editorial storefront showcasing architectural essentials, apparel, and tactile objects.",
  currency: "INR",
  locale: "en-IN",
  navLinks: [
    { label: "Shop All", href: "/#lookbook" },
    { label: "Categories", href: "/#lookbook" },
    { label: "Stories", href: "/#featured" },
    { label: "Journal", href: "/#featured" },
    { label: "Conscious", href: "/#featured" },
  ],
  footerColumns: [
    {
      title: "Explore",
      links: [
        { label: "Shop All", href: "/#lookbook" },
        { label: "Curated Index", href: "/#featured" },
        { label: "Checkout", href: "/checkout" },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Checkout Demo", href: "/checkout" },
        { label: "Shipping & Returns", href: "/#featured" },
      ],
    },
  ],
};
