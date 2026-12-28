import { ROUTES } from "./routes";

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
    { label: "Shop All", href: ROUTES.lookbook },
    { label: "Women's Wear", href: ROUTES.womensWear },
    { label: "Men's Wear", href: ROUTES.mensWear },
    { label: "Kids' Wear", href: ROUTES.lookbook },
    { label: "Footwear", href: ROUTES.lookbook },
  ],
  footerColumns: [
    {
      title: "Explore",
      links: [
        { label: "Shop All", href: ROUTES.lookbook },
        { label: "Curated Index", href: ROUTES.featured },
        { label: "Checkout", href: ROUTES.checkout },
      ],
    },
    {
      title: "Support",
      links: [
        { label: "Checkout Demo", href: ROUTES.checkout },
        { label: "Shipping & Returns", href: ROUTES.featured },
      ],
    },
  ],
};
