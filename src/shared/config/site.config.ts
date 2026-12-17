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
  name: "OMNI",
  tagline: "Curated apparel, artisanal spices, handcrafted kitchenware, and home objects for a thoughtful life.",
  description:
    "Modern general storefront showcasing everyday apparel, single-origin pantry staples, and tactile home objects.",
  currency: "INR",
  locale: "en-IN",
  navLinks: [
    { label: "Shop All", href: "/#lookbook" },
    { label: "Apparel", href: "/#lookbook" },
    { label: "Pantry & Spices", href: "/#lookbook" },
    { label: "Home Objects", href: "/#lookbook" },
    { label: "Journal", href: "/#featured" },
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
