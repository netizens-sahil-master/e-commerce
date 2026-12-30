import * as THREE from "three";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { WatchFinishPalette } from "@/data/products/watches-products.data";

export const DEFAULT_WATCH_GLB_SRC = "/media/products/watch-base.glb";

interface RawTexturePixels {
  width: number;
  height: number;
  data: Uint8ClampedArray;
}

/** Luminance weights (Rec. 601), shared across watch dial and atlas recoloring. */
export const LUM_WEIGHTS = {
  r: 0.299,
  g: 0.587,
  b: 0.114,
} as const;

const WATCH_RECOLOR_CONFIG = {
  /** Default metallic value when no metallicRoughness texture is present. */
  defaultMetalness: 0.4,
  /** Default luminance multipliers for dial and strap zones. */
  defaultDialBoost: 1.4,
  defaultStrapBoost: 1.65,
  /** Zone 1: navy-blue dial islands inside watch-base.glb basecolor atlas. */
  dialBlueOverRedDelta: 12,
  dialMaxLum: 0.55,
  dialNormLum: 0.26,
  dialShadeMin: 0.45,
  dialShadeMax: 1.55,
  /** Zone 4: warm trim/stitching accent harmonized gently with case tone. */
  trimRedOverBlueDelta: 18,
  trimLumScale: 1.45,
  trimShadeMin: 0.55,
  trimShadeMax: 1.4,
  /** Zone 2: low-luminance, non-specular strap region. */
  strapMaxLum: 0.34,
  strapMaxMetalness: 0.62,
  strapNormLum: 0.22,
  strapShadeMin: 0.42,
  strapShadeMax: 1.48,
  /** Zone 3: brushed case, bezel, lugs, crown, and bright indices. */
  caseNormLum: 0.5,
  caseLumScale: 1.08,
  caseShadeMin: 0.58,
  caseShadeMax: 1.45,
  /** GPU anisotropy cap matching storefront WebGL budget rules. */
  maxAnisotropy: 4,
} as const;

const cachedWatchPromises = new Map<string, Promise<THREE.Group>>();
const rawPixelCache = new WeakMap<object, RawTexturePixels>();

export function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, "");
  const normalized =
    clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(normalized)) {
    return [128, 128, 128];
  }
  const num = Number.parseInt(normalized, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Extracts raw RGBA pixels once per GPU texture source and immediately releases
 * the temporary scratch canvas (zero pinned HTMLImageElements).
 */
function readTexturePixels(tex: THREE.Texture): RawTexturePixels | null {
  const img = tex.image as
    | (HTMLImageElement | ImageBitmap | HTMLCanvasElement)
    | undefined;
  if (!img || typeof img !== "object") return null;

  const existing = rawPixelCache.get(img);
  if (existing) return existing;

  const width =
    "naturalWidth" in img && img.naturalWidth > 0
      ? img.naturalWidth
      : "width" in img
        ? img.width
        : 0;
  const height =
    "naturalHeight" in img && img.naturalHeight > 0
      ? img.naturalHeight
      : "height" in img
        ? img.height
        : 0;

  if (width <= 0 || height <= 0) return null;

  const tempCanvas = document.createElement("canvas");
  tempCanvas.width = width;
  tempCanvas.height = height;
  const ctx = tempCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    tempCanvas.width = 0;
    tempCanvas.height = 0;
    return null;
  }

  ctx.drawImage(img as CanvasImageSource, 0, 0, width, height);
  let imgData: ImageData;
  try {
    imgData = ctx.getImageData(0, 0, width, height);
  } catch (err) {
    tempCanvas.width = 0;
    tempCanvas.height = 0;
    console.warn("Unable to read watch texture pixels:", err);
    return null;
  }

  // ImageData.data is already a freshly allocated Uint8ClampedArray; avoid an extra copy.
  const result: RawTexturePixels = {
    width,
    height,
    data: imgData.data,
  };

  tempCanvas.width = 0;
  tempCanvas.height = 0;
  rawPixelCache.set(img, result);
  return result;
}

/**
 * Creates a crisp, luminance-preserving recolored baseColor CanvasTexture
 * mapped cleanly across the 3 zones of `watch-base.glb` (Dial / Case & Metal / Strap).
 * Does NOT mutate the original GLB or its shared GPU BufferGeometry.
 */
export function createRecoloredWatchBaseColorTexture(
  baseColorTex: THREE.Texture,
  metallicRoughnessTex: THREE.Texture | null,
  palette: WatchFinishPalette,
): THREE.CanvasTexture | null {
  const srcPixels = readTexturePixels(baseColorTex);
  if (!srcPixels) return null;

  const rmPixels = metallicRoughnessTex
    ? readTexturePixels(metallicRoughnessTex)
    : null;
  const { width, height, data } = srcPixels;
  const rmData =
    rmPixels && rmPixels.width === width && rmPixels.height === height
      ? rmPixels.data
      : null;

  const [dialR, dialG, dialB] = hexToRgb(palette.dialHex);
  const [caseR, caseG, caseB] = hexToRgb(palette.caseHex);
  const [strapR, strapG, strapB] = hexToRgb(palette.strapHex);

  const dialBoost = palette.dialBrightness ?? WATCH_RECOLOR_CONFIG.defaultDialBoost;
  const strapBoost =
    palette.strapBrightness ?? WATCH_RECOLOR_CONFIG.defaultStrapBoost;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    canvas.width = 0;
    canvas.height = 0;
    return null;
  }

  const out = ctx.createImageData(width, height);
  const dst = out.data;
  const cfg = WATCH_RECOLOR_CONFIG;

  for (let i = 0; i < data.length; i += 4) {
    const r = data[i];
    const g = data[i + 1];
    const b = data[i + 2];
    const a = data[i + 3];

    const lum =
      (r * LUM_WEIGHTS.r + g * LUM_WEIGHTS.g + b * LUM_WEIGHTS.b) / 255;
    const metalness = rmData ? rmData[i + 2] / 255 : cfg.defaultMetalness;

    // Uint8ClampedArray natively rounds and clamps channel writes to [0, 255].
    if (b - r > cfg.dialBlueOverRedDelta && b > g && lum < cfg.dialMaxLum) {
      // Zone 1: Dial (navy-blue islands in watch-base.glb atlas)
      const shade = Math.max(
        cfg.dialShadeMin,
        Math.min(cfg.dialShadeMax, (lum / cfg.dialNormLum) * dialBoost),
      );
      dst[i] = dialR * shade;
      dst[i + 1] = dialG * shade;
      dst[i + 2] = dialB * shade;
    } else if (r - b > cfg.trimRedOverBlueDelta && r > g) {
      // Zone 4: Small warm trim/stitching accent harmonized gently with case tone
      const shade = Math.max(
        cfg.trimShadeMin,
        Math.min(cfg.trimShadeMax, lum * cfg.trimLumScale),
      );
      dst[i] = caseR * shade;
      dst[i + 1] = caseG * shade;
      dst[i + 2] = caseB * shade;
    } else if (lum < cfg.strapMaxLum && metalness < cfg.strapMaxMetalness) {
      // Zone 2: Leather/canvas/bracelet strap (low luminance, non-specular)
      const shade = Math.max(
        cfg.strapShadeMin,
        Math.min(cfg.strapShadeMax, (lum / cfg.strapNormLum) * strapBoost),
      );
      dst[i] = strapR * shade;
      dst[i + 1] = strapG * shade;
      dst[i + 2] = strapB * shade;
    } else {
      // Zone 3: Brushed case, bezel, lugs, crown & bright indices
      const shade = Math.max(
        cfg.caseShadeMin,
        Math.min(cfg.caseShadeMax, (lum / cfg.caseNormLum) * cfg.caseLumScale),
      );
      dst[i] = caseR * shade;
      dst[i + 1] = caseG * shade;
      dst[i + 2] = caseB * shade;
    }

    dst[i + 3] = a;
  }

  ctx.putImageData(out, 0, 0);

  const recolored = new THREE.CanvasTexture(canvas);
  recolored.colorSpace = THREE.SRGBColorSpace;
  recolored.flipY = baseColorTex.flipY;
  recolored.wrapS = baseColorTex.wrapS;
  recolored.wrapT = baseColorTex.wrapT;
  recolored.anisotropy = Math.min(
    cfg.maxAnisotropy,
    Math.max(1, baseColorTex.anisotropy || 1),
  );
  recolored.needsUpdate = true;
  return recolored;
}

/**
 * Loads and normalizes a watch `.glb` EXACTLY ONCE per URL (never mutating the source file).
 * All tray bays using the same URL share the single underlying GPU BufferGeometry & texture.
 */
export function getCachedWatchGlbTemplate(
  src = DEFAULT_WATCH_GLB_SRC,
): Promise<THREE.Group> {
  const existing = cachedWatchPromises.get(src);
  if (existing) {
    return existing;
  }

  const loader = new GLTFLoader();
  loader.setMeshoptDecoder(MeshoptDecoder);
  const promise = new Promise<THREE.Group>((resolve, reject) => {
    void MeshoptDecoder.ready
      .then(() => {
        loader.load(
          src,
          (gltf) => {
            const root = gltf.scene;
            root.updateMatrixWorld(true);

            const box = new THREE.Box3().setFromObject(root);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();
            box.getSize(size);
            box.getCenter(center);

            const maxAxis = Math.max(size.x, size.y, size.z, 0.001);
            const normalizedScale = 1.56 / maxAxis;

            // Center inside a wrapper group so cloned bays can scale freely without overriding normalization
            const wrapper = new THREE.Group();
            root.scale.setScalar(normalizedScale);
            root.position.sub(center.multiplyScalar(normalizedScale));

            root.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                // High-poly watch mesh (~54k tris) uses dedicated soft cradle shadow planes instead of shadow-map casting
                child.castShadow = false;
                child.receiveShadow = true;
              }
            });

            wrapper.add(root);
            resolve(wrapper);
          },
          undefined,
          (err) => {
            cachedWatchPromises.delete(src);
            reject(err);
          },
        );
      })
      .catch((err) => {
        cachedWatchPromises.delete(src);
        reject(err);
      });
  });

  cachedWatchPromises.set(src, promise);
  return promise;
}

