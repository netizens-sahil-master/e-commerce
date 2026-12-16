"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface PageTransitionProps {
  children: ReactNode;
  className?: string;
}

/**
 * Lightweight opacity + subtle translateY entrance for page containers.
 */
export function PageTransition({ children, className }: PageTransitionProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: animationConfig.duration.base,
        ease: animationConfig.ease.editorial,
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

