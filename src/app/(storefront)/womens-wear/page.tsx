import type { Metadata } from "next";
import { getDepartmentHubConfig } from "@/data/departments/department-hub.data";
import { DepartmentHubView } from "@/features/department-hub/ui/DepartmentHubView";

export const metadata: Metadata = {
  title: "Women's Wear",
  description:
    "Explore Women's Wear disciplines — step inside Clothing to browse garment sub-categories, or open Watches, Footwear, and Bags directly.",
};

export default function WomensWearPage() {
  const hub = getDepartmentHubConfig("womens-wear");

  return (
    <main className="flex-1">
      <DepartmentHubView hub={hub} />
    </main>
  );
}
