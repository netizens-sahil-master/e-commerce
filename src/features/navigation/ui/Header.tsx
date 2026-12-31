"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { motion } from "motion/react";
import { useWishlistStore } from "@/features/wishlist/model/wishlist.store";
import { OMNI_FLIGHT_EVENTS } from "@/shared/animations";
import { isNavRouteActive, ROUTES } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site.config";
import { useHasHydrated } from "@/shared/hooks/useHasHydrated";
import {
  cancelActiveSmoothScroll,
  handleSamePageScroll,
} from "@/shared/lib/scroll";
import { cn } from "@/shared/lib/utils";
import { AppLink } from "@/shared/ui";
import { MobileMenu } from "./MobileMenu";

export interface HeaderProps {
  cartCount?: number;
  onOpenCart?: () => void;
}

/**
 * Floating dark glassmorphic pill navbar.
 * Visible across all sections and routes, hiding only when the orbital lookbook focus is active.
 */
export function Header({ cartCount = 0, onOpenCart }: HeaderProps) {
  const pathname = usePathname();
  const isHome = pathname === ROUTES.home;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isOrbitalFocused, setIsOrbitalFocused] = useState(false);
  const [bagJustLanded, setBagJustLanded] = useState(false);
  const [wishlistJustLanded, setWishlistJustLanded] = useState(false);
  const [pendingBagFlights, setPendingBagFlights] = useState<
    Array<{ id: string; delta: number }>
  >([]);
  const [pendingWishlistIds, setPendingWishlistIds] = useState<string[]>([]);
  const bagPulseTimerRef = useRef<number | null>(null);
  const wishlistPulseTimerRef = useRef<number | null>(null);

  const hasHydrated = useHasHydrated();
  const wishlistCount = useWishlistStore((state) => state.productIds.length);
  const safeWishlistCount = hasHydrated ? wishlistCount : 0;

  const cartCountRef = useRef(cartCount);
  const wishlistCountRef = useRef(safeWishlistCount);

  useEffect(() => {
    cartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    wishlistCountRef.current = safeWishlistCount;
  }, [safeWishlistCount]);

  useEffect(() => {
    const getEventId = (event: Event): string | undefined => {
      const detail = (event as CustomEvent<{ id?: string }>).detail;
      return typeof detail?.id === "string" ? detail.id : undefined;
    };

    const handleBagFlightStart = (event: Event) => {
      const id = getEventId(event);
      if (!id) return;
      const rawDelta = (event as CustomEvent<{ delta?: number }>).detail?.delta;
      const delta =
        typeof rawDelta === "number" &&
        Number.isFinite(rawDelta) &&
        rawDelta > 0
          ? Math.floor(rawDelta)
          : 1;
      setPendingBagFlights((prev) =>
        prev.some((flight) => flight.id === id)
          ? prev
          : [...prev, { id, delta }],
      );
    };

    const handleBagFlightCancel = (event: Event) => {
      const id = getEventId(event);
      setPendingBagFlights((prev) =>
        id ? prev.filter((flight) => flight.id !== id) : [],
      );
    };

    const handleBagLanded = (event: Event) => {
      const id = getEventId(event);
      setPendingBagFlights((prev) =>
        id ? prev.filter((flight) => flight.id !== id) : [],
      );
      if (cartCountRef.current <= 0) return;
      if (bagPulseTimerRef.current !== null) {
        window.clearTimeout(bagPulseTimerRef.current);
      }
      setBagJustLanded(true);
      bagPulseTimerRef.current = window.setTimeout(() => {
        setBagJustLanded(false);
        bagPulseTimerRef.current = null;
      }, 750);
    };

    const handleWishlistFlightStart = (event: Event) => {
      const id = getEventId(event);
      if (!id) return;
      setPendingWishlistIds((prev) =>
        prev.includes(id) ? prev : [...prev, id],
      );
    };

    const handleWishlistFlightCancel = (event: Event) => {
      const id = getEventId(event);
      setPendingWishlistIds((prev) =>
        id ? prev.filter((itemId) => itemId !== id) : [],
      );
    };

    const handleWishlistLanded = (event: Event) => {
      const id = getEventId(event);
      setPendingWishlistIds((prev) =>
        id ? prev.filter((itemId) => itemId !== id) : [],
      );
      if (wishlistCountRef.current <= 0) return;
      if (wishlistPulseTimerRef.current !== null) {
        window.clearTimeout(wishlistPulseTimerRef.current);
      }
      setWishlistJustLanded(true);
      wishlistPulseTimerRef.current = window.setTimeout(() => {
        setWishlistJustLanded(false);
        wishlistPulseTimerRef.current = null;
      }, 800);
    };

    window.addEventListener(OMNI_FLIGHT_EVENTS.bagStart, handleBagFlightStart);
    window.addEventListener(
      OMNI_FLIGHT_EVENTS.bagCancel,
      handleBagFlightCancel,
    );
    window.addEventListener(OMNI_FLIGHT_EVENTS.bagLanded, handleBagLanded);
    window.addEventListener(
      OMNI_FLIGHT_EVENTS.wishlistStart,
      handleWishlistFlightStart,
    );
    window.addEventListener(
      OMNI_FLIGHT_EVENTS.wishlistCancel,
      handleWishlistFlightCancel,
    );
    window.addEventListener(
      OMNI_FLIGHT_EVENTS.wishlistLanded,
      handleWishlistLanded,
    );
    return () => {
      window.removeEventListener(
        OMNI_FLIGHT_EVENTS.bagStart,
        handleBagFlightStart,
      );
      window.removeEventListener(
        OMNI_FLIGHT_EVENTS.bagCancel,
        handleBagFlightCancel,
      );
      window.removeEventListener(OMNI_FLIGHT_EVENTS.bagLanded, handleBagLanded);
      window.removeEventListener(
        OMNI_FLIGHT_EVENTS.wishlistStart,
        handleWishlistFlightStart,
      );
      window.removeEventListener(
        OMNI_FLIGHT_EVENTS.wishlistCancel,
        handleWishlistFlightCancel,
      );
      window.removeEventListener(
        OMNI_FLIGHT_EVENTS.wishlistLanded,
        handleWishlistLanded,
      );
      if (bagPulseTimerRef.current !== null) {
        window.clearTimeout(bagPulseTimerRef.current);
        bagPulseTimerRef.current = null;
      }
      if (wishlistPulseTimerRef.current !== null) {
        window.clearTimeout(wishlistPulseTimerRef.current);
        wishlistPulseTimerRef.current = null;
      }
      cancelActiveSmoothScroll();
      setBagJustLanded(false);
      setWishlistJustLanded(false);
      setPendingBagFlights([]);
      setPendingWishlistIds([]);
    };
  }, [pathname]);

  useEffect(() => {
    if (!isHome) {
      return;
    }

    const syncOrbitalState = () => {
      setIsOrbitalFocused(
        document.documentElement.classList.contains("orbital-focus"),
      );
    };

    syncOrbitalState();

    const observer = new MutationObserver(syncOrbitalState);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => observer.disconnect();
  }, [isHome]);

  const hideNavbar = isHome && isOrbitalFocused;

  const pendingBagDelta = pendingBagFlights.reduce(
    (sum, flight) => sum + flight.delta,
    0,
  );
  const displayedCartCount = Math.max(0, cartCount - pendingBagDelta);
  const displayedWishlistCount = Math.max(
    0,
    safeWishlistCount - pendingWishlistIds.length,
  );
  const bagCountLabel = `${displayedCartCount} ${displayedCartCount === 1 ? "item" : "items"}`;

  return (
    <>
      {/* Floating Dark Glassmorphic Pill Navbar */}
      <div
        className={cn(
          "z-40 w-full px-2 pt-3 transition-all duration-500 ease-out sm:px-0",
          isHome ? "fixed top-0 right-0 left-0" : "sticky top-2 pb-2",
          hideNavbar && "pointer-events-none -translate-y-4 opacity-0",
        )}
      >
        <header className="mx-auto flex h-13 max-w-[96%] items-center justify-between gap-3 rounded-full border border-white/15 bg-[#0a0a0a]/85 px-3.5 text-white shadow-[0_12px_32px_rgba(0,0,0,0.22)] backdrop-blur-md transition-colors sm:h-14 sm:px-5">
          {/* Left: Mobile Menu Trigger + Brand Logo + Archive Badge */}
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen(true)}
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition-colors hover:bg-white/15 lg:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <AppLink
              href={ROUTES.home}
              onClick={(event) => handleSamePageScroll(event, ROUTES.home, pathname)}
              className="truncate text-sm font-bold tracking-[0.06em] text-white sm:text-base"
            >
              {siteConfig.name}
            </AppLink>
          </div>

          {/* Center: Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-6 lg:flex xl:gap-8"
          >
            {siteConfig.navLinks.map((item) => {
              const isActive = isNavRouteActive(pathname, item.href);
              return (
                <AppLink
                  key={item.label}
                  href={item.href}
                  onClick={(event) =>
                    handleSamePageScroll(event, item.href, pathname)
                  }
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group relative py-1 text-xs font-medium tracking-wide transition-opacity hover:text-white",
                    isActive ? "text-white" : "text-white/90",
                  )}
                >
                  <span>{item.label}</span>
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute right-0 bottom-0 left-0 h-px origin-left bg-white transition-transform duration-300 ease-out group-hover:scale-x-100",
                      isActive ? "scale-x-100" : "scale-x-0",
                    )}
                  />
                </AppLink>
              );
            })}
          </nav>

          {/* Right: Expandable Search Pill + Wishlist Heart + Solid Dark Bag Pill */}
          <div className="flex shrink-0 items-center gap-2">
            {/* Expandable Frosted Search Pill */}
            <div
              className={cn(
                "hidden items-center rounded-full border border-white/20 bg-white/12 px-3 py-1.5 backdrop-blur-sm transition-all duration-300 md:flex",
                searchOpen || searchQuery ? "w-48 lg:w-56" : "w-36 lg:w-44",
              )}
            >
              <Search
                className="h-3.5 w-3.5 shrink-0 text-white/80"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setSearchOpen(false)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search clothing..."
                aria-label="Search clothing"
                className="ml-2 w-full bg-transparent text-xs text-white placeholder:text-white/65 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => setSearchQuery("")}
                  className="ml-1 text-white/75 hover:text-white"
                >
                  <X className="h-3 w-3" />
                </button>
              )}
            </div>

            {/* Wishlist Heart Button */}
            <motion.button
              type="button"
              data-wishlist-target="true"
              whileTap={{ scale: 0.9 }}
              animate={
                wishlistJustLanded
                  ? { scale: [1, 1.24, 0.94, 1.06, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              aria-label={`Saved favourites (${displayedWishlistCount} items)`}
              className={cn(
                "relative inline-flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition-colors hover:bg-white/15 hover:text-white",
                wishlistJustLanded && "bg-rose-500/20 ring-2 ring-rose-400/85",
              )}
            >
              <Heart
                className={cn(
                  "h-4 w-4 transition-colors",
                  displayedWishlistCount > 0 && "fill-rose-400 text-rose-400",
                )}
              />
              {displayedWishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-rose-500 px-1 font-mono text-[9px] font-semibold leading-none text-white tabular-nums">
                  {displayedWishlistCount}
                </span>
              )}
            </motion.button>

            {/* Solid Dark Bag Pill */}
            <motion.div
              animate={
                bagJustLanded
                  ? { scale: [1, 1.18, 0.95, 1.04, 1] }
                  : { scale: 1 }
              }
              transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            >
              {onOpenCart ? (
                <button
                  type="button"
                  aria-label={`Open shopping bag (${bagCountLabel})`}
                  data-bag-target="true"
                  onClick={onOpenCart}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]",
                    bagJustLanded && "ring-2 ring-white/85 bg-[#1c1c1a]",
                  )}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bag ({displayedCartCount})</span>
                </button>
              ) : (
                <AppLink
                  href={ROUTES.checkout}
                  aria-label={`Go to checkout (${bagCountLabel})`}
                  data-bag-target="true"
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full bg-[#0a0a0a] px-3.5 py-1.5 text-xs font-medium text-white shadow-sm transition-all duration-200 hover:scale-[1.02]",
                    bagJustLanded && "ring-2 ring-white/85 bg-[#1c1c1a]",
                  )}
                >
                  <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Bag ({displayedCartCount})</span>
                </AppLink>
              )}
            </motion.div>
          </div>
        </header>
      </div>

      <MobileMenu
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
      />
    </>
  );
}
