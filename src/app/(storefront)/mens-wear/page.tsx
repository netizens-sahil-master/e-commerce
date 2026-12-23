import type { Metadata } from "next";
import { mensWearRingLooks } from "@/data/mens-wear/mens-wear.data";
import { MensWearRingExperience } from "@/features/mens-wear-ring/ui/MensWearRingExperience";

export const metadata: Metadata = {
  title: "Men's Wear",
  description:
    "Browse every silhouette across our Men's Wear collection — Shirts, Trousers & Pants, Overshirts & Jackets, Kurta & Ethnic, Sherwani, Suits & Blazers, T-Shirts & Knits, and Hoodies & Sweatshirts.",
};

export default function MensWearPage() {
  return (
    <main className="flex-1">
      <MensWearRingExperience looks={mensWearRingLooks} />
    </main>
  );
}

