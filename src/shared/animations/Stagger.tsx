"use client";

import type { ReactNode } from "react";
import { motion } from "motion/react";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface StaggerProps {
  children: ReactNode;
  stagger?: number;
  className?: string;
}

/**
 * Orchestrates staggered entrance of child StaggerItem elements on scroll.
 */
export function Stagger({
  children,
  stagger = animationConfig.stagger.base,
  className,
}: StaggerProps) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={animationConfig.viewport}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

export interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

/**
 * Child item animated by a parent Stagger container.
 */
export function StaggerItem({ children, className }: StaggerItemProps) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 16 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: animationConfig.duration.base,
            ease: animationConfig.ease.editorial,
          },
        },
      }}
      className={cn(className)}
    >
      {children}
    </motion.div>
  );
}

