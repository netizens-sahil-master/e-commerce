/**
 * Centralized storefront route builders.
 * Single source of truth so navigation, data, and UI components never hardcode URLs.
 */
export const ROUTES = {
  home: "/",
  lookbook: "/#lookbook",
  featured: "/#featured",
  cart: "/cart",
  checkout: "/checkout",
  inquiry: "/inquiry",
  mensWear: "/mens-wear",
  mensWearCategory: (slug: string) => `/mens-wear/${slug}`,
  womensWear: "/womens-wear",
  womensWearCategory: (slug: string) => `/womens-wear/${slug}`,
  category: (slug: string) => `/categories/${slug}`,
} as const;

