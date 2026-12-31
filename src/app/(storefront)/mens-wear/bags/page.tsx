import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Bags & Carry — Men's Wear | OMNI",
  description:
    "Heavyweight dry-waxed cotton totes, structured daily carryalls, and bridle leather trim — launching soon.",
};

export default function MensWearBagsPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Men's"
        disciplineName="Bags & Carry"
        description="Heavyweight dry-waxed cotton totes, structured daily carryalls, and bridle leather trim are currently in studio preparation."
        imageSrc="/media/category/bags.webp"
        imageAlt="Men's Bags & Carry — waxed canvas tote bags"
        backHref={ROUTES.mensWear}
        backLabel="Back to Men's Wear"
        secondaryHref={ROUTES.mensWearClothing}
        secondaryLabel="Explore Men's Clothing"
      />
    </main>
  );
}

