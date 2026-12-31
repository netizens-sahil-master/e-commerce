import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Footwear — Kids' Wear | OMNI",
  description:
    "Lightweight cushioned trainers and everyday slip-ons for active comfort — launching soon.",
};

export default function KidsWearFootwearPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Kids'"
        disciplineName="Footwear"
        description="Lightweight cushioned trainers and everyday slip-ons built for all-day movement are currently in studio preparation."
        imageSrc="/media/category/footwears.webp"
        imageAlt="Kids' Footwear — minimalist cushioned sneakers"
        backHref={ROUTES.kidsWear}
        backLabel="Back to Kids' Wear"
        secondaryHref={ROUTES.kidsWearClothing}
        secondaryLabel="Explore Kids' Clothing"
      />
    </main>
  );
}

