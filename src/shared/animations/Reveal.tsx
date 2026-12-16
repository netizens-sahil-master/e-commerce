"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}

/**
 * Viewport-triggered opacity + translateY reveal using GPU-composited properties only.
 */
export function Reveal({
  children,
  delay = 0,
  y = 18,
  className,
}: RevealProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={animationConfig.viewport}
      transition={{
        duration: animationConfig.duration.slow,
        ease: animationConfig.ease.editorial,
        delay,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

