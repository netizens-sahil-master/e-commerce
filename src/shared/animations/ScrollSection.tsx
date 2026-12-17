"use client";

import { useRef, type ReactNode } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";

export interface ScrollSectionProps {
  children: ReactNode;
  className?: string;
  stickyHeightClassName?: string;
  showProgressBar?: boolean;
}

/**
 * Sticky desktop scroll track with GPU scaleX progress bar and clean mobile fallback.
 */
export function ScrollSection({
  children,
  className,
  stickyHeightClassName = "lg:min-h-[140vh]",
  showProgressBar = true,
}: ScrollSectionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const scaleX = useTransform(scrollYProgress, [0, 1], [0, 1]);
  const useSticky = isDesktop && !prefersReducedMotion;

  return (
    <div
      ref={containerRef}
      className={cn("relative overflow-x-clip", useSticky && stickyHeightClassName, className)}
    >
      <div className={cn(useSticky && "lg:sticky lg:top-20")}>
        {children}
        {useSticky && showProgressBar && (
          <div className="mx-auto mt-6 hidden h-px max-w-xs overflow-hidden bg-border lg:block">
            <motion.div
              style={{ scaleX, transformOrigin: "left" }}
              className="h-full w-full bg-accent"
            />
          </div>
        )}
      </div>
    </div>
  );
}

