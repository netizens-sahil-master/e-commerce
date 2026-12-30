"use client";

import { motion } from "motion/react";

export interface WatchBoxSkeletonProps {
  slotCount?: number;
}

/**
 * 1. Swiss Chronograph — tapered stitched leather strap, sculpted lugs,
 *    twin pump pushers, and 3 recessed sub-dials.
 */
function WatchSvgChrono() {
  return (
    <svg viewBox="0 0 120 224" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="ws-cad-1" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0%" stopColor="#e7e2d8" />
          <stop offset="45%" stopColor="#fdfcfa" />
          <stop offset="100%" stopColor="#ded9cd" />
        </linearGradient>
      </defs>
      {/* Tapered stitched straps */}
      <path d="M44 10 H76 L79 66 H41 Z" fill="url(#ws-cad-1)" stroke="#b6b0a2" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M41 158 H79 L76 214 H44 Z" fill="url(#ws-cad-1)" stroke="#b6b0a2" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M46 16 L44 58 M74 16 L76 58 M44 166 L46 208 M76 166 L74 208" stroke="#cfc9bc" strokeWidth="0.9" strokeDasharray="3 3" />
      {/* Sculpted curved lugs connecting strap into case */}
      <path d="M37 56 C33 63, 30 74, 30 88 V136 C30 150, 33 161, 37 168 H44 L45 154 H75 L76 168 H83 C87 161, 90 150, 90 136 V88 C90 74, 87 63, 83 56 H76 L75 70 H45 L44 56 Z" fill="url(#ws-cad-1)" stroke="#b0aa9c" strokeWidth="1.15" strokeLinejoin="round" />
      {/* Pushers & crown */}
      <path d="M97 86 H103 V93 H97 Z M99 104 H106 V120 H99 Z M97 131 H103 V138 H97 Z" fill="#ece7de" stroke="#b0aa9c" strokeWidth="1" strokeLinejoin="round" />
      {/* Outer steel bezel & dial */}
      <circle cx="60" cy="112" r="40" fill="url(#ws-cad-1)" stroke="#a9a395" strokeWidth="1.3" />
      <circle cx="60" cy="112" r="34.5" fill="#f8f6f2" stroke="#c8c2b4" strokeWidth="0.9" />
      {/* Sub-dials */}
      <circle cx="46" cy="112" r="7.5" fill="#eeeae1" stroke="#c2bcb0" strokeWidth="0.85" />
      <circle cx="74" cy="112" r="7.5" fill="#eeeae1" stroke="#c2bcb0" strokeWidth="0.85" />
      <circle cx="60" cy="126" r="7.5" fill="#eeeae1" stroke="#c2bcb0" strokeWidth="0.85" />
      {/* Minute track ticks */}
      <path d="M60 80 V85 M60 139 V144 M28 112 H33 M87 112 H92" stroke="#aaa497" strokeWidth="1.2" strokeLinecap="round" />
      {/* Hands */}
      <path d="M60 112 L60 88 M60 112 L77 103" stroke="#969083" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="112" r="2.2" fill="#969083" />
      <path d="M40 93 A28 28 0 0 1 74 84" stroke="#ffffff" strokeWidth="2.6" strokeLinecap="round" fill="none" opacity="0.86" />
    </svg>
  );
}

/**
 * 2. Brushed Steel Diver / Field — sculpted lugs flowing into a seamless
 *    tapered 3-link Oyster bracelet with indexed bezel & 12 o'clock triangle.
 */
function WatchSvgDiver() {
  return (
    <svg viewBox="0 0 120 224" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="ws-cad-2" x1="0" y1="0" x2="1" y2="0.45">
          <stop offset="0%" stopColor="#e5e0d6" />
          <stop offset="48%" stopColor="#fdfcfa" />
          <stop offset="100%" stopColor="#ddd7cb" />
        </linearGradient>
      </defs>
      {/* Seamless tapered Oyster bracelet silhouette */}
      <path d="M44 10 H76 L80 68 H40 Z" fill="url(#ws-cad-2)" stroke="#b3ada0" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M40 156 H80 L76 214 H44 Z" fill="url(#ws-cad-2)" stroke="#b3ada0" strokeWidth="1.15" strokeLinejoin="round" />
      {/* Subtle horizontal link seams */}
      <path d="M43 24 H77 M42 38 H78 M41 52 H79 M41 172 H79 M42 186 H78 M43 200 H77" stroke="#c8c2b5" strokeWidth="0.95" />
      {/* Center brushed link dividers */}
      <path d="M53 10 L51 64 M67 10 L69 64 M51 160 L53 214 M69 160 L67 214" stroke="#d0cabd" strokeWidth="0.85" />
      {/* Sculpted curved lugs */}
      <path d="M36 58 L39 74 H81 L84 58 H76 L75 70 H45 L44 58 Z M36 166 L39 150 H81 L84 166 H76 L75 154 H45 L44 166 Z" fill="url(#ws-cad-2)" stroke="#b0aa9c" strokeWidth="1.05" strokeLinejoin="round" />
      {/* Crown & subtle crown guards */}
      <path d="M97 103 H104 V121 H97 Z" fill="#ece7de" stroke="#b0aa9c" strokeWidth="1" />
      {/* Rotating diver bezel */}
      <circle cx="60" cy="112" r="41" fill="url(#ws-cad-2)" stroke="#a9a395" strokeWidth="1.3" />
      <circle cx="60" cy="112" r="31.5" fill="#eeebe3" stroke="#c0b9ac" strokeWidth="0.95" />
      {/* Bezel pip & cardinal ticks */}
      <path d="M56 76 H64 L60 83 Z" fill="#b4ae9f" />
      <path d="M60 145 V149 M24 112 H28 M92 112 H96" stroke="#a8a295" strokeWidth="1.4" strokeLinecap="round" />
      {/* Clean round diver indices */}
      <circle cx="60" cy="91" r="2.2" fill="#fcfbf8" stroke="#c2bcb0" strokeWidth="0.7" />
      <circle cx="81" cy="112" r="2.2" fill="#fcfbf8" stroke="#c2bcb0" strokeWidth="0.7" />
      <circle cx="60" cy="133" r="2.2" fill="#fcfbf8" stroke="#c2bcb0" strokeWidth="0.7" />
      <circle cx="39" cy="112" r="2.2" fill="#fcfbf8" stroke="#c2bcb0" strokeWidth="0.7" />
      {/* Hands */}
      <path d="M60 112 L47 99 M60 112 L79 101" stroke="#8e887b" strokeWidth="2" strokeLinecap="round" />
      <circle cx="60" cy="112" r="2.6" fill="#8e887b" />
      <path d="M41 93 A26 26 0 0 1 73 85" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity="0.86" />
    </svg>
  );
}

/**
 * 3. Architectural Rectangular Tank Dress Watch — elongated polished brancards,
 *    slim tapered strap, and refined minimalist dial.
 */
function WatchSvgTank() {
  return (
    <svg viewBox="0 0 120 224" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="ws-cad-3" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#ebe6dd" />
          <stop offset="48%" stopColor="#fefdfc" />
          <stop offset="100%" stopColor="#e0dad0" />
        </linearGradient>
      </defs>
      {/* Slim tapered strap */}
      <path d="M45 12 H75 L77 66 H43 Z" fill="url(#ws-cad-3)" stroke="#b6b0a2" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M43 158 H77 L75 212 H45 Z" fill="url(#ws-cad-3)" stroke="#b6b0a2" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M49 18 V58 M71 18 V58 M49 166 V206 M71 166 V206" stroke="#d2ccbf" strokeWidth="0.85" strokeDasharray="2.5 3" />
      {/* Crown */}
      <rect x="88" y="108" width="5" height="8" rx="1.5" fill="#eae5dc" stroke="#b0aa9c" strokeWidth="1" />
      {/* Rectangular Tank case with vertical brancards */}
      <rect x="33" y="64" width="54" height="96" rx="7" fill="url(#ws-cad-3)" stroke="#a9a395" strokeWidth="1.3" />
      <rect x="39" y="72" width="42" height="80" rx="2" fill="#f9f7f3" stroke="#c8c2b5" strokeWidth="0.95" />
      {/* Inner railway minute rectangle */}
      <rect x="44" y="78" width="32" height="68" rx="1" fill="none" stroke="#d4cec1" strokeWidth="0.85" />
      {/* Subtle vertical/horizontal ticks */}
      <path d="M60 74 V78 M60 146 V150 M40 112 H44 M76 112 H80" stroke="#aaa497" strokeWidth="1.2" />
      {/* Slender dress hands */}
      <path d="M60 112 L60 88 M60 112 L72 122" stroke="#969083" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="60" cy="112" r="2" fill="#969083" />
      <path d="M42 78 L58 76" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" opacity="0.85" />
    </svg>
  );
}

/**
 * 4. Integrated Octagonal Dress Watch — sculpted bezel & seamless
 *    flush tapering bracelet links.
 */
function WatchSvgIntegrated() {
  return (
    <svg viewBox="0 0 120 224" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="ws-cad-4" x1="0.1" y1="0" x2="0.9" y2="0.6">
          <stop offset="0%" stopColor="#e6e1d7" />
          <stop offset="46%" stopColor="#fdfcfa" />
          <stop offset="100%" stopColor="#ded8cc" />
        </linearGradient>
      </defs>
      {/* Seamless integrated tapering bracelet */}
      <path d="M45 10 H75 L82 72 H38 Z" fill="url(#ws-cad-4)" stroke="#b3ada0" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M38 152 H82 L75 214 H45 Z" fill="url(#ws-cad-4)" stroke="#b3ada0" strokeWidth="1.15" strokeLinejoin="round" />
      {/* Clean link lines */}
      <path d="M44 25 H76 M43 40 H77 M41 55 H79 M41 169 H79 M43 184 H77 M44 199 H76" stroke="#cbc5b8" strokeWidth="0.9" />
      {/* Small center plot links */}
      <path d="M56 25 V40 M64 25 V40 M56 55 V70 M64 55 V70 M56 154 V169 M64 154 V169 M56 184 V199 M64 184 V199" stroke="#d4cec1" strokeWidth="0.85" />
      {/* Crown */}
      <rect x="97" y="106" width="5.5" height="12" rx="1.5" fill="#eae5dc" stroke="#b0aa9c" strokeWidth="1" />
      {/* Sculpted octagonal bezel */}
      <polygon
        points="42,74 78,74 96,92 96,132 78,150 42,150 24,132 24,92"
        fill="url(#ws-cad-4)"
        stroke="#a9a395"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="112" r="29" fill="#f7f5f0" stroke="#c6c0b2" strokeWidth="0.95" />
      {/* Minimal baton indices */}
      <path d="M60 87 V92 M60 132 V137 M35 112 H40 M80 112 H85" stroke="#a6a093" strokeWidth="1.25" strokeLinecap="round" />
      <path d="M60 112 L52 94 M60 112 L75 118" stroke="#948e81" strokeWidth="1.6" strokeLinecap="round" />
      <circle cx="60" cy="112" r="2.2" fill="#948e81" />
      <path d="M40 94 A24 24 0 0 1 70 86" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.85" />
    </svg>
  );
}

const WATCH_SLOTS = [
  { id: "chrono", Comp: WatchSvgChrono, heightClass: "h-48 w-26 sm:h-54 sm:w-29", offsetY: "translate-y-1" },
  { id: "diver", Comp: WatchSvgDiver, heightClass: "h-50 w-27 sm:h-56 sm:w-30", offsetY: "-translate-y-1" },
  { id: "tank", Comp: WatchSvgTank, heightClass: "h-52 w-28 sm:h-58 sm:w-31", offsetY: "translate-y-0" },
  { id: "integrated", Comp: WatchSvgIntegrated, heightClass: "h-48 w-26 sm:h-54 sm:w-29", offsetY: "translate-y-1" },
] as const;

/**
 * Refined CAD-silhouette Watch Collection loader matching HangerRailStageSkeleton:
 * Open floating ivory watch drawings along a hairline axis with diagonal shimmer sweep.
 */
export function WatchBoxSkeleton({ slotCount = 4 }: WatchBoxSkeletonProps) {
  const count = Math.max(1, Math.min(slotCount, 4));
  const visibleSlots = WATCH_SLOTS.slice(0, count);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
      aria-busy="true"
      aria-label="Loading watch collection"
      className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-bg"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[46%] h-px bg-[linear-gradient(90deg,transparent_0%,var(--color-border-strong)_18%,var(--color-border-strong)_82%,transparent_100%)] opacity-80"
      />

      <div className="relative flex w-full max-w-3xl items-center justify-center gap-5 overflow-hidden px-4 py-4 sm:gap-9">
        <div
          aria-hidden="true"
          className="rail-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 z-20 w-[30%] bg-[linear-gradient(105deg,transparent_0%,rgba(255,255,255,0.72)_50%,transparent_100%)]"
        />

        {visibleSlots.map(({ id, Comp, heightClass, offsetY }) => (
          <div
            key={id}
            className={`relative flex flex-col items-center ${offsetY}`}
          >
            <div className={`${heightClass} drop-shadow-[0_14px_22px_rgba(22,21,19,0.06)]`}>
              <Comp />
            </div>
            <div
              aria-hidden="true"
              className="mt-4 h-1.5 w-10 rounded-full bg-border-strong/55 sm:w-12"
            />
          </div>
        ))}
      </div>

      <div className="mt-8 flex items-center gap-3">
        <span
          aria-hidden="true"
          className="h-3.5 w-3.5 rounded-full border-[1.5px] border-border-strong border-t-fg/70 motion-safe:animate-spin"
        />
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] font-medium tracking-[0.22em] text-fg-muted uppercase">
            Loading Collection...
          </span>
          <div className="relative h-px w-36 overflow-hidden bg-border">
            <div className="rail-progress-slide absolute inset-y-0 left-0 w-1/3 bg-fg/65" />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
