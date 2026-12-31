import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Clothing — Kids' Wear | OMNI",
  description:
    "Soft organic cotton knits, ribbed sweaters, and play-ready everyday essentials — launching soon.",
};

export default function KidsWearClothingPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Kids'"
        disciplineName="Clothing"
        description="Soft organic cotton knits, breathable tees, and relaxed everyday trousers are currently in studio preparation."
        imageSrc="/media/category/kidswear.webp"
        imageAlt="Kids' Clothing — soft organic cotton knitwear"
        backHref={ROUTES.kidsWear}
        backLabel="Back to Kids' Wear"
        secondaryHref={ROUTES.mensWear}
        secondaryLabel="Explore Men's Wear"
      />
    </main>
  );
}

