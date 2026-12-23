"use client";

import { motion } from "motion/react";
import { getProductMediaForVariant } from "@/entities/product/model/product.selectors";
import { getPrimaryImage } from "@/entities/product/model/product.utils";
import type { HydratedCartLine } from "@/features/cart/model/cart.types";
import { animationConfig } from "@/shared/animations/animation.config";
import { cn } from "@/shared/lib/utils";
import { AppImage } from "@/shared/ui";

export interface EditorialBagIllustrationProps {
  /** Briefcase visual stage:
   * - "closed": closed OMNI heritage briefcase
   * - "open": clamshell opens slowly, revealing bright ivory interior & products inside
   * - "emerge": products glide slowly out to the left
   * - "closing": briefcase closes as it shrinks away
   */
  stage?: "closed" | "open" | "emerge" | "closing";
  /** Hydrated cart lines whose thumbnails appear inside and emerge to the left. */
  lines?: HydratedCartLine[];
  className?: string;
}

/**
 * Heritage OMNI clamshell briefcase with high-contrast multi-tone shading:
 * - Closed: Matte charcoal-black body, cognac-saddle leather corners & twin straps,
 *   champagne-gold rivets & latches, and crisp white "OMNI / CLOTHING ATELIER" branding.
 * - Open: Clamshell splits into upright walnut-framed lid + tilted lower tray with
 *   bright warm-ivory interior lining so products stand out clearly before gliding left.
 */
export function EditorialBagIllustration({
  stage = "closed",
  lines = [],
  className,
}: EditorialBagIllustrationProps) {
  const isOpen = stage === "open" || stage === "emerge";
  const isEmerging = stage === "emerge";
  const isClosing = stage === "closing";
  const previewLines = lines.slice(0, 6);

  const gridColsClass =
    previewLines.length <= 1
      ? "grid-cols-1 max-w-[78px] sm:max-w-[90px]"
      : previewLines.length === 2
        ? "grid-cols-2 max-w-[152px] sm:max-w-[176px]"
        : "grid-cols-3 max-w-[214px] sm:max-w-[248px]";

  return (
    <div
      className={cn(
        "relative select-none [perspective:1100px]",
        className,
      )}
      aria-hidden="true"
    >
      {/* Closed Top Handle & Brass Combination Latches */}
      <motion.div
        initial={false}
        animate={
          isOpen
            ? { opacity: 0, y: 10, scale: 0.9 }
            : { opacity: 1, y: 0, scale: 1 }
        }
        transition={animationConfig.spring.bagLid}
        className="relative z-10 mx-auto flex w-[84%] items-end justify-between px-2"
      >
        <div className="mb-0.5 flex h-2.5 w-8 items-center justify-around rounded-t-sm border border-[#e6c88a]/70 bg-gradient-to-b from-[#e6c88a] to-[#a88442] shadow-sm">
          <span className="h-1 w-1 rounded-full bg-[#3a2b12]" />
          <span className="h-1 w-1 rounded-full bg-[#3a2b12]" />
        </div>

        <div className="flex w-[42%] flex-col items-center">
          <div className="h-5 w-full rounded-t-full border-[6px] border-b-0 border-[#b87046] shadow-[inset_0_2px_4px_rgba(255,225,200,0.4),0_2px_6px_rgba(0,0,0,0.3)] sm:h-6 sm:border-[7px]" />
          <div className="flex w-[108%] justify-between px-1">
            <span className="h-2 w-3 rounded-t-xs border border-[#e6c88a]/65 bg-gradient-to-b from-[#e0be78] to-[#9c7938]" />
            <span className="h-2 w-3 rounded-t-xs border border-[#e6c88a]/65 bg-gradient-to-b from-[#e0be78] to-[#9c7938]" />
          </div>
        </div>

        <div className="mb-0.5 flex h-2.5 w-8 items-center justify-around rounded-t-sm border border-[#e6c88a]/70 bg-gradient-to-b from-[#e6c88a] to-[#a88442] shadow-sm">
          <span className="h-1 w-1 rounded-full bg-[#3a2b12]" />
          <span className="h-1 w-1 rounded-full bg-[#3a2b12]" />
        </div>
      </motion.div>

      {/* Main Clamshell Briefcase Stage */}
      <div className="relative mx-auto aspect-[1.32/1] w-full [transform-style:preserve-3d]">
        {/* === OPEN STATE: Upright Back Lid + Bright Warm-Ivory Interior === */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? { opacity: 1, y: -12, scale: 1 }
              : { opacity: 0, y: 0, scale: 0.96 }
          }
          transition={animationConfig.spring.bagLid}
          className="absolute inset-0 z-0 overflow-hidden rounded-[16px] border-[6px] border-[#6b4630] bg-gradient-to-b from-[#f0ebe0] via-[#e3dbc9] to-[#cfc4b0] shadow-[0_24px_48px_-14px_rgba(22,21,19,0.42),inset_0_10px_24px_rgba(43,26,17,0.22)]"
        >
          {/* Subtle Interior Organizer Trim */}
          <div className="mx-4 mt-3 flex items-center justify-between gap-2 opacity-45">
            <div className="h-7 w-1/3 rounded-sm border border-[#8a755f]/40 bg-[#dfd5c3]" />
            <div className="h-px flex-1 bg-[#8a755f]/35" />
            <div className="h-7 w-1/4 rounded-sm border border-[#8a755f]/40 bg-[#dfd5c3]" />
          </div>
        </motion.div>

        {/* === PRODUCTS INSIDE BRIEFCASE -> EMERGING TO THE LEFT === */}
        {previewLines.length > 0 && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center px-4">
            <div className={cn("grid w-full gap-2 sm:gap-2.5", gridColsClass)}>
              {previewLines.map((line, idx) => {
                const variantMedia = getProductMediaForVariant(
                  line.product,
                  line.variant,
                );
                const fallbackImage = getPrimaryImage(line.product);
                const thumb =
                  variantMedia?.type === "image" ? variantMedia : fallbackImage;

                return (
                  <motion.div
                    key={`${line.product.id}-${line.variant.id}`}
                    data-testid="briefcase-product-preview"
                    initial={false}
                    animate={
                      isEmerging
                        ? {
                            x: -240 - idx * 24,
                            y: -14 + idx * 24,
                            rotate: -10,
                            scale: 0.9,
                            opacity: 0,
                          }
                        : isOpen
                          ? {
                              x: 0,
                              y: -6,
                              rotate: idx % 2 === 0 ? -2 : 2,
                              scale: 1,
                              opacity: 1,
                            }
                          : isClosing
                            ? {
                                x: -240,
                                y: 0,
                                rotate: -10,
                                scale: 0.85,
                                opacity: 0,
                              }
                            : {
                                x: 0,
                                y: 12,
                                rotate: 0,
                                scale: 0.72,
                                opacity: 0,
                              }
                    }
                    transition={{
                      ...animationConfig.spring.bagUnpack,
                      delay: isEmerging
                        ? idx * 0.12
                        : isOpen
                          ? 0.28 + idx * 0.12
                          : 0,
                    }}
                    className="relative aspect-[4/5] w-full overflow-hidden rounded-md border border-[#d6cfc2] bg-[#f6f5f1] p-1 shadow-[0_14px_26px_-6px_rgba(0,0,0,0.38)]"
                  >
                    {thumb ? (
                      <AppImage
                        src={thumb.src}
                        alt=""
                        fill
                        sizes="88px"
                        className="rounded-sm object-cover"
                      />
                    ) : (
                      <div className="h-full w-full rounded-sm bg-[#edebe5]" />
                    )}
                  </motion.div>
                );
              })}
            </div>
          </div>
        )}

        {/* === LOWER TRAY (tilts forward when clamshell opens) === */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? {
                  opacity: 1,
                  rotateX: 56,
                  y: 22,
                  scaleY: 0.86,
                }
              : {
                  opacity: 0,
                  rotateX: 0,
                  y: 0,
                  scaleY: 0.8,
                }
          }
          transition={animationConfig.spring.bagLid}
          style={{ transformOrigin: "50% 96%" }}
          className="absolute inset-x-0 bottom-0 z-10 h-[62%] rounded-[14px] border-[6px] border-[#6b4630] bg-gradient-to-b from-[#d8cebc] via-[#cfc3af] to-[#bfb19b] shadow-[0_24px_40px_-10px_rgba(0,0,0,0.45),inset_0_10px_20px_rgba(43,26,17,0.28)]"
        >
          <div className="absolute -bottom-3 left-1/2 h-3.5 w-16 -translate-x-1/2 rounded-b-lg border-2 border-t-0 border-[#2f2d2a] bg-[#b87046]" />
        </motion.div>

        {/* === CLOSED BRIEFCASE FRONT SHELL (Matte Charcoal + Cognac Leather + OMNI) === */}
        <motion.div
          initial={false}
          animate={
            isOpen
              ? {
                  opacity: 0,
                  rotateX: -62,
                  y: 16,
                  scaleY: 0.85,
                }
              : {
                  opacity: 1,
                  rotateX: 0,
                  y: 0,
                  scaleY: 1,
                }
          }
          transition={animationConfig.spring.bagLid}
          style={{ transformOrigin: "50% 94%" }}
          className="relative z-30 flex h-full w-full items-center justify-center overflow-hidden rounded-[16px] border border-[#4a463d] bg-gradient-to-br from-[#2d2b27] via-[#1f1e1b] to-[#141311] shadow-[0_32px_64px_-16px_rgba(22,21,19,0.52),0_12px_24px_-8px_rgba(22,21,19,0.3)]"
        >
          {/* Diagonal Studio Sheen */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/[0.07] to-white/[0.03]" />

          {/* Crisp OMNI Clothing Atelier Branding Between Straps */}
          <div className="relative z-10 flex flex-col items-center justify-center px-2 text-center">
            <span className="font-sans text-lg font-semibold tracking-[0.28em] text-[#f6f5f1] uppercase drop-shadow-[0_2px_8px_rgba(0,0,0,0.45)] sm:text-xl">
              OMNI
            </span>
            <span className="mt-1 font-mono text-[7px] font-medium tracking-[0.24em] text-[#d4cab7] uppercase sm:text-[8px]">
              Clothing Atelier
            </span>
          </div>

          {/* Left & Right Cognac Leather Vertical Harness Straps */}
          <div className="pointer-events-none absolute inset-y-0 left-[20%] w-[6.5%] border-x border-[#8a4c28]/55 bg-gradient-to-r from-[#ab6239] via-[#c47548] to-[#9c5730] shadow-[2px_0_8px_rgba(0,0,0,0.35)]">
            <div className="absolute top-[22%] -left-[35%] flex h-5 w-[170%] items-center justify-between rounded-full border border-[#7c4120]/60 bg-gradient-to-b from-[#c77b4f] to-[#a05a33] px-1.5 shadow-sm">
              <span className="h-1 w-1 rounded-full bg-[#e6c88a]" />
              <span className="h-1 w-1 rounded-full bg-[#e6c88a]" />
            </div>
            <span className="absolute bottom-[16%] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#e6c88a] shadow-xs" />
          </div>

          <div className="pointer-events-none absolute inset-y-0 right-[20%] w-[6.5%] border-x border-[#8a4c28]/55 bg-gradient-to-r from-[#ab6239] via-[#c47548] to-[#9c5730] shadow-[2px_0_8px_rgba(0,0,0,0.35)]">
            <div className="absolute top-[22%] -left-[35%] flex h-5 w-[170%] items-center justify-between rounded-full border border-[#7c4120]/60 bg-gradient-to-b from-[#c77b4f] to-[#a05a33] px-1.5 shadow-sm">
              <span className="h-1 w-1 rounded-full bg-[#e6c88a]" />
              <span className="h-1 w-1 rounded-full bg-[#e6c88a]" />
            </div>
            <span className="absolute bottom-[16%] left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full bg-[#e6c88a] shadow-xs" />
          </div>

          {/* 4 Cognac Tan Leather Corner Guards with Brass Rivets */}
          <div className="pointer-events-none absolute top-0 left-0 h-8 w-8 rounded-br-[18px] border-r border-b border-[#7c4120]/60 bg-gradient-to-br from-[#c77b4f] to-[#9c5730] shadow-md sm:h-10 sm:w-10">
            <span className="absolute top-1.5 right-2 h-1 w-1 rounded-full bg-[#e6c88a]" />
            <span className="absolute bottom-2 left-1.5 h-1 w-1 rounded-full bg-[#e6c88a]" />
          </div>
          <div className="pointer-events-none absolute top-0 right-0 h-8 w-8 rounded-bl-[18px] border-b border-l border-[#7c4120]/60 bg-gradient-to-bl from-[#c77b4f] to-[#9c5730] shadow-md sm:h-10 sm:w-10">
            <span className="absolute top-1.5 left-2 h-1 w-1 rounded-full bg-[#e6c88a]" />
            <span className="absolute right-1.5 bottom-2 h-1 w-1 rounded-full bg-[#e6c88a]" />
          </div>
          <div className="pointer-events-none absolute bottom-0 left-0 h-8 w-8 rounded-tr-[18px] border-t border-r border-[#7c4120]/60 bg-gradient-to-tr from-[#9c5730] to-[#c77b4f] shadow-md sm:h-10 sm:w-10">
            <span className="absolute top-2 left-1.5 h-1 w-1 rounded-full bg-[#e6c88a]" />
            <span className="absolute right-2 bottom-1.5 h-1 w-1 rounded-full bg-[#e6c88a]" />
          </div>
          <div className="pointer-events-none absolute right-0 bottom-0 h-8 w-8 rounded-tl-[18px] border-t border-l border-[#7c4120]/60 bg-gradient-to-tl from-[#9c5730] to-[#c77b4f] shadow-md sm:h-10 sm:w-10">
            <span className="absolute top-2 right-1.5 h-1 w-1 rounded-full bg-[#e6c88a]" />
            <span className="absolute bottom-1.5 left-2 h-1 w-1 rounded-full bg-[#e6c88a]" />
          </div>
        </motion.div>
      </div>
    </div>
  );
}
