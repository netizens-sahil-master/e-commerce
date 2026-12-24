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
  tagline: "Curated clothing, tailored essentials, footwear, watches, and bags for everyday style.",
  description:
    "Modern clothing storefront showcasing women's wear, men's wear, kids' wear, footwear, timepieces, and daily carry.",
  currency: "INR",
  locale: "en-IN",
  navLinks: [
    { label: "Shop All", href: "/#lookbook" },
    { label: "Women's Wear", href: "/womens-wear" },
    { label: "Men's Wear", href: "/mens-wear" },
    { label: "Kids' Wear", href: "/#lookbook" },
    { label: "Footwear", href: "/#lookbook" },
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
