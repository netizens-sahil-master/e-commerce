export interface AerialWavePoint {
  x: number;
  y: number;
}

export interface AerialWaveConfig {
  from: AerialWavePoint;
  to: AerialWavePoint;
  elementWidth: number;
  elementHeight: number;
  steps?: number;
  waveCycles?: number;
  maxWaveAmp?: number;
  minWaveAmp?: number;
  waveRatio?: number;
  maxLiftAmp?: number;
  minLiftAmp?: number;
  liftRatio?: number;
  startScale?: number;
  endScale?: number;
  scalePower?: number;
  maxRotate?: number;
  fadeStart?: number;
}

export interface AerialWaveKeyframes {
  x: number[];
  y: number[];
  scale: number[];
  rotate: number[];
  opacity: number[];
}

/**
 * Computes a smooth, multi-point sinusoidal aerial wave trajectory from `from` to `to`
 * using transform-only coordinates (`x`, `y`, `scale`, `rotate`) and `opacity`.
 */
export function buildAerialWaveKeyframes({
  from,
  to,
  elementWidth,
  elementHeight,
  steps = 18,
  waveCycles = 2.5,
  maxWaveAmp = 72,
  minWaveAmp = 26,
  waveRatio = 0.085,
  maxLiftAmp = 76,
  minLiftAmp = 24,
  liftRatio = 0.11,
  startScale = 1.04,
  endScale = 0.2,
  scalePower = 1.35,
  maxRotate = 13,
  fadeStart = 0.84,
}: AerialWaveConfig): AerialWaveKeyframes {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const nx = -dy / dist;
  const ny = dx / dist;

  const waveAmp = Math.min(maxWaveAmp, Math.max(minWaveAmp, dist * waveRatio));
  const liftAmp = Math.min(maxLiftAmp, Math.max(minLiftAmp, dist * liftRatio));
  const scaleDelta = startScale - endScale;
  const fadeSpan = Math.max(0.01, 1 - fadeStart);

  const x: number[] = [];
  const y: number[] = [];
  const scale: number[] = [];
  const rotate: number[] = [];
  const opacity: number[] = [];

  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const eased =
      t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

    const baseX = from.x + dx * eased;
    const baseY = from.y + dy * eased;

    const envelope = Math.sin(Math.PI * t);
    const wave = Math.sin(t * Math.PI * waveCycles);

    x.push(baseX + nx * waveAmp * envelope * wave - elementWidth / 2);
    y.push(
      baseY +
        ny * waveAmp * envelope * wave -
        envelope * liftAmp -
        elementHeight / 2,
    );
    scale.push(startScale - scaleDelta * Math.pow(eased, scalePower));
    rotate.push(wave * maxRotate * envelope);
    opacity.push(
      t < fadeStart ? 1 : Math.max(0, 1 - (t - fadeStart) / fadeSpan),
    );
  }

  return { x, y, scale, rotate, opacity };
}

