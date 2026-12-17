"use client";

import { type MouseEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { animationConfig } from "./animation.config";
import { cn } from "@/shared/lib/utils";

export interface MagneticInteractionProps {
  children: ReactNode;
  strength?: number;
  className?: string;
}

/**
 * Subtle desktop-only pointer pull for primary hero/editorial CTAs using motion values.
 */
export function MagneticInteraction({
  children,
  strength = 6,
  className,
}: MagneticInteractionProps) {
  const prefersReducedMotion = useReducedMotion();
  const hasFinePointer = useMediaQuery("(pointer: fine)");
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, animationConfig.spring.pill);
  const y = useSpring(rawY, animationConfig.spring.pill);

  const enabled = !prefersReducedMotion && hasFinePointer;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    rawX.set(Math.round(relX * strength * 2));
    rawY.set(Math.round(relY * strength * 2));
  };

  const reset = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      style={enabled ? { x, y } : undefined}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}
