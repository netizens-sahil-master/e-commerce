"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";

export interface ParallaxProps {
  children: ReactNode;
  offset?: number;
  className?: string;
}

/**
 * Subtle scroll-linked vertical transform on desktop; static on mobile & reduced-motion.
 */
export function Parallax({
  children,
  offset = 24,
  className,
}: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [-offset, offset]);
  const enableParallax = !prefersReducedMotion && isDesktop;

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div style={enableParallax ? { y } : undefined}>
        {children}
      </motion.div>
    </div>
  );
}

