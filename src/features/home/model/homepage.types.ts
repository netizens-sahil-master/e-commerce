export interface HeroSectionConfig {
  type: "hero";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaHref: string;
  desktopImage: { src: string; alt: string };
  mobileImage: { src: string; alt: string };
}

export interface FeaturedProductsConfig {
  type: "featured-products";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface RunwayShowcaseConfig {
  type: "runway-showcase";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface DepartmentCarouselConfig {
  type: "department-carousel";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export type HomeSectionConfig =
  | HeroSectionConfig
  | FeaturedProductsConfig
  | RunwayShowcaseConfig
  | DepartmentCarouselConfig;

