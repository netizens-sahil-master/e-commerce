"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface TextRevealProps {
  children: ReactNode;
  delay?: number;
  immediate?: boolean;
  className?: string;
}

/**
 * Masked upward editorial text reveal using overflow-hidden + transform/opacity.
 */
export function TextReveal({
  children,
  delay = 0,
  immediate = false,
  className,
}: TextRevealProps) {
  return (
    <div className={cn("overflow-hidden", className)}>
      <motion.div
        initial={{ opacity: 0, y: "100%" }}
        animate={immediate ? { opacity: 1, y: "0%" } : undefined}
        whileInView={immediate ? undefined : { opacity: 1, y: "0%" }}
        viewport={immediate ? undefined : animationConfig.viewport}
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
