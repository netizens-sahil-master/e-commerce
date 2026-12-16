import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "@/shared/lib/utils";

export type MediaAspectRatio = "4/5" | "1/1" | "16/9" | "3/4" | "auto";

const aspectClasses: Record<MediaAspectRatio, string> = {
  "4/5": "aspect-[4/5]",
  "1/1": "aspect-square",
  "16/9": "aspect-video",
  "3/4": "aspect-[3/4]",
  auto: "",
};

export interface MediaFrameProps extends HTMLAttributes<HTMLDivElement> {
  ratio?: MediaAspectRatio;
  children: ReactNode;
}

/**
 * Enforces an explicit aspect ratio container for media so CLS stays 0.
 */
export function MediaFrame({
  ratio = "4/5",
  className,
  children,
  ...props
}: MediaFrameProps) {
  return (
    <div
      className={cn(
        "relative w-full overflow-hidden bg-surface",
        aspectClasses[ratio],
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}

