"use client";

import { useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Star,
} from "lucide-react";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useSpring,
} from "motion/react";
import type { Testimonials3DConfig } from "@/features/home/model/homepage.types";
import { animationConfig } from "@/shared/animations";
import { useMediaQuery } from "@/shared/hooks/useMediaQuery";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";

export interface Testimonials3DSectionProps {
  config: Testimonials3DConfig;
}

interface CommunityReviewItem {
  id: string;
  productName: string;
  category: string;
  href: string;
  productCutout: string;
  clientCutout: string;
  clientName: string;
  clientCity: string;
  rating: string;
  quote: string;
}

const COMMUNITY_REVIEWS: CommunityReviewItem[] = [
  {
    id: "rev-01",
    productName: "Relaxed Linen Overshirt",
    category: "APPAREL",
    href: "/products/linen-overshirt",
    productCutout: "/media/studio/products/linen-overshirt/cutout.webp",
    clientCutout: "/media/studio/clients/client-photo-3.webp",
    clientName: "Marcus K.",
    clientCity: "Berlin",
    rating: "5.0",
    quote:
      "The 220 GSM Normandy flax drapes like architectural tailoring. Breathable from morning studio hours straight into dinner.",
  },
  {
    id: "rev-02",
    productName: "Stoneware Pour-Over Kettle",
    category: "HOME GOODS",
    href: "/products/ceramic-pourover-kettle",
    productCutout: "/media/studio/products/ceramic-pourover-kettle/cutout.webp",
    clientCutout: "/media/studio/clients/client-photo-1.webp",
    clientName: "Arjun M.",
    clientCity: "Mumbai",
    rating: "4.9",
    quote:
      "Pours with total gooseneck precision and holds heat far longer than steel. An everyday tactile ritual on our counter.",
  },
  {
    id: "rev-03",
    productName: "Waxed Canvas Tote",
    category: "CARRY",
    href: "/products/canvas-tote",
    productCutout: "/media/studio/products/canvas-tote/cutout.webp",
    clientCutout: "/media/studio/clients/client-photo-2.webp",
    clientName: "Liam T.",
    clientCity: "Melbourne",
    rating: "5.0",
    quote:
      "18 oz waxed cotton stands upright on its own, and the bridle leather straps have already developed a rich patina.",
  },
  {
    id: "rev-04",
    productName: "Walnut & Brass Spice Mill",
    category: "PANTRY",
    href: "/products/walnut-pepper-mill",
    productCutout: "/media/studio/products/walnut-pepper-mill/cutout.webp",
    clientCutout: "/media/studio/clients/client-photo-1.webp",
    clientName: "Soren V.",
    clientCity: "Copenhagen",
    rating: "5.0",
    quote:
      "Zero wobble in the ceramic burr and solid walnut weight in the hand. Looks like a turned sculpture on the dining table.",
  },
  {
    id: "rev-05",
    productName: "Ribbed Merino Beanie",
    category: "APPAREL",
    href: "/products/merino-knit-beanie",
    productCutout: "/media/studio/products/merino-knit-beanie/cutout.webp",
    clientCutout: "/media/studio/clients/client-photo-3.webp",
    clientName: "Noah R.",
    clientCity: "Zurich",
    rating: "4.9",
    quote:
      "Dense fisherman rib without a hint of itch. Holds its clean cuff shape through winter travel.",
  },
];

function TestimonialPedestalCard({ item }: { item: CommunityReviewItem }) {
  const prefersReducedMotion = useReducedMotion();
  const [isReviewOpen, setIsReviewOpen] = useState(false);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);

  const rawRotateY = useMotionValue(0);
  const smoothRotateY = useSpring(rawRotateY, {
    stiffness: 90,
    damping: 20,
    mass: 0.7,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      isReviewOpen ||
      prefersReducedMotion ||
      (e.target as HTMLElement).closest("button")
    ) {
      return;
    }
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current || isReviewOpen || prefersReducedMotion) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    rawRotateY.set(rawRotateY.get() + dx * 1.15);
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Compact Testimonial Pedestal Box */}
      <div className="relative flex w-full flex-col items-center overflow-hidden rounded-2xl border border-border/80 bg-gradient-to-b from-[#f6f3ec] via-bg to-[#efeae0] px-3.5 pt-4 pb-3.5 shadow-xs">
        {/* 3D Product + Flying Client/Review Stage */}
        <div
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={cn(
            "relative flex h-[250px] w-full select-none flex-col items-center justify-end pb-5",
            !isReviewOpen && "cursor-grab active:cursor-grabbing",
          )}
          style={{ perspective: "1200px" }}
        >
          {/* Subtle Architectural Arch Halo behind Product */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-1/2 h-44 w-36 -translate-x-1/2 rounded-t-full border border-border/50 bg-gradient-to-b from-white/70 via-white/30 to-transparent"
          />

          {/* Flying Client Portrait + Compact Review Box (Shown only on click) */}
          <AnimatePresence>
            {isReviewOpen && (
              <motion.div
                key={`review-unit-${item.id}`}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 64, scale: 0.86 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 68, scale: 0.78 }
                }
                transition={{
                  duration: 0.55,
                  ease: animationConfig.ease.editorial,
                }}
                className="absolute inset-x-0 top-0 bottom-1 z-30 flex flex-col items-center justify-center"
              >
                {/* Clean Real Client Portrait directly above */}
                <div className="relative z-10 -mb-4 h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white bg-surface shadow-lg">
                  <AppImage
                    src={item.clientCutout}
                    alt={item.clientName}
                    fill
                    sizes="96px"
                    className="object-cover object-top"
                  />
                </div>

                {/* Compact Review Card directly touching below client portrait */}
                <div className="w-full max-w-[240px] rounded-2xl border border-border-strong/70 bg-surface-elevated/95 px-3.5 pt-6 pb-3 shadow-lg backdrop-blur-md">
                  <p className="text-[11px] leading-relaxed text-fg">
                    “{item.quote}”
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-1.5">
                    <span className="font-mono text-[10px] font-semibold text-fg">
                      {item.clientName}
                    </span>
                    <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-fg">
                      <Star className="h-3 w-3 fill-fg text-fg" aria-hidden="true" />
                      {item.rating}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* 360° Rotatable Background-Free Product Cutout (Hidden when review is open) */}
          <motion.div
            animate={
              isReviewOpen
                ? { y: 20, scale: 0.72, opacity: 0 }
                : { y: 0, scale: 1, opacity: 1 }
            }
            transition={{
              duration: 0.45,
              ease: animationConfig.ease.editorial,
            }}
            style={{
              rotateY: smoothRotateY,
              transformStyle: "preserve-3d",
            }}
            className={cn(
              "relative z-10 mb-1 h-36 w-36",
              isReviewOpen && "pointer-events-none",
            )}
          >
            <AppImage
              src={item.productCutout}
              alt={item.productName}
              fill
              sizes="180px"
              className="pointer-events-none object-contain drop-shadow-[0_18px_22px_rgba(20,20,18,0.16)]"
            />
          </motion.div>

          {/* 3D Cylindrical Plinth (Hidden when review is open) */}
          <motion.div
            animate={
              isReviewOpen
                ? { opacity: 0, scale: 0.9 }
                : { opacity: 1, scale: 1 }
            }
            transition={{
              duration: 0.4,
              ease: animationConfig.ease.editorial,
            }}
            className={cn(
              "relative z-10 flex flex-col items-center",
              isReviewOpen && "pointer-events-none",
            )}
          >
            {/* 3D Cylindrical Plinth Top Face */}
            <div className="relative z-20 h-7 w-44 rounded-[100%] border border-white/80 bg-gradient-to-b from-[#fcfbf8] via-[#eae4d8] to-[#cfc7b7] shadow-[inset_0_2px_6px_rgba(255,255,255,0.95)]" />

            {/* 3D Cylindrical Extruded Side Wall */}
            <div className="relative z-10 -mt-3.5 h-4.5 w-44 rounded-b-[100%] border-b border-black/30 bg-gradient-to-r from-[#9e9687] via-[#e6e0d4] to-[#878072] shadow-[0_14px_26px_rgba(20,20,18,0.24)]" />
          </motion.div>
        </div>

        {/* Bottom Footer Bar: Reviewed Product + Review Toggle Pill */}
        <div className="relative z-30 flex w-full items-center justify-between gap-2 border-t border-border/60 pt-3">
          <div className="min-w-0 text-left">
            <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-fg-muted">
              {item.category}
            </p>
            <p className="truncate font-sans text-xs font-semibold text-fg">
              {item.productName}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsReviewOpen((prev) => !prev)}
            aria-label={
              isReviewOpen
                ? `Hide review and show ${item.productName}`
                : `View client review for ${item.productName}`
            }
            aria-expanded={isReviewOpen}
            className={cn(
              "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-medium uppercase tracking-wider shadow-xs transition-colors",
              isReviewOpen
                ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                : "border-border-strong bg-white text-fg hover:border-fg",
            )}
          >
            {isReviewOpen ? (
              <>
                <EyeOff className="h-3 w-3" aria-hidden="true" />
                <span>Product</span>
              </>
            ) : (
              <>
                <Eye className="h-3 w-3" aria-hidden="true" />
                <span>Review</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * 3D Community Voices / Testimonials Section:
 * Drag any product 360° on its travertine pedestal, or click the Eye button
 * to sunrise-reveal the background-free client portrait & review card.
 */
export function Testimonials3DSection({ config }: Testimonials3DSectionProps) {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  const [stepCount, setStepCount] = useState(0);
  const total = COMMUNITY_REVIEWS.length;
  const activeDisplayIndex = ((stepCount % total) + total) % total;

  const handlePrev = () => setStepCount((prev) => prev - 1);
  const handleNext = () => setStepCount((prev) => prev + 1);

  const slotOffsets = isDesktop ? [-1, 0, 1, 2, 3, 4] : [-1, 0, 1];
  const slotWidthPct = isDesktop ? 25 : 100;

  return (
    <section
      id={config.id}
      aria-label="Community voices"
      className="overflow-x-clip border-t border-border/70 bg-bg py-16 sm:py-20"
    >
      <div className="w-full px-5 sm:px-8 lg:px-12 xl:px-16">
        {/* Header Row */}
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 16 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.5,
              ease: animationConfig.ease.editorial,
            }}
          >
            <p className="font-mono text-[10px] font-medium uppercase tracking-[0.22em] text-fg-muted">
              {config.eyebrow}
            </p>
            <h2 className="mt-2 font-sans text-3xl font-extrabold uppercase tracking-tight text-fg sm:text-4xl lg:text-5xl">
              {config.title}
            </h2>
          </motion.div>

          <motion.div
            initial={
              prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }
            }
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{
              duration: prefersReducedMotion ? 0.15 : 0.45,
              delay: prefersReducedMotion ? 0 : 0.08,
              ease: animationConfig.ease.editorial,
            }}
            className="flex items-center"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-2.5 py-1">
              <button
                type="button"
                aria-label="Previous testimonials"
                onClick={handlePrev}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface hover:text-fg"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <span className="font-mono text-[11px] font-medium tabular-nums text-fg">
                {String(activeDisplayIndex + 1).padStart(2, "0")} /{" "}
                {String(total).padStart(2, "0")}
              </span>
              <button
                type="button"
                aria-label="Next testimonials"
                onClick={handleNext}
                className="inline-flex h-7 w-7 items-center justify-center rounded-full text-fg-muted transition-colors hover:bg-surface hover:text-fg"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </motion.div>
        </div>

        {/* Smooth Sliding 4-Tray Conveyor Showcase */}
        <motion.div
          initial={
            prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 20 }
          }
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{
            duration: prefersReducedMotion ? 0.15 : 0.55,
            delay: prefersReducedMotion ? 0 : 0.12,
            ease: animationConfig.ease.editorial,
          }}
          className="relative mt-10 h-[385px] w-full overflow-hidden sm:h-[405px]"
        >
          {slotOffsets.map((slotOffset) => {
            const virtualIndex = stepCount + slotOffset;
            const itemIndex = ((virtualIndex % total) + total) % total;
            const item = COMMUNITY_REVIEWS[itemIndex]!;
            const isVisible = isDesktop
              ? slotOffset >= 0 && slotOffset <= 3
              : slotOffset === 0;

            return (
              <motion.div
                key={virtualIndex}
                initial={false}
                animate={{
                  left: `${slotOffset * slotWidthPct}%`,
                  opacity: isVisible ? 1 : 0,
                }}
                transition={{
                  duration: prefersReducedMotion ? 0.2 : 0.72,
                  ease: animationConfig.ease.editorial,
                }}
                style={{
                  width: `${slotWidthPct}%`,
                  willChange: "left, opacity",
                }}
                className={cn(
                  "absolute top-0 px-2",
                  !isVisible && "pointer-events-none",
                )}
              >
                <TestimonialPedestalCard item={item} />
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

