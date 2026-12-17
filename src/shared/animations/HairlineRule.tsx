"use client";

import { motion } from "motion/react";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface HairlineRuleProps {
  delay?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Architectural 1px horizontal hairline animating cleanly via GPU scaleX.
 */
export function HairlineRule({
  delay = 0,
  immediate = false,
  className,
}: HairlineRuleProps) {
  return (
    <motion.div
      aria-hidden="true"
      initial={{ scaleX: 0, opacity: 0.4 }}
      animate={immediate ? { scaleX: 1, opacity: 1 } : undefined}
      whileInView={immediate ? undefined : { scaleX: 1, opacity: 1 }}
      viewport={immediate ? undefined : animationConfig.viewport}
      transition={{
        duration: animationConfig.duration.slow,
        ease: animationConfig.ease.editorial,
        delay,
      }}
      style={{ transformOrigin: "left" }}
      className={cn("h-px w-full bg-border", className)}
    />
  );
}

