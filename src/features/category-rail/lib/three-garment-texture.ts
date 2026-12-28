import * as THREE from "three";
import { CATEGORY_RAIL_ITEMS_PER_BATCH } from "@/data/categories/category-rail.data";
import { sampleGarmentColor } from "./three-garment.utils";

export interface GarmentFabricTextureResult {
  frontMap: THREE.CanvasTexture;
  backMap: THREE.CanvasTexture;
  dominantColor: THREE.Color;
  sheenColor: THREE.Color;
  hoverCanvas: HTMLCanvasElement;
}

interface FabricCacheEntry {
  promise: Promise<GarmentFabricTextureResult>;
  refCount: number;
  disposed: boolean;
}

const MAX_FABRIC_TEXTURE_CACHE = CATEGORY_RAIL_ITEMS_PER_BATCH;
const HOVER_MAX_SIZE = 512;

const fabricTextureCache = new Map<string, FabricCacheEntry>();

function disposeCacheEntry(entry: FabricCacheEntry): void {
  if (entry.disposed) return;
  entry.disposed = true;
  void Promise.allSettled([entry.promise]).then(([outcome]) => {
    if (outcome.status === "fulfilled") {
      outcome.value.frontMap.dispose();
      outcome.value.backMap.dispose();
      outcome.value.hoverCanvas.width = 0;
      outcome.value.hoverCanvas.height = 0;
    }
  });
}

function evictUnreferencedFabricTexturesIfNeeded(excludeKey?: string): void {
  if (fabricTextureCache.size <= MAX_FABRIC_TEXTURE_CACHE) return;
  for (const [key, entry] of fabricTextureCache) {
    if (fabricTextureCache.size <= MAX_FABRIC_TEXTURE_CACHE) break;
    if (key === excludeKey) continue;
    if (entry.refCount <= 0) {
      fabricTextureCache.delete(key);
      disposeCacheEntry(entry);
    }
  }
}

/**
 * Downscales an image into a compact aspect-preserving canvas (<= 512px) for hover
 * display so the full-resolution decoded HTMLImageElement can be garbage-collected.
 */
function buildHoverPhotoCanvas(img: HTMLImageElement): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width || HOVER_MAX_SIZE;
  const natH = img.naturalHeight || img.height || HOVER_MAX_SIZE;
  const scale = Math.min(1, HOVER_MAX_SIZE / Math.max(natW, natH));
  const w = Math.max(1, Math.round(natW * scale));
  const h = Math.max(1, Math.round(natH * scale));

  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, w, h);
  }
  return canvas;
}

const TEXTURE_SIZE = 512;
const EDGE_INSET_PX = 4;

/**
 * Loads an image with CORS support for canvas pixel processing.
 */
function loadCorsImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

/**
 * Builds crisp 1024x1024 Front and synthesized Back fabric canvases from a product cutout.
 * - Zero blur: preserves full fabric weave, brocade, and color-block sharpness.
 * - Erodes inward from alpha silhouette so transparent edges never bleed onto 3D shoulders.
 * - Synthesizes a clean Back canvas by replacing the center placket/graphic zone with
 *   mirrored 2D fabric patches from the clean left/right torso panels.
 */
function buildCrispFrontBackCanvases(img: HTMLImageElement): {
  frontCanvas: HTMLCanvasElement;
  backCanvas: HTMLCanvasElement;
} {
  const size = TEXTURE_SIZE;

  const sampleCanvas = document.createElement("canvas");
  sampleCanvas.width = size;
  sampleCanvas.height = size;
  const sCtx = sampleCanvas.getContext("2d", { willReadFrequently: true });
  if (!sCtx) {
    throw new Error("2D canvas context unavailable for garment sampling.");
  }

  sCtx.imageSmoothingEnabled = true;
  sCtx.imageSmoothingQuality = "high";
  sCtx.drawImage(img, 0, 0, size, size);
  const srcData = sCtx.getImageData(0, 0, size, size).data;
  // Release software canvas backing store immediately after extracting pixel data
  sampleCanvas.width = 0;
  sampleCanvas.height = 0;

  // Detect whether the image is a transparent cutout or an opaque studio photo
  const cornerCoords = [
    [2, 2],
    [size - 3, 2],
    [2, size - 3],
    [size - 3, size - 3],
  ] as const;
  let opaqueCorners = 0;
  let bgR = 0;
  let bgG = 0;
  let bgB = 0;
  for (const [cx, cy] of cornerCoords) {
    const cIdx = (cy * size + cx) * 4;
    if (srcData[cIdx + 3] >= 200) {
      opaqueCorners += 1;
      bgR += srcData[cIdx];
      bgG += srcData[cIdx + 1];
      bgB += srcData[cIdx + 2];
    }
  }
  const hasOpaqueStudioBg =
    opaqueCorners >= 3 && Math.min(bgR, bgG, bgB) > 195;
  if (hasOpaqueStudioBg) {
    bgR = Math.round(bgR / opaqueCorners);
    bgG = Math.round(bgG / opaqueCorners);
    bgB = Math.round(bgB / opaqueCorners);
  }

  const isGarmentPixel = (idx: number): boolean => {
    if (srcData[idx + 3] <= 220) return false;
    if (!hasOpaqueStudioBg) return true;
    const dr = Math.abs(srcData[idx] - bgR);
    const dg = Math.abs(srcData[idx + 1] - bgG);
    const db = Math.abs(srcData[idx + 2] - bgB);
    return Math.max(dr, dg, db) > 38;
  };

  const rowBounds: Array<{ left: number; right: number } | null> = new Array(
    size,
  ).fill(null);
  let minY = size;
  let maxY = -1;

  for (let y = 0; y < size; y++) {
    let first = -1;
    let last = -1;
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      if (isGarmentPixel(idx)) {
        first = x;
        break;
      }
    }
    if (first !== -1) {
      for (let x = size - 1; x >= first; x--) {
        const idx = (y * size + x) * 4;
        if (isGarmentPixel(idx)) {
          last = x;
          break;
        }
      }
    }

    if (first !== -1 && last - first >= EDGE_INSET_PX * 2 + 24) {
      rowBounds[y] = {
        left: first + EDGE_INSET_PX,
        right: last - EDGE_INSET_PX,
      };
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    }
  }

  if (maxY <= minY) {
    minY = 0;
    maxY = size - 1;
    for (let y = 0; y < size; y++) {
      rowBounds[y] = { left: 0, right: size - 1 };
    }
  }

  const cropTop = Math.min(maxY, minY + 10);
  const cropBottom = Math.max(cropTop + 1, maxY - 10);

  const frontCanvas = document.createElement("canvas");
  frontCanvas.width = size;
  frontCanvas.height = size;
  const fCtx = frontCanvas.getContext("2d");
  if (!fCtx) {
    throw new Error("2D canvas context unavailable for front fabric canvas.");
  }

  const frontImg = fCtx.createImageData(size, size);
  const fOut = frontImg.data;

  // Reuse scratch arrays across all rows to avoid per-row GC churn
  const rowValid = new Uint8Array(size);
  const nearestLeft = new Int16Array(size);
  const nearestRight = new Int16Array(size);

  for (let y = 0; y < size; y++) {
    const srcY = Math.round(
      cropTop + (y / (size - 1)) * (cropBottom - cropTop),
    );

    let bounds = rowBounds[srcY];
    let resolvedY = srcY;
    if (!bounds) {
      for (let offset = 1; offset < size; offset++) {
        if (srcY + offset < size && rowBounds[srcY + offset]) {
          bounds = rowBounds[srcY + offset];
          resolvedY = srcY + offset;
          break;
        }
        if (srcY - offset >= 0 && rowBounds[srcY - offset]) {
          bounds = rowBounds[srcY - offset];
          resolvedY = srcY - offset;
          break;
        }
      }
    }

    const left = bounds?.left ?? 0;
    const right = bounds?.right ?? size - 1;
    const span = Math.max(1, right - left);

    // Precompute nearest valid garment pixel on this row to fill internal transparent gaps
    // (e.g. open air between sleeves and torso) instead of painting solid black (0,0,0,255).
    rowValid.fill(0);
    nearestLeft.fill(-1);
    nearestRight.fill(-1);
    let lastValidX = -1;
    for (let x = 0; x < size; x++) {
      const idx = (resolvedY * size + x) * 4;
      if (isGarmentPixel(idx)) {
        rowValid[x] = 1;
        lastValidX = x;
      }
      nearestLeft[x] = lastValidX;
    }
    lastValidX = -1;
    for (let x = size - 1; x >= 0; x--) {
      if (rowValid[x]) {
        lastValidX = x;
      }
      nearestRight[x] = lastValidX;
    }

    for (let x = 0; x < size; x++) {
      const srcX = Math.round(left + (x / (size - 1)) * span);
      const dIdx = (y * size + x) * 4;

      if (rowValid[srcX]) {
        const sIdx = (resolvedY * size + srcX) * 4;
        fOut[dIdx] = srcData[sIdx];
        fOut[dIdx + 1] = srcData[sIdx + 1];
        fOut[dIdx + 2] = srcData[sIdx + 2];
        fOut[dIdx + 3] = 255;
      } else {
        const lx = nearestLeft[srcX];
        const rx = nearestRight[srcX];
        if (lx !== -1 && rx !== -1) {
          // Fill internal transparent gaps (e.g. open air between sleeves and torso)
          // by mirroring real fabric inward from the closer valid edge and softly
          // cross-fading near the center. This prevents horizontal barcode streaks
          // on patterned/floral shirts without modifying the GLB mesh.
          const distL = srcX - lx;
          const distR = rx - srcX;
          const gapSpan = Math.max(1, distL + distR);
          const sampleLX = Math.max(left, lx - Math.min(distL, 36));
          const sampleRX = Math.min(right, rx + Math.min(distR, 36));
          const safeLX = rowValid[sampleLX] ? sampleLX : lx;
          const safeRX = rowValid[sampleRX] ? sampleRX : rx;
          const t = distL / gapSpan;
          const wR = t * t * (3 - 2 * t);
          const wL = 1 - wR;
          const lIdx = (resolvedY * size + safeLX) * 4;
          const rIdx = (resolvedY * size + safeRX) * 4;
          fOut[dIdx] = Math.round(srcData[lIdx] * wL + srcData[rIdx] * wR);
          fOut[dIdx + 1] = Math.round(
            srcData[lIdx + 1] * wL + srcData[rIdx + 1] * wR,
          );
          fOut[dIdx + 2] = Math.round(
            srcData[lIdx + 2] * wL + srcData[rIdx + 2] * wR,
          );
          fOut[dIdx + 3] = 255;
        } else {
          const fallbackX = lx !== -1 ? lx : rx !== -1 ? rx : srcX;
          const sIdx = (resolvedY * size + fallbackX) * 4;
          fOut[dIdx] = srcData[sIdx];
          fOut[dIdx + 1] = srcData[sIdx + 1];
          fOut[dIdx + 2] = srcData[sIdx + 2];
          fOut[dIdx + 3] = 255;
        }
      }
    }
  }

  fCtx.putImageData(frontImg, 0, 0);

  // Synthesize crisp Back canvas: keep side panels & sleeves intact for seamless side
  // wrapping, and replace center placket/buttons/chest-graphic [0.36..0.64] with
  // mirrored 2D fabric patches from the clean left/right torso [0.22..0.36] & [0.64..0.78].
  const backCanvas = document.createElement("canvas");
  backCanvas.width = size;
  backCanvas.height = size;
  const bCtx = backCanvas.getContext("2d");
  if (!bCtx) {
    throw new Error("2D canvas context unavailable for back fabric canvas.");
  }

  const backImg = bCtx.createImageData(size, size);
  const bOut = backImg.data;
  bOut.set(fOut);

  const leftEdge = Math.round(size * 0.36);
  const rightEdge = Math.round(size * 0.64);
  const patchSpan = leftEdge - Math.round(size * 0.22);

  for (let y = 0; y < size; y++) {
    const rowBase = y * size;
    for (let x = leftEdge; x <= rightEdge; x++) {
      const dIdx = (rowBase + x) * 4;
      const distL = x - leftEdge;
      const distR = rightEdge - x;

      // Mirror cleanly from left & right torso fabric patches into the center
      const sampleLx = Math.max(0, leftEdge - Math.min(patchSpan, distL));
      const sampleRx = Math.min(
        size - 1,
        rightEdge + Math.min(patchSpan, distR),
      );

      const lIdx = (rowBase + sampleLx) * 4;
      const rIdx = (rowBase + sampleRx) * 4;

      // Smooth cosine cross-fade across the center spine
      const t = (x - leftEdge) / Math.max(1, rightEdge - leftEdge);
      const wR = 0.5 - 0.5 * Math.cos(Math.PI * t);
      const wL = 1 - wR;

      bOut[dIdx] = Math.round(fOut[lIdx] * wL + fOut[rIdx] * wR);
      bOut[dIdx + 1] = Math.round(fOut[lIdx + 1] * wL + fOut[rIdx + 1] * wR);
      bOut[dIdx + 2] = Math.round(fOut[lIdx + 2] * wL + fOut[rIdx + 2] * wR);
      bOut[dIdx + 3] = 255;
    }
  }

  bCtx.putImageData(backImg, 0, 0);

  return { frontCanvas, backCanvas };
}

/**
 * Projects smooth, continuous planar UVs onto an unmodified indexed 3D garment mesh
 * and returns the mesh's object-space Z center for seamless fragment-shader Front/Back blending.
 */
export function applyContinuousGarmentUvs(
  root: THREE.Object3D,
  options?: { cloneGeometry?: boolean },
): number {
  const shouldClone = options?.cloneGeometry ?? false;
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  box.getSize(size);

  const safeW = size.x > 0 ? size.x : 1;
  const safeH = size.y > 0 ? size.y : 1;
  const vertex = new THREE.Vector3();
  let localCenterZ = 0;
  let hasMeshBox = false;

  root.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;

    const geo = (
      shouldClone ? obj.geometry.clone() : obj.geometry
    ) as THREE.BufferGeometry;
    if (!geo.attributes.normal) {
      geo.computeVertexNormals();
    }
    if (!geo.boundingBox) {
      geo.computeBoundingBox();
    }
    if (!hasMeshBox && geo.boundingBox) {
      localCenterZ = (geo.boundingBox.min.z + geo.boundingBox.max.z) * 0.5;
      hasMeshBox = true;
    }

    const posAttr = geo.attributes.position;
    if (posAttr) {
      const uvs = new Float32Array(posAttr.count * 2);
      for (let i = 0; i < posAttr.count; i++) {
        vertex.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
        const normX = Math.max(0, Math.min(1, (vertex.x - box.min.x) / safeW));
        const normY = Math.max(0, Math.min(1, (vertex.y - box.min.y) / safeH));

        uvs[i * 2] = 0.02 + 0.96 * normX;
        uvs[i * 2 + 1] = 0.02 + 0.96 * normY;
      }
      geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
    }

    obj.geometry = geo;
  });

  return localCenterZ;
}

interface ClothFlutterUniforms {
  uMinY: { value: number };
  uMaxY: { value: number };
  uTime: { value: number };
  uWind: { value: number };
  uWindStrength: { value: number };
  uPhase: { value: number };
}

interface ClothFlutterConfig {
  hemExponent: string;
  waveAFreqX: string;
  waveAFreqY: string;
  waveASpeed: string;
  waveBFreqX: string;
  waveBFreqY: string;
  waveBSpeed: string;
  waveBAmp: string;
  gustBase: string;
  gustAmp: string;
  gustSpeed: string;
  gustPhase: string;
  maxWind: string;
  zGustSpeed: string;
  zGustFreqX: string;
  zGustAmp: string;
  zFlutterAmp: string;
  xWindAmp: string;
  xSwaySpeed: string;
  xSwayFreqY: string;
  xSwayAmp: string;
  yLiftAmp: string;
}

const CLOTH_FLUTTER_UNIFORM_DECLS = `uniform float uMinY;
uniform float uMaxY;
uniform float uTime;
uniform float uWind;
uniform float uWindStrength;
uniform float uPhase;`;

function createClothFlutterUniforms(
  minY: number,
  maxY: number,
): ClothFlutterUniforms {
  return {
    uMinY: { value: minY },
    uMaxY: { value: maxY },
    uTime: { value: 0 },
    uWind: { value: 0 },
    uWindStrength: { value: 0 },
    uPhase: { value: 0 },
  };
}

function buildClothFlutterGlsl(cfg: ClothFlutterConfig): string {
  return `if (uWindStrength > 0.0001 || abs(uWind) > 0.0001) {
  float spanY = max(0.001, uMaxY - uMinY);
  // 0.0 pinned at hanger shoulders, 1.0 flowing freely at the bottom hem
  float hangT = clamp((uMaxY - transformed.y) / spanY, 0.0, 1.0);
  float hemWeight = pow(hangT, ${cfg.hemExponent});
  float normX = transformed.x / spanY;

  float waveA = sin(uTime * ${cfg.waveASpeed} + uPhase + normX * ${cfg.waveAFreqX} + hangT * ${cfg.waveAFreqY});
  float waveB = sin(uTime * ${cfg.waveBSpeed} - uPhase * 0.68 + normX * ${cfg.waveBFreqX} - hangT * ${cfg.waveBFreqY}) * ${cfg.waveBAmp};
  float gust = ${cfg.gustBase} + ${cfg.gustAmp} * sin(uTime * ${cfg.gustSpeed} + uPhase * ${cfg.gustPhase});
  float flutter = (waveA + waveB) * gust * uWindStrength;

  float windClamped = clamp(uWind, -${cfg.maxWind}, ${cfg.maxWind});
  float zGust = sin(uTime * ${cfg.zGustSpeed} + normX * ${cfg.zGustFreqX} + uPhase) * abs(windClamped) * ${cfg.zGustAmp};
  float zDisp = (flutter * ${cfg.zFlutterAmp} + zGust) * spanY * hemWeight;
  float xDisp = (windClamped * ${cfg.xWindAmp} + cos(uTime * ${cfg.xSwaySpeed} + uPhase + hangT * ${cfg.xSwayFreqY}) * ${cfg.xSwayAmp} * uWindStrength) * spanY * hemWeight;

  transformed.z += zDisp;
  transformed.x += xDisp;
  transformed.y += abs(zDisp) * ${cfg.yLiftAmp};
}`;
}

const VOLUME_FLUTTER_CONFIG: ClothFlutterConfig = {
  hemExponent: "1.85",
  waveASpeed: "1.85",
  waveAFreqX: "4.2",
  waveAFreqY: "2.4",
  waveBSpeed: "3.15",
  waveBFreqX: "7.4",
  waveBFreqY: "3.2",
  waveBAmp: "0.42",
  gustBase: "0.62",
  gustAmp: "0.38",
  gustSpeed: "0.72",
  gustPhase: "0.55",
  maxWind: "1.8",
  zGustSpeed: "4.4",
  zGustFreqX: "5.2",
  zGustAmp: "0.048",
  zFlutterAmp: "0.036",
  xWindAmp: "0.055",
  xSwaySpeed: "1.42",
  xSwayFreqY: "2.0",
  xSwayAmp: "0.015",
  yLiftAmp: "0.14",
};

const PHOTO_FLUTTER_CONFIG: ClothFlutterConfig = {
  hemExponent: "1.9",
  waveASpeed: "1.9",
  waveAFreqX: "4.0",
  waveAFreqY: "2.3",
  waveBSpeed: "3.2",
  waveBFreqX: "6.8",
  waveBFreqY: "3.0",
  waveBAmp: "0.38",
  gustBase: "0.65",
  gustAmp: "0.35",
  gustSpeed: "0.78",
  gustPhase: "0.5",
  maxWind: "1.6",
  zGustSpeed: "4.3",
  zGustFreqX: "5.0",
  zGustAmp: "0.04",
  zFlutterAmp: "0.032",
  xWindAmp: "0.042",
  xSwaySpeed: "1.48",
  xSwayFreqY: "1.9",
  xSwayAmp: "0.012",
  yLiftAmp: "0.12",
};

/**
 * Configures a MeshPhysicalMaterial to smoothly blend Front and Back textures per-pixel
 * across the side seams without any UV-cut or triangle-splitting artifacts,
 * with optional GPU-only bottom-hem breeze/wind flutter.
 */
export function attachFrontBackGarmentShader(
  material: THREE.MeshPhysicalMaterial,
  initialBackMap: THREE.Texture,
  centerZ = 0,
): {
  setBackMap: (tex: THREE.Texture) => void;
  setCenterZ: (z: number) => void;
  setBounds: (minY: number, maxY: number) => void;
  setWindParams: (time: number, wind: number, strength: number, phase: number) => void;
} {
  const backMapUniform = { value: initialBackMap };
  const centerZUniform = { value: centerZ };
  const flutterUniforms = createClothFlutterUniforms(-0.8, 0.8);

  material.customProgramCacheKey = () => "omni-garment-front-back-v2";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uBackMap = backMapUniform;
    shader.uniforms.uCenterZ = centerZUniform;
    Object.assign(shader.uniforms, flutterUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
${CLOTH_FLUTTER_UNIFORM_DECLS}
varying vec3 vGarmentLocalPos;`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
vGarmentLocalPos = position;
${buildClothFlutterGlsl(VOLUME_FLUTTER_CONFIG)}`,
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform sampler2D uBackMap;\nuniform float uCenterZ;\nvarying vec3 vGarmentLocalPos;",
      )
      .replace(
        "#include <map_fragment>",
        `#ifdef USE_MAP
          vec4 frontSample = texture2D( map, vMapUv );
          vec4 backSample = texture2D( uBackMap, vMapUv );
          float backFactor = smoothstep( uCenterZ + 0.045, uCenterZ - 0.045, vGarmentLocalPos.z );
          diffuseColor *= mix( frontSample, backSample, backFactor );
        #endif`,
      );
  };

  return {
    setBackMap: (tex: THREE.Texture) => {
      backMapUniform.value = tex;
    },
    setCenterZ: (z: number) => {
      centerZUniform.value = z;
    },
    setBounds: (minY: number, maxY: number) => {
      flutterUniforms.uMinY.value = minY;
      flutterUniforms.uMaxY.value = maxY;
    },
    setWindParams: (
      time: number,
      wind: number,
      strength: number,
      phase: number,
    ) => {
      flutterUniforms.uTime.value = time;
      flutterUniforms.uWind.value = wind;
      flutterUniforms.uWindStrength.value = strength;
      flutterUniforms.uPhase.value = phase;
    },
  };
}

/**
 * Attaches a lightweight GPU vertex-shader cloth flutter to a hanging photo plane
 * so hovered/selected garments flow naturally at the bottom hem without CPU vertex loops.
 */
export function attachClothFlutterShader(
  material: THREE.MeshStandardMaterial,
  minY = -0.89,
  maxY = 0.89,
): {
  setWindParams: (time: number, wind: number, strength: number, phase: number) => void;
} {
  const flutterUniforms = createClothFlutterUniforms(minY, maxY);

  material.customProgramCacheKey = () => "omni-cloth-flutter-v1";
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, flutterUniforms);

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
${CLOTH_FLUTTER_UNIFORM_DECLS}`,
      )
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
${buildClothFlutterGlsl(PHOTO_FLUTTER_CONFIG)}`,
      );
  };

  return {
    setWindParams: (
      time: number,
      wind: number,
      strength: number,
      phase: number,
    ) => {
      flutterUniforms.uTime.value = time;
      flutterUniforms.uWind.value = wind;
      flutterUniforms.uWindStrength.value = strength;
      flutterUniforms.uPhase.value = phase;
    },
  };
}

/**
 * Creates a 1x1 dark fallback DataTexture so the garment shader compiles cleanly before image load.
 */
export function createFallbackFabricTexture(): THREE.DataTexture {
  const tex = new THREE.DataTexture(
    new Uint8Array([28, 28, 28, 255]),
    1,
    1,
    THREE.RGBAFormat,
  );
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads and caches crisp 512px Front + Back CanvasTextures, compact hover canvas,
 * and sampled colors with safe LRU eviction.
 */
export function getGarmentFabricTexture(
  imageUrl: string,
): Promise<GarmentFabricTextureResult> {
  const cached = fabricTextureCache.get(imageUrl);
  if (cached) {
    // Refresh LRU recency
    fabricTextureCache.delete(imageUrl);
    fabricTextureCache.set(imageUrl, cached);
    return cached.promise;
  }

  const entry: FabricCacheEntry = {
    promise: undefined as unknown as Promise<GarmentFabricTextureResult>,
    refCount: 0,
    disposed: false,
  };

  const promise = loadCorsImage(imageUrl)
    .then((img) => {
      const { frontCanvas, backCanvas } = buildCrispFrontBackCanvases(img);
      const hoverCanvas = buildHoverPhotoCanvas(img);

      const frontMap = new THREE.CanvasTexture(frontCanvas);
      frontMap.colorSpace = THREE.SRGBColorSpace;
      frontMap.anisotropy = 4;
      frontMap.minFilter = THREE.LinearMipmapLinearFilter;
      frontMap.magFilter = THREE.LinearFilter;
      frontMap.wrapS = THREE.ClampToEdgeWrapping;
      frontMap.wrapT = THREE.ClampToEdgeWrapping;
      frontMap.needsUpdate = true;

      const backMap = new THREE.CanvasTexture(backCanvas);
      backMap.colorSpace = THREE.SRGBColorSpace;
      backMap.anisotropy = 4;
      backMap.minFilter = THREE.LinearMipmapLinearFilter;
      backMap.magFilter = THREE.LinearFilter;
      backMap.wrapS = THREE.ClampToEdgeWrapping;
      backMap.wrapT = THREE.ClampToEdgeWrapping;
      backMap.needsUpdate = true;

      const dominantColor = sampleGarmentColor(img);
      const sheenColor = dominantColor
        .clone()
        .lerp(new THREE.Color(0xffffff), 0.28);

      return {
        frontMap,
        backMap,
        dominantColor,
        sheenColor,
        hoverCanvas,
      };
    })
    .catch((err) => {
      if (fabricTextureCache.get(imageUrl) === entry) {
        fabricTextureCache.delete(imageUrl);
      }
      throw err;
    });

  entry.promise = promise;
  fabricTextureCache.set(imageUrl, entry);
  evictUnreferencedFabricTexturesIfNeeded(imageUrl);
  return promise;
}

/**
 * Marks a cached fabric texture as actively bound to a live rig so LRU eviction
 * will never dispose it mid-render.
 */
export function retainFabricTexture(imageUrl: string): void {
  const entry = fabricTextureCache.get(imageUrl);
  if (entry) {
    entry.refCount += 1;
  }
}

/**
 * Decrements the active reference count for a cached fabric texture and triggers
 * safe eviction of unreferenced LRU entries when over capacity.
 */
export function releaseFabricTexture(imageUrl: string): void {
  const entry = fabricTextureCache.get(imageUrl);
  if (entry && entry.refCount > 0) {
    entry.refCount -= 1;
  }
  evictUnreferencedFabricTexturesIfNeeded();
}
