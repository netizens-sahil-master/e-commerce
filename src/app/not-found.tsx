import type { Metadata } from "next";
import { StorefrontShell } from "@/features/navigation/ui/StorefrontShell";
import { ROUTES } from "@/shared/config/routes";
import { siteConfig } from "@/shared/config/site.config";
import { AppLink } from "@/shared/ui";

export const metadata: Metadata = {
  title: "404 — Page Not Found",
  description: "Left the studio floor.",
};

const TAG_LINKS = [
  { label: "New Arrivals", href: siteConfig.navLinks[1]?.href ?? ROUTES.home },
  { label: "Best Sellers", href: siteConfig.navLinks[0]?.href ?? ROUTES.home },
  { label: "Essentials", href: siteConfig.navLinks[2]?.href ?? ROUTES.home },
] as const;

const HANGTAG_CLIP_PATH =
  "polygon(18% 0%, 82% 0%, 100% 13%, 100% 100%, 0% 100%, 0% 13%)";

export default function NotFound() {
  return (
    <StorefrontShell>
      <main className="flex min-h-[82vh] flex-1 flex-col items-center justify-center overflow-x-clip px-5 py-24 sm:py-32">
        <h1 className="sr-only">
          404 — Page not found. Left the studio floor.
        </h1>

        <div className="relative flex flex-col items-center select-none">
          <div className="relative flex items-baseline justify-center font-serif font-normal leading-none tracking-[-0.02em] text-fg text-[clamp(7rem,22vw,16.5rem)]">
            <span aria-hidden="true">4</span>

            <span className="relative mx-[0.02em] inline-block">
              <svg
                aria-hidden="true"
                viewBox="0 0 60 220"
                className="pointer-events-none absolute top-[26%] left-1/2 z-20 h-[92%] w-[48%] -translate-x-1/2 overflow-visible"
                fill="none"
              >
                <path
                  d="M27 8 C23 70, 25 142, 30 202"
                  stroke="#9c876a"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M27 5 C34 -2, 41 2, 40 12 C39 74, 37 142, 30 202"
                  stroke="#c8b393"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
                <path
                  d="M27 5 C34 -2, 41 2, 40 12 C39 74, 37 142, 30 202"
                  stroke="#efe4d2"
                  strokeWidth="0.9"
                  strokeDasharray="2.5 3.5"
                  strokeLinecap="round"
                />
                <circle cx="30" cy="202" r="2.8" fill="#8e795c" />
              </svg>

              <span aria-hidden="true" className="relative z-10">
                0
              </span>

              <div
                className="absolute top-[106%] left-1/2 z-10 flex w-[114px] -translate-x-1/2 flex-col items-center bg-accent px-3 pt-6 pb-4 text-center text-accent-fg drop-shadow-[0_14px_22px_rgba(22,21,19,0.2)] sm:w-[128px] sm:pt-7 sm:pb-5"
                style={{ clipPath: HANGTAG_CLIP_PATH }}
              >
                <span
                  aria-hidden="true"
                  className="absolute top-2.5 left-1/2 flex h-3.5 w-3.5 -translate-x-1/2 items-center justify-center rounded-full border border-[#d2be9d] bg-[#837054]"
                >
                  <span className="h-1.5 w-1.5 rounded-full bg-bg" />
                </span>

                <AppLink
                  href={ROUTES.home}
                  className="font-mono text-[8.5px] font-medium tracking-[0.12em] text-accent-fg uppercase transition-opacity hover:opacity-75 sm:text-[9.5px]"
                >
                  Best of {siteConfig.name}
                </AppLink>

                <span
                  aria-hidden="true"
                  className="my-2 h-px w-3 bg-accent-fg/45"
                />

                <nav
                  aria-label="Suggested collections"
                  className="flex flex-col items-center gap-1 font-mono text-[8px] tracking-[0.11em] text-accent-fg/90 uppercase sm:text-[9px]"
                >
                  {TAG_LINKS.map((link) => (
                    <AppLink
                      key={link.label}
                      href={link.href}
                      className="transition-opacity hover:opacity-70"
                    >
                      {link.label}
                    </AppLink>
                  ))}
                </nav>

                <span
                  aria-hidden="true"
                  className="my-2 h-px w-3 bg-accent-fg/45"
                />

                <span className="font-mono text-[8px] tracking-[0.11em] text-accent-fg/80 uppercase sm:text-[9px]">
                  404 Error
                </span>
              </div>
            </span>

            <span aria-hidden="true">4</span>
          </div>

          <p className="mt-[205px] font-serif text-xl text-fg/85 sm:mt-[230px] sm:text-2xl">
            &ldquo;Left the studio floor.&rdquo;
          </p>
        </div>
      </main>
    </StorefrontShell>
  );
}
