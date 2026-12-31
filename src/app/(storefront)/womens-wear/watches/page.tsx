import type { Metadata } from "next";
import {
  watchShowcaseMeta,
  watchesExtraProducts,
} from "@/data/products/watches-products.data";
import { WatchesTrayPage } from "@/features/watches/ui/WatchesTrayPage";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Watches — Women's Wear | OMNI",
  description:
    "Explore Women's minimal dials, brushed-steel cases, and supple leather strap watches on the Collector's Display Tray.",
};

export default function WomensWearWatchesPage() {
  return (
    <main className="flex-1">
      <WatchesTrayPage
        products={watchesExtraProducts}
        metaList={watchShowcaseMeta}
        title="Women's Watches"
        subtitle="Minimal dials, brushed steel & supple leather dress timepieces."
        backLabel="Women's Wear // Watches"
        backHoverLabel="Back to Women's Wear"
        backFallbackHref={ROUTES.womensWear}
      />
    </main>
  );
}

