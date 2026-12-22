"use client";

import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { motion } from "motion/react";
import { animationConfig } from "@/shared/animations";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { AppLink } from "@/shared/ui";

interface FooterLinkGroup {
  title: string;
  links: Array<{ label: string; href: string }>;
}

const FOOTER_GROUPS: FooterLinkGroup[] = [
  {
    title: "WOMEN'S WEAR",
    links: [
      { label: "Wool Coats", href: "/#lookbook" },
      { label: "Knitwear", href: "/#lookbook" },
      { label: "Dresses", href: "/#lookbook" },
      { label: "Tailored Tops", href: "/#lookbook" },
    ],
  },
  {
    title: "MEN'S WEAR",
    links: [
      { label: "Overshirts", href: "/categories/clothing" },
      { label: "Shirts", href: "/categories/clothing" },
      { label: "Suiting", href: "/categories/clothing" },
      { label: "Outerwear", href: "/categories/clothing" },
    ],
  },
  {
    title: "KIDS' WEAR",
    links: [
      { label: "Ribbed Knits", href: "/#lookbook" },
      { label: "Cotton Basics", href: "/#lookbook" },
      { label: "Easy Trousers", href: "/#lookbook" },
      { label: "Sets", href: "/#lookbook" },
    ],
  },
  {
    title: "FOOTWEAR",
    links: [
      { label: "Suede Trainers", href: "/#lookbook" },
      { label: "Court Sneakers", href: "/#lookbook" },
      { label: "Daily Classics", href: "/#lookbook" },
      { label: "New Arrivals", href: "/#lookbook" },
    ],
  },
  {
    title: "ACCESSORIES",
    links: [
      { label: "Watches", href: "/#lookbook" },
      { label: "Timepieces", href: "/#lookbook" },
      { label: "Bags & Carry", href: "/#lookbook" },
      { label: "Canvas Totes", href: "/#lookbook" },
    ],
  },
  {
    title: "STORE",
    links: [
      { label: "About", href: "/#lookbook" },
      { label: "Shipping", href: "/#featured" },
      { label: "Returns", href: "/#featured" },
      { label: "Contact", href: "/checkout" },
    ],
  },
];

/**
 * Full-bleed dark editorial footer for OMNI Clothing Atelier.
 */
export function Footer() {
  const prefersReducedMotion = useReducedMotion();
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="bg-[#0e0e0e] pt-12 pb-8 text-white">
      <div className="w-full px-6 sm:px-10 lg:px-14 xl:px-20">
        {/* Main Newsletter + 6-Column Directory */}
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.5,
              delay: prefersReducedMotion ? 0 : 0.06,
              ease: animationConfig.ease.editorial,
            }}
            className="lg:col-span-4"
          >
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/50">
              THE OMNI JOURNAL & DISPATCH
            </p>
            <h2 className="mt-3 font-sans text-2xl leading-[0.98] font-extrabold uppercase tracking-tight text-white sm:text-3xl">
              CURATED FOR
              <br />
              EVERY DAY.
            </h2>

            <form onSubmit={handleSubscribe} className="mt-6 max-w-xs">
              <div className="flex items-center border border-white/15 bg-white/[0.04] px-3.5 py-2.5 transition-colors focus-within:border-white/40">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (subscribed) setSubscribed(false);
                  }}
                  placeholder="Your email address"
                  aria-label="Email address for dispatch"
                  className="w-full bg-transparent text-xs text-white placeholder:text-white/40 focus:outline-none"
                />
                <button
                  type="submit"
                  aria-label="Subscribe to newsletter"
                  className="ml-2 inline-flex shrink-0 items-center justify-center text-white/75 transition-colors hover:text-white"
                >
                  {subscribed ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <ArrowRight className="h-4 w-4" />
                  )}
                </button>
              </div>
              {subscribed ? (
                <p className="mt-2.5 text-[11px] leading-relaxed text-emerald-400">
                  Subscribed — watch your inbox for the next dispatch.
                </p>
              ) : (
                <p className="mt-2.5 text-[11px] leading-relaxed text-white/45">
                  Subscribe to receive seasonal drops, lookbooks, tailoring
                  notes, and archive releases. Unsubscribe anytime.
                </p>
              )}
            </form>
          </motion.div>

          <div className="grid grid-cols-2 gap-x-6 gap-y-8 sm:grid-cols-3 lg:col-span-8 lg:grid-cols-6">
            {FOOTER_GROUPS.map((group, groupIndex) => (
              <motion.div
                key={group.title}
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 14 }
                }
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  duration: prefersReducedMotion ? 0.15 : 0.45,
                  delay: prefersReducedMotion ? 0 : 0.1 + groupIndex * 0.04,
                  ease: animationConfig.ease.editorial,
                }}
              >
                <h3 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                  {group.title}
                </h3>
                <ul className="mt-4 space-y-2.5">
                  {group.links.map((link) => (
                    <li key={`${group.title}-${link.label}`}>
                      <AppLink
                        href={link.href}
                        className="text-xs text-white/60 transition-colors hover:text-white"
                      >
                        {link.label}
                      </AppLink>
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Monumental Display Wordmark */}
        <motion.div
          aria-hidden="true"
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 18 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.55,
            delay: prefersReducedMotion ? 0 : 0.16,
            ease: animationConfig.ease.editorial,
          }}
          className="mt-16 overflow-hidden border-b border-white/10 pb-6 select-none sm:mt-20"
        >
          <p className="text-center font-sans text-[clamp(1.75rem,9.2vw,3.25rem)] leading-[0.98] font-extrabold uppercase tracking-[-0.03em] text-white/25 sm:text-[clamp(1.95rem,6.5vw,7.5rem)] sm:leading-none sm:whitespace-nowrap">
            <span>OMNI</span>
            <br className="sm:hidden" />{" "}
            <span>CLOTHING ATELIER</span>
          </p>
        </motion.div>

        {/* Bottom Legal & Category Strip */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.4,
            delay: prefersReducedMotion ? 0 : 0.2,
          }}
          className="mt-6 flex flex-col items-start justify-between gap-3 font-mono text-[10px] uppercase tracking-[0.16em] text-white/45 md:flex-row md:items-center"
        >
          <p>© 2026 OMNI CLOTHING ATELIER. ALL RIGHTS RESERVED.</p>
          <p className="hidden lg:block">
            WOMEN&apos;S • MEN&apos;S • KIDS&apos; • FOOTWEAR • WATCHES • BAGS
          </p>
          <div className="flex items-center gap-3">
            <AppLink href="/#featured" className="hover:text-white/80">
              PRIVACY POLICY
            </AppLink>
            <span aria-hidden="true">•</span>
            <AppLink href="/#featured" className="hover:text-white/80">
              TERMS
            </AppLink>
            <span aria-hidden="true">•</span>
            <AppLink href="/#lookbook" className="hover:text-white/80">
              STORES & LOCATIONS
            </AppLink>
          </div>
        </motion.div>
      </div>
    </footer>
  );
}
