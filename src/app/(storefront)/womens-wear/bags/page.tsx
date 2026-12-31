import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Bags & Carry — Women's Wear | OMNI",
  description:
    "Structured daily totes, supple leather crossbody bags, and waxed canvas carryalls — launching soon.",
};

export default function WomensWearBagsPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Women's"
        disciplineName="Bags & Carry"
        description="Structured daily totes, supple leather crossbody bags, and waxed canvas carryalls are currently in studio preparation."
        imageSrc="/media/category/bags.webp"
        imageAlt="Women's Bags & Carry — waxed canvas tote bags"
        backHref={ROUTES.womensWear}
        backLabel="Back to Women's Wear"
        secondaryHref={ROUTES.womensWearClothing}
        secondaryLabel="Explore Women's Clothing"
      />
    </main>
  );
}

