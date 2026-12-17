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

export interface CategoryShowcaseConfig {
  type: "category-showcase";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface FeaturedProductsConfig {
  type: "featured-products";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface EditorialSectionConfig {
  type: "editorial";
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  ctaLabel: string;
  ctaHref: string;
  videoSrc: string;
  posterSrc: string;
  mediaAlt: string;
}

export interface BrandPillar {
  title: string;
  description: string;
}

export interface BrandStoryConfig {
  type: "brand-story";
  id: string;
  eyebrow: string;
  title: string;
  body: string;
  pillars: BrandPillar[];
}

export interface RunwayShowcaseConfig {
  type: "runway-showcase";
  id: string;
  eyebrow: string;
  title: string;
  subtitle: string;
}

export interface MaterialCraftConfig {
  type: "material-craft";
  id: string;
  eyebrow: string;
}

export interface Testimonials3DConfig {
  type: "testimonials-3d";
  id: string;
  eyebrow: string;
  title: string;
}

export type HomeSectionConfig =
  | HeroSectionConfig
  | CategoryShowcaseConfig
  | FeaturedProductsConfig
  | EditorialSectionConfig
  | RunwayShowcaseConfig
  | BrandStoryConfig
  | MaterialCraftConfig
  | Testimonials3DConfig;

