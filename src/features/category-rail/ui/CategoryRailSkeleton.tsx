import { Container, Skeleton } from "@/shared/ui";
import { cn } from "@/shared/lib/utils";

interface HangerRailStageSkeletonProps {
  /** Optional className override for positioning inside overlays. */
  className?: string;
}

/**
 * Shared SVG wire hanger hook + slight collar bar drawn at the top of each garment.
 */
function HangerHook({ topX = 60 }: { topX?: number }) {
  return (
    <g stroke="#8e8a80" strokeWidth="1.9" strokeLinecap="round" fill="none">
      {/* Hook loop over the curved rail */}
      <path
        d={`M${topX - 6} 10 C${topX - 6} 1.5, ${topX + 6} 1.5, ${topX + 6} 10 C${topX + 6} 15, ${topX} 16.5, ${topX} 21`}
      />
      {/* Vertical stem into shoulder */}
      <path d={`M${topX} 21 L${topX} 29`} />
      {/* subtle chrome sheen highlight */}
      <path
        d={`M${topX - 3.5} 6 C${topX - 1.5} 3.2, ${topX + 2} 3.2, ${topX + 4} 5.5`}
        stroke="#dedad0"
        strokeWidth="0.9"
      />
    </g>
  );
}

/**
 * 1. Collared long-sleeve shirt / overshirt (angled slightly left)
 */
function GarmentSvgShirtLeft() {
  return (
    <svg viewBox="0 0 120 235" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="g-ivory-1" x1="0" y1="0" x2="1" y2="0.4">
          <stop offset="0%" stopColor="#e8e4db" />
          <stop offset="38%" stopColor="#fcfbf8" />
          <stop offset="72%" stopColor="#f3f0e9" />
          <stop offset="100%" stopColor="#e4dfd4" />
        </linearGradient>
      </defs>
      <HangerHook topX={62} />
      {/* Body + angled left sleeve */}
      <path
        d="M52 38 C36 44, 24 62, 16 98 L8 168 C8 175, 19 178, 24 170 L32 112 L34 198 C50 207, 74 208, 92 200 L94 114 L98 174 C101 182, 113 181, 114 172 L106 94 C100 62, 86 44, 72 38 Z"
        fill="url(#g-ivory-1)"
        stroke="#b8b2a5"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Left sleeve fold */}
      <path
        d="M34 112 L25 182 C23 189, 13 186, 15 178 L28 96"
        fill="#f0ece4"
        stroke="#b8b2a5"
        strokeWidth="1"
        strokeLinejoin="round"
        opacity="0.7"
      />
      {/* Cuff band */}
      <path d="M97 168 Q105 171 113 166" stroke="#b8b2a5" strokeWidth="1" fill="none" />
      <path d="M9 162 Q17 165 25 162" stroke="#b8b2a5" strokeWidth="1" fill="none" />
      {/* Collar */}
      <path
        d="M46 39 C54 27, 70 27, 78 39 L67 51 L58 43 Z"
        fill="#f8f6f2"
        stroke="#b8b2a5"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M48 37 L42 52 L57 44"
        fill="#efebe2"
        stroke="#b8b2a5"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Soft center drape fold */}
      <path
        d="M57 52 C54 96, 52 148, 56 196"
        stroke="#cfc9bc"
        strokeWidth="1.1"
        fill="none"
        opacity="0.75"
      />
      <path
        d="M74 62 C78 104, 76 154, 72 198"
        stroke="#ffffff"
        strokeWidth="2.5"
        fill="none"
        opacity="0.6"
      />
    </svg>
  );
}

/**
 * 2. Stand-collar overshirt / minimalist jacket
 */
function GarmentSvgOvershirt() {
  return (
    <svg viewBox="0 0 120 235" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="g-ivory-2" x1="0.1" y1="0" x2="0.95" y2="0.6">
          <stop offset="0%" stopColor="#e5e0d6" />
          <stop offset="44%" stopColor="#fdfcf9" />
          <stop offset="78%" stopColor="#f1eee7" />
          <stop offset="100%" stopColor="#e1dcd0" />
        </linearGradient>
      </defs>
      <HangerHook topX={62} />
      {/* Jacket body & sleeves */}
      <path
        d="M48 40 C33 46, 22 64, 15 100 L6 184 C6 189, 14 191, 18 186 L28 118 L30 202 C48 212, 74 212, 92 202 L94 114 L98 186 C101 193, 113 192, 114 185 L108 98 C102 64, 88 45, 72 39 Z"
        fill="url(#g-ivory-2)"
        stroke="#b8b2a5"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Mandarin / stand collar */}
      <path
        d="M48 41 C48 30, 74 30, 74 41 C72 47, 50 47, 48 41 Z"
        fill="#f6f4ef"
        stroke="#b8b2a5"
        strokeWidth="1.2"
      />
      <path
        d="M49 36 C56 32, 66 32, 73 36"
        stroke="#cec8bb"
        strokeWidth="0.9"
        fill="none"
      />
      {/* Front subtle seam & sheen fold */}
      <path
        d="M58 46 C55 96, 52 152, 50 206"
        stroke="#c9c3b6"
        strokeWidth="1.15"
        fill="none"
        opacity="0.8"
      />
      <path
        d="M72 58 C78 106, 77 158, 74 204"
        stroke="#ffffff"
        strokeWidth="3"
        fill="none"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * 3. Center hero piece: Long tailored coat / kurta coat
 */
function GarmentSvgLongCoat() {
  return (
    <svg viewBox="0 0 132 260" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="g-ivory-3" x1="0" y1="0" x2="1" y2="0.45">
          <stop offset="0%" stopColor="#e7e3d9" />
          <stop offset="32%" stopColor="#f5f2eb" />
          <stop offset="56%" stopColor="#fdfcfa" />
          <stop offset="84%" stopColor="#eeeae1" />
          <stop offset="100%" stopColor="#e0dbd0" />
        </linearGradient>
      </defs>
      <HangerHook topX={66} />
      {/* Long tailored coat body */}
      <path
        d="M50 41 C31 48, 20 68, 14 108 L6 218 C6 226, 17 228, 22 220 L31 130 L27 232 C48 242, 86 242, 108 230 L102 128 L112 220 C116 228, 127 225, 127 217 L118 106 C112 68, 100 48, 82 41 Z"
        fill="url(#g-ivory-3)"
        stroke="#b4aea0"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      {/* Left & right collar lapels */}
      <path
        d="M51 39 L66 56 L50 61 L42 46 Z"
        fill="#f7f5f0"
        stroke="#b4aea0"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M81 39 L66 56 L82 61 L90 46 Z"
        fill="#f2efe7"
        stroke="#b4aea0"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      {/* Soft center placket */}
      <path
        d="M66 56 L67 236"
        stroke="#ccc6b8"
        strokeWidth="1.15"
        fill="none"
        opacity="0.8"
      />
      {/* Inner drape shadows & highlights */}
      <path
        d="M36 92 C35 142, 34 190, 32 229"
        stroke="#d5cfc2"
        strokeWidth="1.1"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M96 92 C98 142, 99 190, 102 228"
        stroke="#d5cfc2"
        strokeWidth="1.1"
        fill="none"
        opacity="0.65"
      />
      <path
        d="M53 78 C51 124, 52 178, 54 232"
        stroke="#ffffff"
        strokeWidth="4"
        fill="none"
        opacity="0.55"
      />
      <path
        d="M82 78 C84 128, 84 180, 81 232"
        stroke="#ffffff"
        strokeWidth="3"
        fill="none"
        opacity="0.5"
      />
    </svg>
  );
}

/**
 * 4. Crisp collared button-down shirt
 */
function GarmentSvgButtonShirt() {
  return (
    <svg viewBox="0 0 120 235" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="g-ivory-4" x1="0" y1="0" x2="1" y2="0.35">
          <stop offset="0%" stopColor="#e5e0d6" />
          <stop offset="46%" stopColor="#fcfbf8" />
          <stop offset="80%" stopColor="#f0ece4" />
          <stop offset="100%" stopColor="#e0dbd0" />
        </linearGradient>
      </defs>
      <HangerHook topX={60} />
      {/* Shirt silhouette with rounded hem */}
      <path
        d="M46 40 C30 46, 18 62, 13 94 L8 182 C8 190, 20 191, 22 183 L28 112 L29 198 C44 211, 78 211, 93 196 L94 114 L98 182 C100 190, 112 189, 113 181 L107 94 C102 62, 88 46, 74 40 Z"
        fill="url(#g-ivory-4)"
        stroke="#b8b2a5"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Classic point collar */}
      <path
        d="M46 39 C54 31, 66 31, 74 39 L60 51 Z"
        fill="#faf8f4"
        stroke="#b8b2a5"
        strokeWidth="1.15"
        strokeLinejoin="round"
      />
      <path
        d="M45 40 L39 54 L59 47"
        fill="#f2eee6"
        stroke="#b8b2a5"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M75 40 L81 54 L61 47"
        fill="#ebe7de"
        stroke="#b8b2a5"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Vertical button placket */}
      <path
        d="M60 50 L60 206"
        stroke="#cfc9bc"
        strokeWidth="1.1"
        fill="none"
        opacity="0.75"
      />
      {/* Soft curved vertical sheen */}
      <path
        d="M74 68 C78 112, 76 160, 72 198"
        stroke="#ffffff"
        strokeWidth="3.5"
        fill="none"
        opacity="0.6"
      />
    </svg>
  );
}

/**
 * 5. Structured open-lapel blazer / tailored jacket
 */
function GarmentSvgBlazer() {
  return (
    <svg viewBox="0 0 124 240" className="h-full w-full overflow-visible" aria-hidden="true">
      <defs>
        <linearGradient id="g-ivory-5" x1="0" y1="0" x2="1" y2="0.45">
          <stop offset="0%" stopColor="#e6e2d8" />
          <stop offset="40%" stopColor="#fdfcf9" />
          <stop offset="76%" stopColor="#f2efe8" />
          <stop offset="100%" stopColor="#e2ddd2" />
        </linearGradient>
      </defs>
      <HangerHook topX={62} />
      {/* Inner V-neck lining shadow */}
      <path
        d="M46 39 L62 114 L76 39 C68 34, 54 34, 46 39 Z"
        fill="#e7e2d8"
        stroke="#b8b2a5"
        strokeWidth="1.1"
      />
      {/* Blazer body + sleeves */}
      <path
        d="M46 39 C30 46, 18 66, 13 102 L7 190 C7 197, 19 199, 22 191 L30 120 L29 208 C48 216, 78 216, 98 206 L96 122 L102 190 C105 198, 117 196, 118 188 L111 100 C106 64, 92 45, 76 39 L63 114 Z"
        fill="url(#g-ivory-5)"
        stroke="#b6b0a2"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      {/* Left & right tailored notch lapels */}
      <path
        d="M45 40 L37 56 L47 64 L41 72 L62 118"
        fill="#f6f4ef"
        stroke="#b6b0a2"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      <path
        d="M77 40 L84 56 L74 64 L80 72 L62 118"
        fill="#f0ece4"
        stroke="#b6b0a2"
        strokeWidth="1.1"
        strokeLinejoin="round"
      />
      {/* Front closure button */}
      <circle cx="59" cy="136" r="2.2" fill="#d5cfc2" stroke="#a8a294" strokeWidth="0.9" />
      {/* Flap pocket line */}
      <path d="M72 162 L92 160" stroke="#c7c1b4" strokeWidth="1.1" strokeLinecap="round" />
      {/* Soft center fold */}
      <path
        d="M62 118 C61 150, 62 182, 64 212"
        stroke="#cfc9bc"
        strokeWidth="1.1"
        fill="none"
        opacity="0.7"
      />
      <path
        d="M78 86 C82 128, 82 168, 80 206"
        stroke="#ffffff"
        strokeWidth="3.5"
        fill="none"
        opacity="0.55"
      />
    </svg>
  );
}

const RAIL_GARMENTS = [
  {
    id: "garment-shirt-left",
    Component: GarmentSvgShirtLeft,
    sizeClass: "h-[205px] w-[104px] sm:h-[245px] sm:w-[126px] lg:h-[268px] lg:w-[138px]",
    offsetClass: "mt-0 sm:mt-1 -mr-3 sm:-mr-4 lg:-mr-5 z-10",
    swayDelay: "0s",
    shimmerDelay: "0s",
    hideOnXs: true,
  },
  {
    id: "garment-overshirt",
    Component: GarmentSvgOvershirt,
    sizeClass: "h-[212px] w-[106px] sm:h-[252px] sm:w-[128px] lg:h-[276px] lg:w-[140px]",
    offsetClass: "mt-1 sm:mt-2 -mr-2.5 sm:-mr-3.5 lg:-mr-4 z-20",
    swayDelay: "-0.9s",
    shimmerDelay: "0.28s",
    hideOnXs: false,
  },
  {
    id: "garment-long-coat",
    Component: GarmentSvgLongCoat,
    sizeClass: "h-[234px] w-[118px] sm:h-[280px] sm:w-[142px] lg:h-[308px] lg:w-[156px]",
    offsetClass: "mt-0 z-30",
    swayDelay: "-1.7s",
    shimmerDelay: "0.56s",
    hideOnXs: false,
  },
  {
    id: "garment-button-shirt",
    Component: GarmentSvgButtonShirt,
    sizeClass: "h-[214px] w-[108px] sm:h-[252px] sm:w-[128px] lg:h-[276px] lg:w-[140px]",
    offsetClass: "mt-1 sm:mt-2 -ml-2.5 sm:-ml-3.5 lg:-ml-4 z-20",
    swayDelay: "-2.4s",
    shimmerDelay: "0.84s",
    hideOnXs: false,
  },
  {
    id: "garment-blazer",
    Component: GarmentSvgBlazer,
    sizeClass: "h-[212px] w-[108px] sm:h-[250px] sm:w-[130px] lg:h-[274px] lg:w-[144px]",
    offsetClass: "mt-0 sm:mt-1 -ml-3 sm:-ml-4 lg:-ml-5 z-10",
    swayDelay: "-3.1s",
    shimmerDelay: "1.12s",
    hideOnXs: true,
  },
] as const;

/**
 * Lightweight, editorial 2D studio hanger rail loader.
 * Zero 3D/WebGL overhead, pure SVG + GPU-only CSS transform/opacity animations,
 * respecting prefers-reduced-motion. Reserves the exact height of ThreeHangerRail
 * so Section 1 and Section 2 never collapse or merge.
 */
export function HangerRailStageSkeleton({
  className,
}: HangerRailStageSkeletonProps) {
  return (
    <div
      role="status"
      aria-label="Loading collection"
      className={cn(
        "relative flex h-[460px] w-full flex-col items-center justify-start overflow-hidden bg-bg select-none sm:h-[520px] lg:h-[560px]",
        className,
      )}
    >
      {/* Gently curved brushed-metal studio rail spanning full width */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[54px] right-0 left-0 z-0 sm:top-[64px] lg:top-[72px]"
      >
        <svg
          viewBox="0 0 1440 44"
          fill="none"
          preserveAspectRatio="none"
          className="h-11 w-full"
        >
          <defs>
            <linearGradient id="studio-rail-metal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9c988f" />
              <stop offset="35%" stopColor="#ebe8e0" />
              <stop offset="68%" stopColor="#b5b0a5" />
              <stop offset="100%" stopColor="#7c7870" />
            </linearGradient>
          </defs>
          {/* Soft shadow beneath the rail */}
          <path
            d="M0 13 Q720 39 1440 13"
            stroke="rgba(22,21,19,0.08)"
            strokeWidth="7"
            fill="none"
          />
          {/* Brushed chrome rail body */}
          <path
            d="M0 10 Q720 36 1440 10"
            stroke="url(#studio-rail-metal)"
            strokeWidth="5.5"
            fill="none"
          />
          {/* Crisp top highlight */}
          <path
            d="M0 8.5 Q720 34.5 1440 8.5"
            stroke="rgba(255,255,255,0.75)"
            strokeWidth="1.2"
            fill="none"
          />
        </svg>
      </div>

      {/* 5 Illustrated Garments swaying gently from the rail with a soft shimmer sweep */}
      <div className="relative z-10 mt-[62px] flex w-full max-w-5xl items-start justify-center px-2 sm:mt-[74px] sm:px-4 lg:mt-[84px]">
        {RAIL_GARMENTS.map(({ id, Component, sizeClass, offsetClass, swayDelay, shimmerDelay, hideOnXs }) => (
          <div
            key={id}
            style={{ animationDelay: swayDelay }}
            className={cn(
              "rail-garment-sway relative flex flex-col items-center",
              offsetClass,
              hideOnXs && "hidden sm:flex",
            )}
          >
            <div className={cn("relative overflow-hidden", sizeClass)}>
              <Component />
              {/* Subtle diagonal ivory sheen sweep */}
              <div
                aria-hidden="true"
                style={{ animationDelay: shimmerDelay }}
                className="rail-shimmer-sweep pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/45 to-transparent"
              />
            </div>
            {/* Soft minimal tag pill underneath each garment */}
            <div
              aria-hidden="true"
              className="mt-1.5 h-1.5 w-8 rounded-full bg-border-strong/45 sm:w-10"
            />
          </div>
        ))}
      </div>

      {/* Minimalist studio loading indicator matching the reference */}
      <div className="relative z-20 mt-auto mb-7 flex items-center gap-3 sm:mb-9">
        <span
          aria-hidden="true"
          className="h-5 w-5 rounded-full border-[1.75px] border-border-strong/50 border-t-fg/75 motion-safe:animate-spin"
        />
        <div className="flex flex-col gap-1.5">
          <span className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-fg-muted sm:text-[10.5px]">
            Loading Collection...
          </span>
          <div
            aria-hidden="true"
            className="relative h-[2.5px] w-36 overflow-hidden rounded-full bg-border-strong/40 sm:w-44"
          >
            <span className="rail-progress-slide absolute inset-y-0 left-0 w-1/3 rounded-full bg-fg/45" />
          </div>
        </div>
      </div>

      <span className="sr-only">Loading interactive garment collection…</span>
    </div>
  );
}

/**
 * Full-page Suspense skeleton matching the /categories/[slug] layout:
 * Section 1 (header + hanger rail stage), Section 2 (quick inspect stage),
 * and Section 3 (continue exploring grid).
 */
export function CategoryPageSkeleton() {
  return (
    <main
      role="status"
      aria-label="Loading category collection"
      className="flex-1 overflow-x-hidden bg-bg pb-20"
    >
      {/* Section 1: Header + Studio Hanger Rail */}
      <section aria-hidden="true">
        <Container className="pt-8 pb-3 sm:pt-10 sm:pb-4">
          <div className="flex flex-col items-center justify-between gap-4 lg:flex-row lg:items-end">
            <div className="flex w-full flex-col items-center lg:flex-1 lg:items-start">
              <Skeleton className="h-3 w-40 rounded-pill" />
              <Skeleton className="mt-3 h-9 w-48 sm:h-10 sm:w-56" />
              <Skeleton className="mt-2 h-4 w-72 max-w-full sm:w-96" />
            </div>

            <div className="flex flex-wrap items-center justify-center gap-2.5">
              <Skeleton className="h-9 w-40 rounded-pill" />
              <Skeleton className="h-9 w-44 rounded-pill" />
            </div>
          </div>
        </Container>

        <HangerRailStageSkeleton />

        <Container className="mt-2 flex min-h-[64px] items-start justify-center pt-2">
          <Skeleton className="h-3 w-72 max-w-full rounded-pill" />
        </Container>
      </section>

      {/* Section 2: Quick Inspect Studio Stage */}
      <div
        aria-hidden="true"
        className="mt-6 border-t border-border/70 pt-6"
      >
        <section className="py-12 sm:py-16">
          <Container>
            <div className="mx-auto flex max-w-2xl flex-col items-center rounded-2xl border border-dashed border-border-strong/70 bg-surface/40 px-6 py-12 text-center">
              <Skeleton className="h-2.5 w-44 rounded-pill" />
              <Skeleton className="mt-3 h-7 w-72 max-w-full sm:w-80" />
              <Skeleton className="mt-3 h-3.5 w-64 max-w-full sm:w-96" />
              <Skeleton className="mt-1.5 h-3.5 w-48 max-w-full sm:w-72" />
            </div>
          </Container>
        </section>
      </div>

      {/* Section 3: Continue Exploring */}
      <section aria-hidden="true" className="mt-12 pt-10">
        <Container>
          <div className="mb-10 h-px w-full bg-border" />
          <div className="mb-8 space-y-2">
            <Skeleton className="h-3 w-36 rounded-pill" />
            <Skeleton className="h-8 w-48" />
          </div>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[0, 1, 2, 3].map((card) => (
              <div key={card} className="flex flex-col gap-3">
                <Skeleton className="aspect-[4/5] w-full rounded-2xl" />
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-4 w-2/3" />
                  <Skeleton className="h-3.5 w-14" />
                </div>
                <Skeleton className="h-3 w-4/5" />
              </div>
            ))}
          </div>
        </Container>
      </section>

      <span className="sr-only">Loading category collection…</span>
    </main>
  );
}
