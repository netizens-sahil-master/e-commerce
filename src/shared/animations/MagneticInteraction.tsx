"use client";

import { useState, type MouseEvent, type ReactNode } from "react";
import { motion } from "motion/react";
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
 * Subtle desktop-only pointer pull for primary hero/editorial CTAs.
 */
export function MagneticInteraction({
  children,
  strength = 6,
  className,
}: MagneticInteractionProps) {
  const prefersReducedMotion = useReducedMotion();
  const hasFinePointer = useMediaQuery("(pointer: fine)");
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const enabled = !prefersReducedMotion && hasFinePointer;

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!enabled) return;
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;

    const relX = (event.clientX - rect.left) / rect.width - 0.5;
    const relY = (event.clientY - rect.top) / rect.height - 0.5;
    setOffset({
      x: Math.round(relX * strength * 2),
      y: Math.round(relY * strength * 2),
    });
  };

  const reset = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.div
      onMouseMove={handleMouseMove}
      onMouseLeave={reset}
      animate={enabled ? offset : { x: 0, y: 0 }}
      transition={animationConfig.spring.pill}
      className={cn("inline-block", className)}
    >
      {children}
    </motion.div>
  );
}

