"use client";

import { useEffect, useMemo, useRef } from "react";
import { createPortal } from "react-dom";
import { Heart } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { buildAerialWaveKeyframes } from "../lib/aerial-wave.utils";

export interface FlyingHeartData {
  id: string;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export interface FlyingHeartConstellationProps {
  flight: FlyingHeartData | null;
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
 * 3-Stage Favourites Animation:
 * 1. Multiple mini hearts burst from the clicked Heart into a large heart constellation illusion.
 * 2. Mini hearts converge into one crisp floating heart.
 * 3. That heart glides in a smooth aerial wave into the navbar Heart icon.
 */
export function FlyingHeartConstellation({
  flight,
  onComplete,
}: FlyingHeartConstellationProps) {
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

  const constellationCenter = useMemo(
    () => ({
      x: flightFromX - 16,
      y: flightFromY - 54,
    }),
    [flightFromX, flightFromY],
  );

  const particles = useMemo(() => buildHeartConstellationOffsets(), []);
  const wave = useMemo(
    () =>
      buildAerialWaveKeyframes({
        from: constellationCenter,
        to: { x: flightToX, y: flightToY },
        elementWidth: SINGLE_HEART_SIZE,
        elementHeight: SINGLE_HEART_SIZE,
        steps: WAVE_STEPS,
        waveCycles: 2.2,
        maxWaveAmp: 58,
        minWaveAmp: 22,
        waveRatio: 0.08,
        maxLiftAmp: 56,
        minLiftAmp: 18,
        liftRatio: 0.09,
        startScale: 1.08,
        endScale: 0.36,
        scalePower: 1.3,
        maxRotate: 16,
        fadeStart: 0.85,
      }),
    [constellationCenter, flightToX, flightToY],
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
            style={{ width: SINGLE_HEART_SIZE, height: SINGLE_HEART_SIZE }}
            className="fixed top-0 left-0 will-change-transform"
          >
            <Heart className="h-full w-full fill-rose-500 text-white drop-shadow-[0_6px_18px_rgba(244,63,94,0.65)]" />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}

