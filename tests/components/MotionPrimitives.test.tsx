import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));
import { looksData } from "@/data/looks/looks.data";
import { getAllProducts } from "@/data/products/product.repository";
import { RunwayShowcase } from "@/features/home/ui/sections/RunwayShowcase";
import {
  HairlineRule,
  ImageReveal,
  MagneticInteraction,
  PageTransition,
  Reveal,
  ScrollSection,
  Stagger,
  StaggerItem,
  TextReveal,
} from "@/shared/animations";

describe("Editorial motion primitives & RunwayShowcase", () => {
  it("renders Reveal, Stagger, TextReveal, ImageReveal, HairlineRule, ScrollSection, MagneticInteraction, and PageTransition", () => {
    render(
      <PageTransition>
        <Reveal>
          <span>Revealed copy</span>
        </Reveal>
        <TextReveal immediate>
          <h2>Editorial Heading</h2>
        </TextReveal>
        <HairlineRule immediate />
        <ImageReveal immediate>
          <span>Masked media</span>
        </ImageReveal>
        <ScrollSection>
          <span>Scroll section child</span>
        </ScrollSection>
        <Stagger>
          <StaggerItem>
            <span>Card 1</span>
          </StaggerItem>
        </Stagger>
        <MagneticInteraction>
          <button type="button">Explore</button>
        </MagneticInteraction>
      </PageTransition>,
    );

    expect(screen.getByText("Revealed copy")).toBeInTheDocument();
    expect(screen.getByText("Editorial Heading")).toBeInTheDocument();
    expect(screen.getByText("Masked media")).toBeInTheDocument();
    expect(screen.getByText("Scroll section child")).toBeInTheDocument();
    expect(screen.getByText("Card 1")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Explore" })).toBeInTheDocument();
  });

  it("renders RunwayShowcase category carousel and cycles active category controls", () => {
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Element.prototype.scrollIntoView = vi.fn();

    try {
      render(
        <RunwayShowcase
          config={{
            type: "runway-showcase",
            id: "lookbook",
            eyebrow: "Lookbook",
            title: "Studies in form",
            subtitle: "Curated seasonal looks",
          }}
          looks={looksData}
          products={getAllProducts()}
        />,
      );

      expect(screen.getByText("Lookbook")).toBeInTheDocument();
      expect(screen.getByText("Curated seasonal looks")).toBeInTheDocument();
      expect(
        screen.getByRole("region", { name: "Expandable categories carousel" }),
      ).toBeInTheDocument();

      const nextBtn = screen.getByRole("button", { name: "Next category" });
      fireEvent.click(nextBtn);
      expect(
        screen.getByRole("button", { name: "Previous category" }),
      ).toBeInTheDocument();
    } finally {
      Element.prototype.scrollIntoView = originalScrollIntoView;
    }
  });
});
