export interface CategoryMedia {
  src: string;
  alt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: CategoryMedia;
}

