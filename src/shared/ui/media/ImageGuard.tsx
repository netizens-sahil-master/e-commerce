"use client";

import { useEffect } from "react";

const PROTECTED_MEDIA_SELECTOR = "img, picture, [data-media-guard]";

function isProtectedMediaTarget(target: EventTarget | null): boolean {
  return (
    target instanceof Element && target.closest(PROTECTED_MEDIA_SELECTOR) !== null
  );
}

/**
 * Global delegated guard that blocks context-menu saving/opening and dragging
 * of storefront images without adding per-image listeners or affecting UI controls.
 */
export function ImageGuard() {
  useEffect(() => {
    const preventMediaAction = (event: MouseEvent | DragEvent) => {
      if (isProtectedMediaTarget(event.target)) {
        event.preventDefault();
      }
    };

    document.addEventListener("contextmenu", preventMediaAction, true);
    document.addEventListener("dragstart", preventMediaAction, true);

    return () => {
      document.removeEventListener("contextmenu", preventMediaAction, true);
      document.removeEventListener("dragstart", preventMediaAction, true);
    };
  }, []);

  return null;
}

