import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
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

  it("renders RunwayShowcase looks and expands quick-inspect preview cleanly", () => {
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

    expect(screen.getByText("Studies in form")).toBeInTheDocument();
    expect(screen.getByText("Look 01 — Flax Overshirt")).toBeInTheDocument();
    expect(screen.getByText("Look 04 — Fisherman Rib")).toBeInTheDocument();

    const openBtn = screen.getByRole("button", { name: "Open" });
    fireEvent.click(openBtn);
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /View Full Details/i })).toBeInTheDocument();
  });
});
