"use client";

import { useMemo } from "react";
import { createPortal } from "react-dom";
import { Heart } from "lucide-react";
import { motion } from "motion/react";

export interface FlyingHeartData {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface FlyingHeartConstellationProps {
  flight: FlyingHeartData;
  onComplete: (id: string) => void;
}

const PARTICLE_COUNT = 16;
const HEART_RADIUS_PX = 42;
const WAVE_STEPS = 18;
const SINGLE_HEART_SIZE = 30;

/**
 * Generates points along a classic parametric heart curve for the constellation illusion.
 */
function buildHeartConstellationOffsets() {
  const points: Array<{
    dx: number;
    dy: number;
    size: number;
    rotate: number;
    delay: number;
  }> = [];

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const t = (i / PARTICLE_COUNT) * Math.PI * 2;
    const rawX = 16 * Math.pow(Math.sin(t), 3);
    const rawY = -(
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t)
    );

    // Normalize roughly into [-1, 1] and scale to HEART_RADIUS_PX
    const dx = (rawX / 16) * HEART_RADIUS_PX;
    const dy = (rawY / 16) * HEART_RADIUS_PX;

    points.push({
      dx,
      dy,
      size: i % 2 === 0 ? 13 : 10,
      rotate: (rawX / 16) * 18,
      delay: (i % 4) * 0.02,
    });
  }

  return points;
}

/**
 * Computes a smooth aerial sine-wave flight from the constellation center to the navbar Heart.
 */
function buildHeartWaveKeyframes(
  center: { x: number; y: number },
  to: { x: number; y: number },
) {
  const dx = to.x - center.x;
  const dy = to.y - center.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const waveAmp = Math.min(58, Math.max(22, dist * 0.08));
  const liftAmp = Math.min(56, Math.max(18, dist * 0.09));

  const x: number[] = [];
  const y: number[] = [];
  const scale: number[] = [];
  const rotate: number[] = [];
  const opacity: number[] = [];

  for (let i = 0; i <= WAVE_STEPS; i++) {
    const t = i / WAVE_STEPS;
    const eased =
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const baseX = center.x + dx * eased;
    const baseY = center.y + dy * eased;

    const envelope = Math.sin(Math.PI * t);
    const wave = Math.sin(t * Math.PI * 2.2);

    x.push(
      baseX +
        nx * waveAmp * envelope * wave -
        SINGLE_HEART_SIZE / 2,
    );
    y.push(
      baseY +
        ny * waveAmp * envelope * wave -
        envelope * liftAmp -
        SINGLE_HEART_SIZE / 2,
    );
    scale.push(1.08 - 0.72 * Math.pow(eased, 1.3));
    rotate.push(wave * 16 * envelope);
    opacity.push(t < 0.85 ? 1 : Math.max(0, 1 - (t - 0.85) / 0.15));
  }

  return { x, y, scale, rotate, opacity };
}

/**
 * 3-Stage Favourites Animation:
 * 1. Multiple mini hearts burst from the clicked Heart into a large heart constellation illusion.
 * 2. Mini hearts converge into one crisp floating heart.
 * 3. That heart glides in a smooth aerial wave into the navbar Heart icon.
 */
export function FlyingHeartConstellation({
  flight,
  onComplete,
}: FlyingHeartConstellationProps) {
  const constellationCenter = useMemo(
    () => ({
      x: flight.from.x - 16,
      y: flight.from.y - 54,
    }),
    [flight.from.x, flight.from.y],
  );

  const particles = useMemo(() => buildHeartConstellationOffsets(), []);
  const wave = useMemo(
    () => buildHeartWaveKeyframes(constellationCenter, flight.to),
    [constellationCenter, flight.to],
  );

  if (typeof document === "undefined") {
    return null;
  }

  return createPortal(
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Stage 1 & 2: Mini hearts burst out, form a large heart silhouette, then converge */}
      {particles.map((p, idx) => (
        <motion.div
          key={`${flight.id}-p-${idx}`}
          initial={{
            x: flight.from.x - p.size / 2,
            y: flight.from.y - p.size / 2,
            scale: 0.25,
            rotate: 0,
            opacity: 0,
          }}
          animate={{
            x: [
              flight.from.x - p.size / 2,
              constellationCenter.x + p.dx * 1.06 - p.size / 2,
              constellationCenter.x + p.dx - p.size / 2,
              constellationCenter.x - p.size / 2,
            ],
            y: [
              flight.from.y - p.size / 2,
              constellationCenter.y + p.dy * 1.06 - p.size / 2,
              constellationCenter.y + p.dy - p.size / 2,
              constellationCenter.y - p.size / 2,
            ],
            scale: [0.25, 1.05, 1, 0.25],
            rotate: [0, p.rotate, p.rotate * 0.6, 0],
            opacity: [0, 1, 1, 0],
          }}
          transition={{
            duration: 0.92,
            delay: p.delay,
            times: [0, 0.42, 0.68, 1],
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{ width: p.size, height: p.size }}
          className="fixed top-0 left-0 will-change-transform"
        >
          <Heart className="h-full w-full fill-rose-400 text-rose-300 drop-shadow-[0_2px_8px_rgba(251,113,133,0.55)]" />
        </motion.div>
      ))}

      {/* Stage 2 -> 3: Single unified heart blooms at center and waves smoothly to Navbar */}
      <motion.div
        key={`${flight.id}-carrier`}
        initial={{
          x: constellationCenter.x - SINGLE_HEART_SIZE / 2,
          y: constellationCenter.y - SINGLE_HEART_SIZE / 2,
          scale: 0.2,
          rotate: 0,
          opacity: 0,
        }}
        animate={{
          x: [
            constellationCenter.x - SINGLE_HEART_SIZE / 2,
            constellationCenter.x - SINGLE_HEART_SIZE / 2,
            ...wave.x.slice(1),
          ],
          y: [
            constellationCenter.y - SINGLE_HEART_SIZE / 2,
            constellationCenter.y - SINGLE_HEART_SIZE / 2,
            ...wave.y.slice(1),
          ],
          scale: [0.2, 1.18, ...wave.scale.slice(1)],
          rotate: [0, 0, ...wave.rotate.slice(1)],
          opacity: [0, 1, ...wave.opacity.slice(1)],
        }}
        transition={{
          duration: 1.75,
          times: [
            0,
            0.46,
            ...wave.x.slice(1).map((_, idx) => 0.46 + ((idx + 1) / WAVE_STEPS) * 0.54),
          ],
          ease: "linear",
        }}
        onAnimationComplete={() => onComplete(flight.id)}
        style={{ width: SINGLE_HEART_SIZE, height: SINGLE_HEART_SIZE }}
        className="fixed top-0 left-0 will-change-transform"
      >
        <Heart className="h-full w-full fill-rose-500 text-white drop-shadow-[0_6px_18px_rgba(244,63,94,0.65)]" />
      </motion.div>
    </div>,
    document.body,
  );
}

