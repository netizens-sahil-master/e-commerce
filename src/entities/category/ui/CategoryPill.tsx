"use client";

import { motion } from "motion/react";
import { animationConfig } from "@/shared/animations/animation.config";
import { cn } from "@/shared/lib/utils";

export interface CategoryPillProps {
  label: string;
  active: boolean;
  onClick: () => void;
  layoutId?: string;
}

/**
 * Interactive category filter pill with shared Motion layoutId active indicator.
 */
export function CategoryPill({
  label,
  active,
  onClick,
  layoutId = "category-pill-indicator",
}: CategoryPillProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "relative inline-flex items-center rounded-pill px-4 py-2 text-xs font-medium uppercase tracking-wider transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
        active ? "text-accent-fg" : "text-fg-muted hover:text-fg",
      )}
    >
      {active && (
        <motion.span
          layoutId={layoutId}
          transition={animationConfig.spring.pill}
          className="absolute inset-0 rounded-pill bg-accent"
          aria-hidden="true"
        />
      )}
      <span className="relative z-10">{label}</span>
    </button>
  );
}

