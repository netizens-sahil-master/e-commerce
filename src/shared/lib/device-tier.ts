export interface DeviceRenderTier {
  isLowEnd: boolean;
  maxPixelRatio: number;
  enableShadows: boolean;
  idleFrameIntervalMs: number;
}

/**
 * Classifies client hardware once (SSR-safe) so old/low-RAM phones stay smooth
 * without degrading desktop or modern mobile visual quality.
 */
export function getDeviceRenderTier(): DeviceRenderTier {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return {
      isLowEnd: false,
      maxPixelRatio: 1.25,
      enableShadows: true,
      idleFrameIntervalMs: 33,
    };
  }

  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMemory =
    typeof nav.deviceMemory === "number" && nav.deviceMemory <= 4;
  const lowCores =
    typeof nav.hardwareConcurrency === "number" &&
    nav.hardwareConcurrency <= 4;
  const isLowEnd = lowMemory || lowCores;

  return {
    isLowEnd,
    maxPixelRatio: isLowEnd ? 1.25 : 1.5,
    enableShadows: !isLowEnd,
    idleFrameIntervalMs: 0,
  };
}

