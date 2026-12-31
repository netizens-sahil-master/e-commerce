import type { Metadata } from "next";
import { getDepartmentHubConfig } from "@/data/departments/department-hub.data";
import { DepartmentHubView } from "@/features/department-hub/ui/DepartmentHubView";

export const metadata: Metadata = {
  title: "Kids' Wear",
  description:
    "Soft organic cotton knits and play-ready everyday essentials — explore Kids' Wear Clothing, Footwear, and Bags.",
};

export default function KidsWearPage() {
  const hub = getDepartmentHubConfig("kids-wear");

  return (
    <main className="flex-1">
      <DepartmentHubView hub={hub} />
    </main>
  );
}
