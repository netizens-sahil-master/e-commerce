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
  mensWearClothing: "/mens-wear/clothing",
  mensWearCategory: (slug: string) => `/mens-wear/clothing/${slug}`,
  mensWearWatches: "/mens-wear/watches",
  mensWearFootwear: "/mens-wear/footwear",
  mensWearBags: "/mens-wear/bags",

  womensWear: "/womens-wear",
  womensWearClothing: "/womens-wear/clothing",
  womensWearCategory: (slug: string) => `/womens-wear/clothing/${slug}`,
  womensWearWatches: "/womens-wear/watches",
  womensWearFootwear: "/womens-wear/footwear",
  womensWearBags: "/womens-wear/bags",

  kidsWear: "/kids-wear",
  kidsWearClothing: "/kids-wear/clothing",
  kidsWearCategory: (slug: string) => `/kids-wear/clothing/${slug}`,
  kidsWearFootwear: "/kids-wear/footwear",
  kidsWearBags: "/kids-wear/bags",

  watches: "/watches",
  category: (slug: string) => `/categories/${slug}`,
  favourites: "/favourites",
} as const;

/**
 * Checks whether a navigation link should appear active for the current pathname.
 * Hash links (e.g. "/#lookbook") are never marked active as nested sections.
 */
export function isNavRouteActive(pathname: string | null, href: string): boolean {
  if (!pathname || href.includes("#")) return false;
  if (href === ROUTES.home) return pathname === ROUTES.home;
  return pathname === href || pathname.startsWith(`${href}/`);
}
