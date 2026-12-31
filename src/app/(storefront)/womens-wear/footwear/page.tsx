import type { Metadata } from "next";
import { DepartmentDisciplinePlaceholder } from "@/features/department-hub/ui/DepartmentDisciplinePlaceholder";
import { ROUTES } from "@/shared/config/routes";

export const metadata: Metadata = {
  title: "Footwear — Women's Wear | OMNI",
  description:
    "Low-profile suede trainers, soft leather flats, and everyday neutral silhouettes — launching soon.",
};

export default function WomensWearFootwearPage() {
  return (
    <main className="flex-1">
      <DepartmentDisciplinePlaceholder
        departmentName="Women's"
        disciplineName="Footwear"
        description="Low-profile suede trainers, soft leather flats, and everyday neutral silhouettes are currently in studio preparation."
        imageSrc="/media/category/footwears.webp"
        imageAlt="Women's Footwear — minimalist suede and leather sneakers"
        backHref={ROUTES.womensWear}
        backLabel="Back to Women's Wear"
        secondaryHref={ROUTES.womensWearClothing}
        secondaryLabel="Explore Women's Clothing"
      />
    </main>
  );
}

