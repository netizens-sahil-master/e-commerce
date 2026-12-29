import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { mainDepartments } from "@/data/departments/departments.data";
import { DepartmentDepthCarousel } from "@/features/home/ui/sections/DepartmentDepthCarousel";

describe("DepartmentDepthCarousel", () => {
  const config = {
    type: "department-carousel" as const,
    id: "lookbook",
    eyebrow: "DEPARTMENTS · CURATED COLLECTIONS",
    title: "Shop by Department",
    subtitle: "Drag or navigate through our core seasonal collections.",
  };

  it("centers Women's Wear by default and renders navigation links", () => {
    render(
      <DepartmentDepthCarousel config={config} departments={mainDepartments} />,
    );

    expect(screen.getByText("Shop by Department")).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Women's Wear" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Explore Department/i }),
    ).toHaveAttribute("href", "/womens-wear");
  });

  it("cycles departments via arrows, side cards, and keyboard keys", () => {
    render(
      <DepartmentDepthCarousel config={config} departments={mainDepartments} />,
    );

    // Next arrow: Women's Wear -> Kids' Wear
    fireEvent.click(screen.getByRole("button", { name: "Next department" }));
    expect(
      screen.getByRole("heading", { name: "Kids' Wear" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Preview Department/i }),
    ).toHaveAttribute("href", "/kids-wear");

    // Previous arrow twice: Kids' Wear -> Women's Wear -> Men's Wear
    fireEvent.click(screen.getByRole("button", { name: "Previous department" }));
    fireEvent.click(screen.getByRole("button", { name: "Previous department" }));
    expect(
      screen.getByRole("heading", { name: "Men's Wear" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("link", { name: /Explore Department/i }),
    ).toHaveAttribute("href", "/mens-wear");

    // Keyboard ArrowRight: Men's Wear -> Women's Wear
    const section = screen.getByRole("region", {
      name: "Shop by Department",
    });
    fireEvent.keyDown(section, { key: "ArrowRight" });
    expect(
      screen.getByRole("heading", { name: "Women's Wear" }),
    ).toBeInTheDocument();

    // Side card click: Women's Wear -> Kids' Wear (skip exiting inert cards from AnimatePresence)
    const liveSideCard = screen
      .getAllByRole("button", { name: "View Kids' Wear", hidden: true })
      .find((button) => !button.closest("[inert]"));
    expect(liveSideCard).toBeDefined();
    fireEvent.click(liveSideCard!);
    expect(
      screen.getByRole("heading", { name: "Kids' Wear" }),
    ).toBeInTheDocument();
  });
});

