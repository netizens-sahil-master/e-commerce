import { ArrowLeft } from "lucide-react";
import { cn } from "@/shared/lib/utils";
import { AppLink } from "./AppLink";

export interface BackButtonProps {
  /** Existing eyebrow/section label rendered inline as the interactive return trigger. */
  label: string;
  /** Text revealed smoothly on hover/focus via vertical editorial text-roll. */
  hoverLabel?: string;
  /** Deterministic parent route to navigate to (never relies on brittle `router.back()`). */
  fallbackHref?: string;
  className?: string;
}

/**
 * Zero-footprint inline editorial return trigger designed to replace static
 * eyebrow labels without allocating a separate back-button row or pill box.
 * Uses a deterministic `<AppLink>` so navigating from `/cart`, `/checkout`, or
 * an external deep link never loops back unexpectedly or exits the storefront.
 */
export function BackButton({
  label,
  hoverLabel = "Return",
  fallbackHref = "/",
  className,
}: BackButtonProps) {
  return (
    <AppLink
      href={fallbackHref}
      aria-label={`${hoverLabel} (${label})`}
      className={cn(
        "group relative inline-flex cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-mono text-[11px] font-medium tracking-[0.2em] text-fg-muted uppercase transition-colors duration-300 hover:text-fg focus-visible:text-fg focus-visible:outline-none",
        className,
      )}
    >
      <span className="relative inline-flex h-[1em] items-center overflow-hidden">
        <ArrowLeft
          aria-hidden="true"
          className="h-3 w-3 shrink-0 -translate-x-0.5 text-fg-muted transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0 group-hover:text-fg group-focus-visible:translate-x-0 group-focus-visible:text-fg"
        />
      </span>

      <span className="relative inline-grid overflow-hidden leading-none">
        <span className="col-start-1 row-start-1 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-full group-focus-visible:-translate-y-full">
          {label}
        </span>
        <span
          aria-hidden="true"
          className="col-start-1 row-start-1 translate-y-full text-fg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-y-0 group-focus-visible:translate-y-0"
        >
          {hoverLabel}
        </span>
      </span>

      {/* Hairline underline draws cleanly on hover/focus */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 left-0 h-px w-full origin-left scale-x-0 bg-fg transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-x-100 group-focus-visible:scale-x-100"
      />
    </AppLink>
  );
}
