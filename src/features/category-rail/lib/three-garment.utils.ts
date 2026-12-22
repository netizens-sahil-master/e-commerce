import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { applyContinuousGarmentUvs } from "./three-garment-texture";

export const DEFAULT_GARMENT_GLB_SRC = "/media/products/garment-base.glb";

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

let cachedTemplatePromise: Promise<THREE.Group> | null = null;

/**
 * Generates a subtle woven linen micro-bump texture for 3D garments.
 */
export function createLinenBumpTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 128, 128);
    for (let y = 0; y < 128; y += 2) {
      for (let x = 0; x < 128; x += 2) {
        const weave = ((x + y) % 4 === 0 ? 18 : -16) + Math.sin(x * 0.7) * 6;
        const v = Math.max(0, Math.min(255, 128 + weave));
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 10);
  return tex;
}

/**
 * Samples the dominant opaque fabric color from the center torso region of an image.
 */
export function sampleGarmentColor(img: HTMLImageElement): THREE.Color {
  try {
    const canvas = document.createElement("canvas");
    canvas.width = 48;
    canvas.height = 48;
    const ctx = canvas.getContext("2d");
    if (!ctx) return new THREE.Color(0x1c1c1c);

    ctx.drawImage(img, 0, 0, 48, 48);
    const data = ctx.getImageData(16, 14, 16, 20).data;
    let r = 0;
    let g = 0;
    let b = 0;
    let count = 0;

    for (let i = 0; i < data.length; i += 4) {
      if (data[i + 3] > 210) {
        r += data[i];
        g += data[i + 1];
        b += data[i + 2];
        count++;
      }
    }

    if (count === 0) return new THREE.Color(0x1c1c1c);
    const color = new THREE.Color();
    color.setRGB(
      r / count / 255,
      g / count / 255,
      b / count / 255,
      THREE.SRGBColorSpace,
    );
    return color;
  } catch {
    return new THREE.Color(0x1c1c1c);
  }
}

/**
 * Loads an image with CORS support and samples its dominant garment fabric color.
 */
export function sampleColorFromUrl(
  url: string,
  onColor: (color: THREE.Color) => void,
): void {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    onColor(sampleGarmentColor(img));
  };
  img.src = url;
}

/**
 * Strips embedded lights from a GLB scene, enables DoubleSide + shadows,
 * scales to targetHeight, and aligns the top collar below the hanger.
 */
export function normalizeGlbScene(
  sceneRoot: THREE.Group,
  targetHeight = 1.62,
  collarOffsetY = 0.23,
): THREE.Group {
  const lightsToRemove: THREE.Object3D[] = [];
  sceneRoot.traverse((obj) => {
    if (obj instanceof THREE.Light) {
      obj.intensity = 0;
      lightsToRemove.push(obj);
    } else if (obj instanceof THREE.Mesh) {
      obj.castShadow = true;
      obj.receiveShadow = true;
      if (obj.material instanceof THREE.Material) {
        obj.material.side = THREE.DoubleSide;
      }
    }
  });
  for (const light of lightsToRemove) {
    light.removeFromParent();
  }

  const box = new THREE.Box3().setFromObject(sceneRoot);
  const size = new THREE.Vector3();
  box.getSize(size);

  const scaleFactor = size.y > 0 ? targetHeight / size.y : 1;
  sceneRoot.scale.setScalar(scaleFactor);

  const scaledBox = new THREE.Box3().setFromObject(sceneRoot);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  sceneRoot.position.x -= scaledCenter.x;
  sceneRoot.position.z -= scaledCenter.z;
  sceneRoot.position.y -= scaledBox.max.y + collarOffsetY;

  // Bake continuous planar UVs once on the shared template geometry (zero per-rig cloning)
  const localCenterZ = applyContinuousGarmentUvs(sceneRoot, {
    cloneGeometry: false,
  });
  sceneRoot.userData.localCenterZ = localCenterZ;

  // Store local-space vertical span across all meshes so vertex wind shaders stay scale-independent
  let localMinY = Infinity;
  let localMaxY = -Infinity;
  sceneRoot.traverse((obj) => {
    if (!(obj instanceof THREE.Mesh) || !obj.geometry) return;
    if (!obj.geometry.boundingBox) {
      obj.geometry.computeBoundingBox();
    }
    if (obj.geometry.boundingBox) {
      localMinY = Math.min(localMinY, obj.geometry.boundingBox.min.y);
      localMaxY = Math.max(localMaxY, obj.geometry.boundingBox.max.y);
    }
  });
  sceneRoot.userData.localMinY = Number.isFinite(localMinY) ? localMinY : -0.8;
  sceneRoot.userData.localMaxY = Number.isFinite(localMaxY) ? localMaxY : 0.8;

  return sceneRoot;
}

/**
 * Loads and caches the single default 3D garment template once per session.
 * All API-fetched products reuse this shared GPU geometry with their own sampled fabric color.
 */
export function getCachedGlbTemplate(): Promise<THREE.Group> {
  if (!cachedTemplatePromise) {
    const loader = new GLTFLoader();
    cachedTemplatePromise = new Promise<THREE.Group>((resolve, reject) => {
      loader.load(
        DEFAULT_GARMENT_GLB_SRC,
        (gltf) => {
          resolve(normalizeGlbScene(gltf.scene));
        },
        undefined,
        (err) => {
          cachedTemplatePromise = null;
          reject(err);
        },
      );
    });
  }
  return cachedTemplatePromise;
}

