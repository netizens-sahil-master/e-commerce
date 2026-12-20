import type { CategoryRailItem } from "@/data/categories/category-rail.data";
import type { Product } from "@/entities/product/model/product.types";

export interface ProductReviewItem {
  id: string;
  reviewerName: string;
  initials: string;
  location: string;
  verified: boolean;
  rating: number;
  quote: string;
  purchasedVariant?: string;
}

export interface RatingBreakdownRow {
  stars: 5 | 4 | 3 | 2 | 1;
  count: number;
  percentage: number;
}

export interface ProductReviewsSummary {
  averageRating: number;
  totalRatings: number;
  breakdown: RatingBreakdownRow[];
  reviews: ProductReviewItem[];
}

const STAR_LEVELS: readonly (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];
const TARGET_REVIEW_COUNT = 100;

/**
 * Allocates `total` integer units across weights using largest-remainder rounding
 * so the resulting array always sums to exactly `total`.
 */
function distributeIntegers(weights: readonly number[], total: number): number[] {
  if (total <= 0) return weights.map(() => 0);

  const weightSum = weights.reduce((acc, w) => acc + w, 0) || 1;
  const exact = weights.map((w) => (w / weightSum) * total);
  const floored = exact.map((val) => Math.floor(val));
  const remainder = total - floored.reduce((acc, val) => acc + val, 0);

  const indicesByFraction = exact
    .map((val, idx) => ({ idx, frac: val - floored[idx] }))
    .sort((a, b) => b.frac - a.frac);

  for (let i = 0; i < remainder; i++) {
    const target = indicesByFraction[i % indicesByFraction.length];
    if (target) {
      floored[target.idx] += 1;
    }
  }

  return floored;
}

function getWeightsForRating(rating: number): readonly number[] {
  if (rating >= 4.9) return [0.91, 0.07, 0.02, 0, 0];
  if (rating >= 4.75) return [0.83, 0.13, 0.03, 0.01, 0];
  if (rating >= 4.5) return [0.74, 0.18, 0.05, 0.02, 0.01];
  return [0.64, 0.22, 0.09, 0.03, 0.02];
}

const FIRST_NAMES = [
  "Elena", "Aarav", "Soren", "Clara", "Rohan", "Maya", "Liam", "Nadia",
  "Kabir", "Sofia", "Julian", "Ananya", "Lucas", "Meera", "Theo", "Zara",
  "Vikram", "Freya", "Dev", "Isla", "Arjun", "Camille", "Noah", "Tanya",
] as const;

const LAST_INITIALS = ["D.", "M.", "V.", "H.", "K.", "L.", "T.", "R.", "S.", "P."] as const;

const CITIES = [
  "London", "Mumbai", "Copenhagen", "Paris", "Bengaluru", "Tokyo",
  "New York", "Berlin", "Melbourne", "Zurich", "Delhi", "Singapore",
] as const;

const SIZE_LABELS = ["Size S", "Size M", "Size L", "Size XL"] as const;

/**
 * Computes a mathematically consistent 5★-to-1★ breakdown and 100 deterministic
 * verified buyer reviews for a product in the Quick-Inspect Reviews Showcase.
 */
export function buildProductReviewsSummary(
  item: CategoryRailItem,
  product?: Product,
): ProductReviewsSummary {
  const averageRating = product?.rating ?? 4.8;
  const totalRatings = Math.max(TARGET_REVIEW_COUNT, product?.reviewCount ?? 100);

  const weights = getWeightsForRating(averageRating);
  const counts = distributeIntegers(weights, totalRatings);
  const percentages = distributeIntegers(counts, 100);

  const breakdown: RatingBreakdownRow[] = STAR_LEVELS.map((stars, idx) => ({
    stars,
    count: counts[idx] ?? 0,
    percentage: percentages[idx] ?? 0,
  }));

  const fabricAttr = product?.attributes?.find((a) =>
    a.label.toLowerCase().includes("fabric"),
  )?.value;
  const weightAttr = product?.attributes?.find((a) =>
    a.label.toLowerCase().includes("weight"),
  )?.value;
  const originAttr = product?.attributes?.find((a) =>
    a.label.toLowerCase().includes("origin"),
  )?.value;

  const quoteTemplates = [
    fabricAttr
      ? `The ${fabricAttr.toLowerCase()} feels substantial right out of the box. Clean drape and zero stiffness after the first wash.`
      : `Remarkable tailoring and finish on the ${item.name}. Holds its silhouette effortlessly all day.`,
    weightAttr
      ? `True-to-size boxy cut with ${weightAttr.toLowerCase()} density that works across seasons. The stitching details are spotless.`
      : `Worth every rupee—clean seams, breathable handfeel, and accurate colour compared to the studio photos.`,
    originAttr
      ? `Love the craft provenance from ${originAttr}. Packaging and finish feel genuinely editorial.`
      : `Minimal, well-proportioned, and easy to layer. Quickly became my most-worn piece.`,
    `Fit is spot on around the shoulders and the texture looks even richer in natural daylight.`,
    `Wore it for an entire travel weekend—barely creased and pairs effortlessly with tailored trousers or denim.`,
    `Collar structure and button finishing feel far above the price point. Already planning to pick up a second colour.`,
    `Breathable weave even in humid weather, yet structured enough to wear to studio meetings.`,
    `Consistent sizing with the inline chest guide. Arrived neatly packed with zero loose threads.`,
  ];

  // Build 100 star ratings matching the exact percentage distribution
  const ratingPool: number[] = [];
  for (const row of breakdown) {
    for (let i = 0; i < row.percentage; i++) {
      ratingPool.push(row.stars);
    }
  }
  while (ratingPool.length < TARGET_REVIEW_COUNT) {
    ratingPool.push(5);
  }

  const seed = item.id
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  const reviews: ProductReviewItem[] = Array.from(
    { length: TARGET_REVIEW_COUNT },
    (_, i) => {
      const first = FIRST_NAMES[(seed + i * 3) % FIRST_NAMES.length];
      const last = LAST_INITIALS[(seed + i * 7) % LAST_INITIALS.length];
      const city = CITIES[(seed + i * 5) % CITIES.length];
      const size = SIZE_LABELS[(seed + i) % SIZE_LABELS.length];
      const quote = quoteTemplates[(seed + i) % quoteTemplates.length];
      const ratingIdx = (i * 13 + seed) % TARGET_REVIEW_COUNT;

      return {
        id: `${item.id}-rev-${i + 1}`,
        reviewerName: `${first} ${last}`,
        initials: `${first[0]}${last[0]}`,
        location: city,
        verified: true,
        rating: ratingPool[ratingIdx] ?? 5,
        purchasedVariant: size,
        quote,
      };
    },
  );

  return {
    averageRating,
    totalRatings,
    breakdown,
    reviews,
  };
}
