import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Footwear — Men's Wear | OMNI",
  description:
    "Low-profile suede trainers, penny loafers, and refined everyday leather silhouettes — launching soon.",
};

export default function MensWearFootwearPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Men's"
        disciplineName="Footwear"
        description="Low-profile suede trainers, penny loafers, and refined everyday leather silhouettes are currently in studio preparation."
        imageSrc="/media/category/footwears.webp"
        imageAlt="Men's Footwear — minimalist suede and leather sneakers"
        backHref={ROUTES.mensWear}
        backLabel="Back to Men's Wear"
        secondaryHref={ROUTES.mensWearClothing}
        secondaryLabel="Explore Men's Clothing"
      />
    </main>
  );
}

