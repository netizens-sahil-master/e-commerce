import type { Metadata } from "next";
import { womensWearRunwayLooks } from "@/data/womens-wear/womens-wear.data";
import { WomensWearRunwayExperience } from "@/features/womens-wear-runway/ui/WomensWearRunwayExperience";

export const metadata: Metadata = {
  title: "Women's Wear",
  description:
    "Explore Women's Wear along our editorial runway — Festive Co-ord Sets, Maxi Dresses, Kurta & Ethnic Sets, Sarees, Blazers & Suiting, Coats & Knitwear, and Indo-Western Capes.",
};

export default function WomensWearPage() {
  return (
    <main className="flex-1">
      <WomensWearRunwayExperience looks={womensWearRunwayLooks} />
    </main>
  );
}

