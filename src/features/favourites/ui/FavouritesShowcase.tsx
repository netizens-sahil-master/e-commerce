"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import type { MensWearCategoryLook } from "@/data/mens-wear/mens-wear.data";
import type { WomensWearCategoryLook } from "@/data/womens-wear/womens-wear.data";
import { MensWearRingExperience } from "@/features/mens-wear-ring/ui/MensWearRingExperience";
import { WomensWearRunwayExperience } from "@/features/womens-wear-runway/ui/WomensWearRunwayExperience";
import { animationConfig } from "@/shared/animations/animation.config";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";

type FavouriteTab = "both" | "mens" | "womens";

export interface FavouritesShowcaseProps {
  mensLooks: MensWearCategoryLook[];
  womensLooks: WomensWearCategoryLook[];
}

const TABS = [
  { id: "both", label: "All Saved" },
  { id: "mens", label: "Men's Lineup" },
  { id: "womens", label: "Women's Runway" },
] as const;

/**
 * Preserves the interactive Men's Wear lineup and Women's Wear runway showcases
 * on a dedicated /favourites page so their animations stay intact for product views.
 */
export function FavouritesShowcase({
  mensLooks,
  womensLooks,
}: FavouritesShowcaseProps) {
  const prefersReducedMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState<FavouriteTab>("both");

  const transition = {
    duration: prefersReducedMotion ? 0 : animationConfig.duration.fast,
    ease: animationConfig.ease.editorial,
  };

  return (
    <div className="w-full bg-bg pt-20 sm:pt-24">
      {/* Compact Archive Switcher */}
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-5 pb-4 sm:flex-row sm:items-end sm:justify-between sm:px-8 lg:px-12 xl:px-16">
        <div>
          <p className="font-mono text-[10.5px] font-medium uppercase tracking-[0.2em] text-fg-muted">
            Favourites · Saved Experiences
          </p>
          <h1 className="mt-1.5 font-sans text-3xl font-semibold tracking-[-0.03em] text-fg sm:text-4xl">
            SAVED SHOWCASES.
          </h1>
        </div>

        <div
          role="tablist"
          aria-label="Filter saved showcase experiences"
          className="inline-flex w-fit items-center gap-1 rounded-full border border-border bg-surface/80 p-1"
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  "relative rounded-full px-3.5 py-1.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-fg",
                  isActive ? "text-fg-inverse" : "text-fg-muted hover:text-fg",
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="favourites-active-tab"
                    transition={
                      prefersReducedMotion
                        ? { duration: 0 }
                        : animationConfig.spring.pill
                    }
                    className="absolute inset-0 rounded-full bg-fg"
                  />
                ) : null}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Smoothly Transitioning Preserved Experiences */}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={activeTab}
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={transition}
          className="flex flex-col"
        >
          {activeTab === "both" || activeTab === "mens" ? (
            <section aria-label="Men's Wear Lineup Showcase">
              <MensWearRingExperience
                looks={mensLooks}
                enableGlobalKeyboard={activeTab === "mens"}
              />
            </section>
          ) : null}

          {activeTab === "both" ? (
            <div
              aria-hidden="true"
              className="mx-auto my-4 h-px w-[calc(100%-2.5rem)] max-w-[1360px] bg-border/80 sm:w-[calc(100%-4rem)]"
            />
          ) : null}

          {activeTab === "both" || activeTab === "womens" ? (
            <section aria-label="Women's Wear Runway Showcase">
              <WomensWearRunwayExperience
                looks={womensLooks}
                enableGlobalKeyboard={activeTab === "womens"}
              />
            </section>
          ) : null}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

