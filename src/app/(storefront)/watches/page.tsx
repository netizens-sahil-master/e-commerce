import type { Metadata } from "next";
import {
  watchShowcaseMeta,
  watchesExtraProducts,
} from "@/data/products/watches-products.data";
import { WatchesTrayPage } from "@/features/watches/ui/WatchesTrayPage";

export const metadata: Metadata = {
  title: "Watches & Timepieces | OMNI",
  description:
    "Explore precision brushed-steel chronographs and minimal leather dress watches on the Collector's Display Tray.",
};

export default function WatchesPage() {
  return (
    <main className="flex-1">
      <WatchesTrayPage
        products={watchesExtraProducts}
        metaList={watchShowcaseMeta}
      />
    </main>
  );
}

