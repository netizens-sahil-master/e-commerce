"use client";

import { AnimatePresence, motion } from "motion/react";
import type {
  MensWearCallout,
  MensWearCategoryLook,
} from "@/data/mens-wear/mens-wear.data";
import { animationConfig } from "@/shared/animations";
import { cn } from "@/shared/lib/utils";
import { getEntranceTransition } from "../model/orbit";

export interface ActiveLookCalloutsProps {
  look: MensWearCategoryLook;
  isDragging: boolean;
  prefersReducedMotion: boolean;
}

const SLOT_LAYOUT: ReadonlyArray<{
  side: MensWearCallout["side"];
  topPercent: number;
  offsetClass: string;
}> = [
  {
    side: "left",
    topPercent: 25,
    offsetClass: "right-[calc(50%+104px)] lg:right-[calc(50%+142px)]",
  },
  {
    side: "right",
    topPercent: 44,
    offsetClass: "left-[calc(50%+98px)] lg:left-[calc(50%+134px)]",
  },
  {
    side: "right",
    topPercent: 69,
    offsetClass: "left-[calc(50%+92px)] lg:left-[calc(50%+126px)]",
  },
];

/**
 * Editorial garment callout pills with bent hairline leader lines pointing
 * to the active center model. Hidden while dragging and on narrow mobile screens
 * so the stage always stays uncluttered and overflow-free.
 */
export function ActiveLookCallouts({
  look,
  isDragging,
  prefersReducedMotion,
}: ActiveLookCalloutsProps) {
  const highlights = look.highlights;
  const { entrance } = animationConfig.mensWearRing;
  if (!highlights || highlights.length === 0) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-[110] hidden md:block"
    >
      <AnimatePresence mode="wait">
        {!isDragging && (
          <motion.div
            key={look.id}
            initial={prefersReducedMotion ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={getEntranceTransition(
              prefersReducedMotion,
              animationConfig.duration.fast,
            )}
            className="relative h-full w-full"
          >
            {highlights.slice(0, SLOT_LAYOUT.length).map((callout, idx) => {
              const slot = SLOT_LAYOUT[idx];
              const isLeft = slot.side === "left";

              return (
                <motion.div
                  key={callout.label}
                  initial={
                    prefersReducedMotion
                      ? false
                      : { opacity: 0, x: isLeft ? -10 : 10, y: 4 }
                  }
                  animate={{ opacity: 1, x: 0, y: 0 }}
                  transition={getEntranceTransition(
                    prefersReducedMotion,
                    animationConfig.duration.base,
                    entrance.calloutDelay + idx * entrance.calloutStagger,
                  )}
                  style={{ top: `${slot.topPercent}%` }}
                  className={cn(
                    "absolute -translate-y-1/2",
                    slot.offsetClass,
                  )}
                >
                  <div className="relative flex items-center">
                    {/* Bent Hairline Leader Line */}
                    <svg
                      width="68"
                      height="32"
                      viewBox="0 0 68 32"
                      fill="none"
                      className={cn(
                        "pointer-events-none absolute top-1/2 hidden -translate-y-1/2 text-fg/40 lg:block",
                        isLeft
                          ? "left-full -ml-px"
                          : "right-full -mr-px -scale-x-100",
                      )}
                    >
                      {idx === 0 ? (
                        <>
                          <path
                            d="M0 10 H38 L64 28"
                            stroke="currentColor"
                            strokeWidth="1"
                          />
                          <circle cx="64" cy="28" r="2.2" fill="currentColor" />
                        </>
                      ) : (
                        <>
                          <path
                            d="M0 22 H34 L64 6"
                            stroke="currentColor"
                            strokeWidth="1"
                          />
                          <circle cx="64" cy="6" r="2.2" fill="currentColor" />
                        </>
                      )}
                    </svg>

                    {/* Crisp Editorial Spec Pill */}
                    <div className="flex items-start gap-2 rounded-xl border border-fg/10 bg-surface-elevated/92 px-3.5 py-2 shadow-[0_10px_28px_rgba(22,21,19,0.08)] backdrop-blur-sm">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-fg/45" />
                      <div className="min-w-0 leading-tight">
                        <p className="whitespace-nowrap font-sans text-[10.5px] font-semibold tracking-[0.06em] text-fg uppercase lg:text-[11px]">
                          {callout.label}
                        </p>
                        {callout.sublabel && (
                          <p className="mt-0.5 whitespace-nowrap font-sans text-[10px] font-normal text-fg-muted lg:text-[10.5px]">
                            {callout.sublabel}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

