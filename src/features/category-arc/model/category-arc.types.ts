export interface CategoryArcItem {
  id: string;
  title: string;
  /** Optional short word rendered as the oversized muted serif watermark behind the centered item. */
  watermark?: string;
  tagline: string;
  href: string;
  /** Background-free transparent cutout image (.webp). */
  imageSrc: string;
  imageAlt: string;
}

