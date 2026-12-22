"use client";

import { useEffect, useId, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { buildAerialWaveKeyframes } from "../lib/aerial-wave.utils";

export interface FlyingWaveBagData {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface FlyingWaveBagProps {
  flight: FlyingWaveBagData | null;
  onComplete: (id: string) => void;
}

const BAG_WIDTH = 96;
const BAG_HEIGHT = 116;

/**
 * Portal-rendered OMNI shopping bag that flows along an aerial wave into the Header Bag pill.
 */
export function FlyingWaveBag({ flight, onComplete }: FlyingWaveBagProps) {
  const baseGradientId = useId();
  const bagGradientId = `${baseGradientId}-bag-${flight?.id ?? "idle"}`;
  const cancelledRef = useRef(false);
  const completedRef = useRef(false);
  const activeIdRef = useRef<string | null>(null);

  useEffect(() => {
    const nextId = flight?.id ?? null;
    activeIdRef.current = nextId;
    cancelledRef.current = nextId === null;
    completedRef.current = false;
    return () => {
      cancelledRef.current = true;
    };
  }, [flight?.id]);

  const flightFromX = flight?.from.x ?? 0;
  const flightFromY = flight?.from.y ?? 0;
  const flightToX = flight?.to.x ?? 0;
  const flightToY = flight?.to.y ?? 0;

  const keyframes = useMemo(
    () =>
      buildAerialWaveKeyframes({
        from: { x: flightFromX, y: flightFromY },
        to: { x: flightToX, y: flightToY },
        elementWidth: BAG_WIDTH,
        elementHeight: BAG_HEIGHT,
      }),
    [flightFromX, flightFromY, flightToX, flightToY],
  );

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <AnimatePresence>
      {flight && (
        <motion.div
          key={flight.id}
          aria-hidden="true"
          initial={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
        >
          <motion.div
            initial={{
              x: keyframes.x[0],
              y: keyframes.y[0],
              scale: keyframes.scale[0],
              rotate: keyframes.rotate[0],
              opacity: 1,
            }}
            animate={{
              x: keyframes.x,
              y: keyframes.y,
              scale: keyframes.scale,
              rotate: keyframes.rotate,
              opacity: keyframes.opacity,
            }}
            transition={{
              duration: 1.15,
              ease: "linear",
            }}
            onAnimationComplete={() => {
              if (
                cancelledRef.current ||
                completedRef.current ||
                activeIdRef.current !== flight.id
              ) {
                return;
              }
              completedRef.current = true;
              onComplete(flight.id);
            }}
            style={{ width: BAG_WIDTH, height: BAG_HEIGHT }}
            className="will-change-transform drop-shadow-[0_18px_28px_rgba(0,0,0,0.38)]"
          >
            {/* Miniature OMNI Matte-Obsidian Shopping Bag */}
            <svg
              viewBox="0 0 96 116"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-full w-full"
            >
              {/* Back handle */}
              <path
                d="M34 30 C34 14, 62 14, 62 30"
                stroke="#52525b"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              {/* Bag body */}
              <defs>
                <linearGradient id={bagGradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e1e1c" />
                  <stop offset="55%" stopColor="#111110" />
                  <stop offset="100%" stopColor="#070706" />
                </linearGradient>
              </defs>
              <rect
                x="12"
                y="28"
                width="72"
                height="82"
                rx="5"
                fill={`url(#${bagGradientId})`}
                stroke="rgba(255,255,255,0.16)"
                strokeWidth="1.2"
              />
              {/* Top fold crease */}
              <line
                x1="13"
                y1="40"
                x2="83"
                y2="40"
                stroke="rgba(255,255,255,0.1)"
                strokeWidth="1"
              />
              {/* Front braided handle */}
              <path
                d="M33 36 C33 17, 63 17, 63 36"
                stroke="#27272a"
                strokeWidth="3.2"
                strokeLinecap="round"
              />
              {/* Metallic eyelets */}
              <circle cx="33" cy="36" r="2.3" fill="#27272a" stroke="#a1a1aa" strokeWidth="1" />
              <circle cx="63" cy="36" r="2.3" fill="#27272a" stroke="#a1a1aa" strokeWidth="1" />
              {/* OMNI wordmark */}
              <text
                x="48"
                y="67"
                textAnchor="middle"
                fill="#f5f5f4"
                fontSize="11"
                fontWeight="600"
                letterSpacing="2.4"
                fontFamily="ui-sans-serif, system-ui, sans-serif"
              >
                OMNI
              </text>
              {/* Added check pill */}
              <rect
                x="30"
                y="82"
                width="36"
                height="14"
                rx="7"
                fill="rgba(255,255,255,0.14)"
                stroke="rgba(255,255,255,0.4)"
                strokeWidth="0.9"
              />
              <text
                x="48"
                y="91.5"
                textAnchor="middle"
                fill="#ffffff"
                fontSize="7"
                fontWeight="600"
                letterSpacing="0.8"
                fontFamily="ui-monospace, SFMono-Regular, monospace"
              >
                ✓ SAVED
              </text>
            </svg>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

