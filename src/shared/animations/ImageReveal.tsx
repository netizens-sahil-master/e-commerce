"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface ImageRevealProps {
  children: ReactNode;
  variant?: "curtain" | "settle";
  immediate?: boolean;
  delay?: number;
  className?: string;
}

/**
 * GPU-composited smooth media reveal using opacity + subtle scale settle (zero blank box curtains).
 */
export function ImageReveal({
  children,
  variant = "settle",
  immediate = false,
  delay = 0,
  className,
}: ImageRevealProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return <div className={cn("relative overflow-hidden", className)}>{children}</div>;
  }

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <motion.div
        initial={{
          opacity: 0.01,
          y: variant === "curtain" ? 14 : 8,
          scale: 1.03,
        }}
        animate={immediate ? { opacity: 1, y: 0, scale: 1 } : undefined}
        whileInView={immediate ? undefined : { opacity: 1, y: 0, scale: 1 }}
        viewport={immediate ? undefined : animationConfig.viewport}
        transition={{
          duration: animationConfig.duration.curtain,
          ease: animationConfig.ease.editorial,
          delay,
        }}
      >
        {children}
      </motion.div>
    </div>
  );
}
