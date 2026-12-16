"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface TextRevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

/**
 * Masked upward editorial text reveal using overflow-hidden + transform/opacity.
 */
export function TextReveal({
  children,
  delay = 0,
  className,
}: TextRevealProps) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        whileInView={{ opacity: 1, y: "0%" }}
        viewport={animationConfig.viewport}
        transition={{
          duration: animationConfig.duration.slow,
          ease: animationConfig.ease.editorial,
          delay,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}

