import type { MouseEvent } from "react";
import { animationConfig } from "@/shared/animations/animation.config";

const SCROLL_INTERRUPT_KEYS = new Set([
  "ArrowUp",
  "ArrowDown",
  "PageUp",
  "PageDown",
  "Home",
  "End",
  " ",
]);

let activeScrollRafId: number | null = null;
let removeInterruptListeners: (() => void) | null = null;

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

/**
 * Immediately cancels any in-flight smooth scroll animation and removes all
 * temporary interrupt / lifecycle listeners. Safe to call when idle.
 */
export function cancelActiveSmoothScroll(): void {
  if (activeScrollRafId !== null) {
    window.cancelAnimationFrame(activeScrollRafId);
    activeScrollRafId = null;
  }
  if (removeInterruptListeners) {
    removeInterruptListeners();
    removeInterruptListeners = null;
  }
}

function attachInterruptListeners(): void {
  const onUserScroll = () => cancelActiveSmoothScroll();
  const onKeyDown = (event: KeyboardEvent) => {
    if (SCROLL_INTERRUPT_KEYS.has(event.key)) {
      cancelActiveSmoothScroll();
    }
  };

  window.addEventListener("wheel", onUserScroll, { passive: true, once: true });
  window.addEventListener("touchstart", onUserScroll, {
    passive: true,
    once: true,
  });
  window.addEventListener("pointerdown", onUserScroll, {
    passive: true,
    once: true,
  });
  window.addEventListener("keydown", onKeyDown, { passive: true });
  window.addEventListener("pagehide", onUserScroll, { once: true });
  window.addEventListener("popstate", onUserScroll, { once: true });

  removeInterruptListeners = () => {
    window.removeEventListener("wheel", onUserScroll);
    window.removeEventListener("touchstart", onUserScroll);
    window.removeEventListener("pointerdown", onUserScroll);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("pagehide", onUserScroll);
    window.removeEventListener("popstate", onUserScroll);
  };
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

function scrollInstantToY(y: number): void {
  window.scrollTo({ top: y, left: 0, behavior: "instant" });
}

/**
 * Smoothly scrolls to a target vertical position with a natural cubic
 * ease-in-out curve. Immediately cancels if interrupted by user input, route
 * change, or pagehide, and respects `prefers-reduced-motion: reduce`.
 */
export function smoothScrollToY(
  targetY: number,
  durationMs: number = animationConfig.scroll.smoothDurationMs,
): void {
  if (typeof window === "undefined") return;

  cancelActiveSmoothScroll();

  const maxScroll = Math.max(
    0,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const clampedTarget = Math.max(0, Math.min(targetY, maxScroll));

  if (prefersReducedMotion() || !Number.isFinite(durationMs) || durationMs <= 0) {
    scrollInstantToY(clampedTarget);
    return;
  }

  const startY = window.scrollY;
  const distance = clampedTarget - startY;
  if (Math.abs(distance) < 2) return;

  const startTime = performance.now();
  attachInterruptListeners();

  const step = (now: number) => {
    const elapsed = Math.max(0, now - startTime);
    const progress = Math.min(elapsed / durationMs, 1);
    const eased = easeInOutCubic(progress);

    scrollInstantToY(startY + distance * eased);

    if (progress < 1) {
      activeScrollRafId = window.requestAnimationFrame(step);
    } else {
      cancelActiveSmoothScroll();
    }
  };

  activeScrollRafId = window.requestAnimationFrame(step);
}

/**
 * Handles same-page anchor / hash links (e.g. `/#lookbook`, `/#featured`, or
 * clicking `/` while already on `/`) with natural smooth scrolling without
 * affecting cross-page Next.js route transitions.
 */
export function handleSamePageScroll(
  event: MouseEvent<HTMLAnchorElement>,
  href: string,
  currentPathname: string | null,
): boolean {
  if (
    event.defaultPrevented ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0 ||
    !currentPathname
  ) {
    return false;
  }

  const hashIndex = href.indexOf("#");

  // Same-page root click (e.g. clicking OMNI logo while on `/`) scrolls smoothly to top
  if (hashIndex === -1) {
    if (href === currentPathname && window.scrollY > 2) {
      event.preventDefault();
      smoothScrollToY(0);
      return true;
    }
    return false;
  }

  const pathPart = href.slice(0, hashIndex) || currentPathname;
  const hashId = href.slice(hashIndex + 1);

  if (pathPart !== currentPathname || !hashId) return false;

  const target = document.getElementById(hashId);
  if (!target) return false;

  event.preventDefault();

  const scrollMarginTop = Number.parseFloat(
    window.getComputedStyle(target).scrollMarginTop || "0",
  );
  const targetY =
    target.getBoundingClientRect().top + window.scrollY - scrollMarginTop;

  smoothScrollToY(targetY);

  const nextUrl = `${currentPathname}${window.location.search}#${hashId}`;
  const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
  if (currentUrl !== nextUrl) {
    window.history.replaceState(null, "", nextUrl);
  }

  return true;
}

