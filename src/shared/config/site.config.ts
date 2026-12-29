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
    { label: "Departments", href: ROUTES.departments },
    { label: "Men's Wear", href: ROUTES.mensWear },
    { label: "Women's Wear", href: ROUTES.womensWear },
    { label: "Kids' Wear", href: ROUTES.kidsWear },
    { label: "Curated", href: ROUTES.featured },
  ],
  footerColumns: [
    {
      title: "Departments",
      links: [
        { label: "Men's Wear", href: ROUTES.mensWear },
        { label: "Women's Wear", href: ROUTES.womensWear },
        { label: "Kids' Wear", href: ROUTES.kidsWear },
        { label: "Curated Index", href: ROUTES.featured },
        { label: "Favourites", href: ROUTES.favourites },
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
