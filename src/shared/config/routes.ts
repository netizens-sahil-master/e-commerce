/**
 * Centralized storefront route builders.
 * Single source of truth so navigation, data, and UI components never hardcode URLs.
 */
export const ROUTES = {
  home: "/",
  lookbook: "/#lookbook",
  departments: "/#lookbook",
  featured: "/#featured",
  cart: "/cart",
  checkout: "/checkout",
  mensWear: "/mens-wear",
  mensWearCategory: (slug: string) => `/mens-wear/${slug}`,
  womensWear: "/womens-wear",
  womensWearCategory: (slug: string) => `/womens-wear/${slug}`,
  kidsWear: "/kids-wear",
  kidsWearCategory: (slug: string) => `/kids-wear/${slug}`,
  watches: "/watches",
  category: (slug: string) => `/categories/${slug}`,
  favourites: "/favourites",
} as const;

