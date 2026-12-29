import type { Metadata } from "next";
import { mensWearRingLooks } from "@/data/mens-wear/mens-wear.data";
import { womensWearRunwayLooks } from "@/data/womens-wear/womens-wear.data";
import { FavouritesShowcase } from "@/features/favourites/ui/FavouritesShowcase";

export const metadata: Metadata = {
  title: "Favourites — Saved Showcases",
  description:
    "Explore our saved interactive Men's Wear lineup and Women's Wear runway showcases.",
};

export default function FavouritesPage() {
  return (
    <main className="flex-1">
      <FavouritesShowcase
        mensLooks={mensWearRingLooks}
        womensLooks={womensWearRunwayLooks}
      />
    </main>
  );
}

