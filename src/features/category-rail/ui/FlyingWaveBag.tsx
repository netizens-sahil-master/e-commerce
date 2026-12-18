"use client";

import { useMemo } from "react";
import { createPortal } from "react-dom";
import { motion } from "motion/react";

export interface FlyingWaveBagData {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface FlyingWaveBagProps {
  flight: FlyingWaveBagData;
  onComplete: (id: string) => void;
}

const BAG_WIDTH = 96;
const BAG_HEIGHT = 116;
const SAMPLE_STEPS = 18;

/**
 * Computes a smooth, multi-point aerial sine-wave trajectory from `from` to `to`
 * so the bag glides through the air like a wave and lands inside the header Bag pill.
 */
function buildWaveKeyframes(
  from: { x: number; y: number },
  to: { x: number; y: number },
) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const waveAmp = Math.min(72, Math.max(26, dist * 0.085));
  const liftAmp = Math.min(76, Math.max(24, dist * 0.11));

  const x: number[] = [];
  const y: number[] = [];
  const rotate: number[] = [];
  const scale: number[] = [];
  const opacity: number[] = [];

  for (let i = 0; i <= SAMPLE_STEPS; i++) {
    const t = i / SAMPLE_STEPS;
    const eased =
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const baseX = from.x + dx * eased;
    const baseY = from.y + dy * eased;

    const envelope = Math.sin(Math.PI * t);
    const wave = Math.sin(t * Math.PI * 2.5);

    const px = baseX + nx * waveAmp * envelope * wave - BAG_WIDTH / 2;
    const py =
      baseY +
      ny * waveAmp * envelope * wave -
      envelope * liftAmp -
      BAG_HEIGHT / 2;

    x.push(px);
    y.push(py);
    rotate.push(wave * 13 * envelope);
    scale.push(1.04 - 0.84 * Math.pow(eased, 1.35));
    opacity.push(t < 0.84 ? 1 : Math.max(0, 1 - (t - 0.84) / 0.16));
  }

  return { x, y, rotate, scale, opacity };
}

/**
 * Portal-rendered OMNI shopping bag that flows along an aerial wave into the Header Bag pill.
 */
export function FlyingWaveBag({ flight, onComplete }: FlyingWaveBagProps) {
  const keyframes = useMemo(
    () => buildWaveKeyframes(flight.from, flight.to),
    [flight.from, flight.to],
  );

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      <motion.div
        key={flight.id}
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
        onAnimationComplete={() => onComplete(flight.id)}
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
            <linearGradient id="omniBagBody" x1="0" y1="0" x2="0" y2="1">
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
            fill="url(#omniBagBody)"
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
    </div>,
    document.body,
  );
}

