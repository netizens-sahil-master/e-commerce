import type { Metadata } from "next";
import {
  watchShowcaseMeta,
  watchesExtraProducts,
} from "@/data/products/watches-products.data";
import { WatchesTrayPage } from "@/features/watches/ui/WatchesTrayPage";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Watches — Men's Wear | OMNI",
  description:
    "Explore Men's precision brushed-steel chronographs and minimal leather dress watches on the Collector's Display Tray.",
};

export default function MensWearWatchesPage() {
  return (
    <main className="flex-1">
      <WatchesTrayPage
        products={watchesExtraProducts}
        metaList={watchShowcaseMeta}
        title="Men's Watches"
        subtitle="Hand-finished chronographs, field steel & dress timepieces."
        backLabel="Men's Wear // Watches"
        backHoverLabel="Back to Men's Wear"
        backFallbackHref={ROUTES.mensWear}
      />
    </main>
  );
}

