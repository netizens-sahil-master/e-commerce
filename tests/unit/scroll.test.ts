import type { MouseEvent } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cancelActiveSmoothScroll,
  handleSamePageScroll,
  smoothScrollToY,
} from "@/shared/lib/scroll";

function createAnchorClickEvent(
  overrides: Partial<MouseEvent<HTMLAnchorElement>> = {},
): MouseEvent<HTMLAnchorElement> {
  return {
    defaultPrevented: false,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    button: 0,
    preventDefault: vi.fn(),
    ...overrides,
  } as unknown as MouseEvent<HTMLAnchorElement>;
}

describe("scroll utility", () => {
  const originalScrollTo = window.scrollTo;
  const originalMatchMedia = window.matchMedia;
  const originalScrollHeight = Object.getOwnPropertyDescriptor(
    document.documentElement,
    "scrollHeight",
  );
  const originalInnerHeight = Object.getOwnPropertyDescriptor(
    window,
    "innerHeight",
  );

  beforeEach(() => {
    window.scrollTo = vi.fn();
    Object.defineProperty(window, "scrollY", {
      value: 0,
      writable: true,
      configurable: true,
    });
    Object.defineProperty(document.documentElement, "scrollHeight", {
      value: 3000,
      configurable: true,
    });
    Object.defineProperty(window, "innerHeight", {
      value: 800,
      configurable: true,
    });
    window.matchMedia = vi.fn().mockReturnValue({
      matches: false,
      media: "(prefers-reduced-motion: reduce)",
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    });
    window.history.replaceState(null, "", "/");
  });

  afterEach(() => {
    cancelActiveSmoothScroll();
    window.scrollTo = originalScrollTo;
    window.matchMedia = originalMatchMedia;
    if (originalScrollHeight) {
      Object.defineProperty(
        document.documentElement,
        "scrollHeight",
        originalScrollHeight,
      );
    }
    if (originalInnerHeight) {
      Object.defineProperty(window, "innerHeight", originalInnerHeight);
    }
    document.body.innerHTML = "";
    vi.restoreAllMocks();
  });

  it("jumps immediately when prefers-reduced-motion is enabled", () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: true });
    smoothScrollToY(500);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 500,
      left: 0,
      behavior: "instant",
    });
  });

  it("jumps immediately when durationMs is zero or negative", () => {
    smoothScrollToY(400, 0);
    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 400,
      left: 0,
      behavior: "instant",
    });
  });

  it("cancels active smooth scroll on cancelActiveSmoothScroll, pagehide, and scroll keys", () => {
    const cancelSpy = vi.spyOn(window, "cancelAnimationFrame");
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockReturnValue(42);

    smoothScrollToY(900);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    cancelActiveSmoothScroll();
    expect(cancelSpy).toHaveBeenCalledWith(42);

    rafSpy.mockReturnValue(99);
    smoothScrollToY(900);
    window.dispatchEvent(new Event("pagehide"));
    expect(cancelSpy).toHaveBeenCalledWith(99);

    rafSpy.mockReturnValue(123);
    smoothScrollToY(900);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    expect(cancelSpy).toHaveBeenCalledWith(123);
  });

  it("preserves query parameters when updating the hash for same-page links", () => {
    window.history.replaceState(null, "", "/?ref=editorial");
    const section = document.createElement("section");
    section.id = "lookbook";
    section.getBoundingClientRect = () =>
      ({
        top: 640,
        bottom: 1200,
        left: 0,
        right: 1200,
        width: 1200,
        height: 560,
        x: 0,
        y: 640,
        toJSON: () => {},
      }) as DOMRect;
    document.body.appendChild(section);

    const event = createAnchorClickEvent();
    const handled = handleSamePageScroll(event, "/#lookbook", "/");

    expect(handled).toBe(true);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe(
      "/?ref=editorial#lookbook",
    );
  });

  it("ignores modifier clicks and cross-page links", () => {
    const ctrlEvent = createAnchorClickEvent({ ctrlKey: true });
    expect(handleSamePageScroll(ctrlEvent, "/#lookbook", "/")).toBe(false);
    expect(ctrlEvent.preventDefault).not.toHaveBeenCalled();

    const crossPageEvent = createAnchorClickEvent();
    expect(handleSamePageScroll(crossPageEvent, "/mens-wear", "/")).toBe(false);
    expect(crossPageEvent.preventDefault).not.toHaveBeenCalled();
  });

  it("smoothly scrolls to top when clicking the current route while scrolled down", () => {
    Object.defineProperty(window, "scrollY", {
      value: 420,
      writable: true,
      configurable: true,
    });
    const rafSpy = vi
      .spyOn(window, "requestAnimationFrame")
      .mockReturnValue(7);

    const event = createAnchorClickEvent();
    const handled = handleSamePageScroll(event, "/", "/");

    expect(handled).toBe(true);
    expect(event.preventDefault).toHaveBeenCalledTimes(1);
    expect(rafSpy).toHaveBeenCalledTimes(1);
  });
});

