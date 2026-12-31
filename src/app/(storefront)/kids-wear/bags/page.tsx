import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Bags & Carry — Kids' Wear | OMNI",
  description:
    "Durable canvas backpacks and lightweight everyday carry essentials — launching soon.",
};

export default function KidsWearBagsPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Kids'"
        disciplineName="Bags & Carry"
        description="Durable canvas backpacks and lightweight everyday carry essentials are currently in studio preparation."
        imageSrc="/media/category/bags.webp"
        imageAlt="Kids' Bags & Carry — durable waxed canvas bags"
        backHref={ROUTES.kidsWear}
        backLabel="Back to Kids' Wear"
        secondaryHref={ROUTES.kidsWearClothing}
        secondaryLabel="Explore Kids' Clothing"
      />
    </main>
  );
}

