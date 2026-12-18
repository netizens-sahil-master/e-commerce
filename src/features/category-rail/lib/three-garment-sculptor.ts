import * as THREE from "three";
import { getCachedGlbTemplate } from "./three-garment.utils";

export interface TexturedGlbGarmentResult {
  createMeshGroup: (materialOverride?: THREE.Material) => THREE.Group;
  material: THREE.MeshStandardMaterial;
  dispose: () => void;
}

interface ImageAnalysis {
  /** 2-tile canvas: left half = Front, right half = synthesized Back */
  atlasCanvas: HTMLCanvasElement;
  bounds: {
    minU: number;
    maxU: number;
    minV: number;
    maxV: number;
  };
  richness: number;
}

const garmentCache = new Map<string, Promise<TexturedGlbGarmentResult>>();

/**
 * Loads an image with CORS support for canvas pixel processing and Three.js texturing.
 */
function loadImageElement(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

/**
 * Analyzes image alpha bounds, bleeds opaque edge colors into transparent pixels,
 * and synthesizes a clean Back-of-Garment tile (without front lapels, buttons, plackets,
 * pockets, or chest graphics) into a 2-tile Front|Back atlas canvas.
 */
function analyzeAndBuildFrontBackAtlas(img: HTMLImageElement): ImageAnalysis {
  const maxDim = 640;
  const aspect =
    img.naturalWidth > 0 && img.naturalHeight > 0
      ? img.naturalWidth / img.naturalHeight
      : 0.75;

  const width =
    aspect >= 1 ? maxDim : Math.max(128, Math.round(maxDim * aspect));
  const height =
    aspect >= 1 ? Math.max(128, Math.round(maxDim / aspect)) : maxDim;

  const frontCanvas = document.createElement("canvas");
  frontCanvas.width = width;
  frontCanvas.height = height;
  const fCtx = frontCanvas.getContext("2d", { willReadFrequently: true });
  if (!fCtx) {
    throw new Error("2D canvas context unavailable for garment analysis.");
  }

  fCtx.drawImage(img, 0, 0, width, height);
  const frontImgData = fCtx.getImageData(0, 0, width, height);
  const { data } = frontImgData;

  let minX = width;
  let maxX = 0;
  let minY = height;
  let maxY = 0;

  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let satSum = 0;
  let lumSqSum = 0;
  let lumSum = 0;
  let count = 0;

  const opaque = new Uint8Array(width * height);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const pIdx = y * width + x;
      const idx = pIdx * 4;
      const a = data[idx + 3];
      if (a > 180) {
        opaque[pIdx] = 1;
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;

        const r = data[idx] / 255;
        const g = data[idx + 1] / 255;
        const b = data[idx + 2] / 255;
        const maxC = Math.max(r, g, b);
        const minC = Math.min(r, g, b);
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        const sat = maxC > 0 ? (maxC - minC) / maxC : 0;

        rSum += r;
        gSum += g;
        bSum += b;
        satSum += sat;
        lumSum += lum;
        lumSqSum += lum * lum;
        count++;
      }
    }
  }

  if (count === 0) {
    minX = 0;
    maxX = width - 1;
    minY = 0;
    maxY = height - 1;
  }

  const avgRByte = count > 0 ? Math.round((rSum / count) * 255) : 60;
  const avgGByte = count > 0 ? Math.round((gSum / count) * 255) : 60;
  const avgBByte = count > 0 ? Math.round((bSum / count) * 255) : 60;

  for (let y = 0; y < height; y++) {
    let firstOpaqueX = -1;
    let lastOpaqueX = -1;
    for (let x = 0; x < width; x++) {
      if (opaque[y * width + x]) {
        if (firstOpaqueX === -1) firstOpaqueX = x;
        lastOpaqueX = x;
      }
    }

    if (firstOpaqueX === -1) {
      for (let x = 0; x < width; x++) {
        const idx = (y * width + x) * 4;
        data[idx] = avgRByte;
        data[idx + 1] = avgGByte;
        data[idx + 2] = avgBByte;
        data[idx + 3] = 255;
      }
      continue;
    }

    const leftIdx = (y * width + firstOpaqueX) * 4;
    for (let x = 0; x < firstOpaqueX; x++) {
      const idx = (y * width + x) * 4;
      data[idx] = data[leftIdx];
      data[idx + 1] = data[leftIdx + 1];
      data[idx + 2] = data[leftIdx + 2];
      data[idx + 3] = 255;
    }

    const rightIdx = (y * width + lastOpaqueX) * 4;
    for (let x = lastOpaqueX + 1; x < width; x++) {
      const idx = (y * width + x) * 4;
      data[idx] = data[rightIdx];
      data[idx + 1] = data[rightIdx + 1];
      data[idx + 2] = data[rightIdx + 2];
      data[idx + 3] = 255;
    }

    let lastValidIdx = leftIdx;
    for (let x = firstOpaqueX; x <= lastOpaqueX; x++) {
      const pIdx = y * width + x;
      const idx = pIdx * 4;
      if (opaque[pIdx]) {
        lastValidIdx = idx;
      } else {
        data[idx] = data[lastValidIdx];
        data[idx + 1] = data[lastValidIdx + 1];
        data[idx + 2] = data[lastValidIdx + 2];
        data[idx + 3] = 255;
      }
    }
  }

  fCtx.putImageData(frontImgData, 0, 0);

  // Synthesize Back-of-Garment tile by replacing the center front zone
  // (lapels, V-neck opening, button placket, chest prints, kangaroo pockets)
  // with clean mirrored fabric sampled from the side torso panels of each row.
  const backImgData = new ImageData(
    new Uint8ClampedArray(data),
    width,
    height,
  );
  const bData = backImgData.data;

  const garmentW = Math.max(20, maxX - minX);
  const garmentH = Math.max(20, maxY - minY);
  const centerX = (minX + maxX) * 0.5;

  for (let y = 0; y < height; y++) {
    const ny = (y - minY) / garmentH;
    const replaceHalfW =
      ny < 0.14
        ? garmentW * 0.15
        : ny < 0.55
          ? garmentW * 0.22
          : garmentW * 0.18;

    const blendBand = Math.max(6, Math.round(garmentW * 0.06));
    const leftEdge = Math.max(0, Math.round(centerX - replaceHalfW));
    const rightEdge = Math.min(width - 1, Math.round(centerX + replaceHalfW));

    const sampleLeftStart = Math.max(0, leftEdge - Math.round(garmentW * 0.12));
    const sampleLeftLen = Math.max(4, leftEdge - sampleLeftStart);
    const sampleRightEnd = Math.min(
      width - 1,
      rightEdge + Math.round(garmentW * 0.12),
    );
    const sampleRightLen = Math.max(4, sampleRightEnd - rightEdge);

    for (let x = leftEdge; x <= rightEdge; x++) {
      const dstIdx = (y * width + x) * 4;
      const distFromCenter = x - centerX;
      const isLeftHalf = distFromCenter <= 0;

      const srcX = isLeftHalf
        ? sampleLeftStart +
          (((leftEdge - x) % sampleLeftLen) + sampleLeftLen) % sampleLeftLen
        : sampleRightEnd -
          (((x - rightEdge) % sampleRightLen) + sampleRightLen) %
            sampleRightLen;
      const srcIdx = (y * width + Math.max(0, Math.min(width - 1, srcX))) * 4;

      const edgeDist = Math.min(x - leftEdge, rightEdge - x);
      const alpha = Math.min(1, edgeDist / blendBand);
      const seamShade = Math.abs(distFromCenter) < 1.2 ? 0.93 : 1.0;

      bData[dstIdx] = Math.round(
        (data[dstIdx] * (1 - alpha) + data[srcIdx] * alpha) * seamShade,
      );
      bData[dstIdx + 1] = Math.round(
        (data[dstIdx + 1] * (1 - alpha) + data[srcIdx + 1] * alpha) * seamShade,
      );
      bData[dstIdx + 2] = Math.round(
        (data[dstIdx + 2] * (1 - alpha) + data[srcIdx + 2] * alpha) * seamShade,
      );
      bData[dstIdx + 3] = 255;
    }

    if (Math.abs(ny - 0.16) < 0.005) {
      for (let x = leftEdge; x <= rightEdge; x++) {
        const dstIdx = (y * width + x) * 4;
        bData[dstIdx] = Math.round(bData[dstIdx] * 0.95);
        bData[dstIdx + 1] = Math.round(bData[dstIdx + 1] * 0.95);
        bData[dstIdx + 2] = Math.round(bData[dstIdx + 2] * 0.95);
      }
    }
  }

  const atlasCanvas = document.createElement("canvas");
  atlasCanvas.width = width * 2;
  atlasCanvas.height = height;
  const aCtx = atlasCanvas.getContext("2d");
  if (!aCtx) {
    throw new Error("2D canvas context unavailable for atlas.");
  }
  aCtx.putImageData(frontImgData, 0, 0);
  aCtx.putImageData(backImgData, width, 0);

  const avgSat = count > 0 ? satSum / count : 0.1;
  const avgLum = count > 0 ? lumSum / count : 0.25;
  const lumVariance =
    count > 0 ? Math.max(0, lumSqSum / count - avgLum * avgLum) : 0;

  const richness = Math.min(1, avgSat * 0.65 + Math.sqrt(lumVariance) * 1.6);

  return {
    atlasCanvas,
    bounds: {
      minU: Math.max(0, minX / width),
      maxU: Math.min(1, maxX / width),
      minV: Math.max(0, minY / height),
      maxV: Math.min(1, maxY / height),
    },
    richness,
  };
}

/**
 * Generates a grayscale bump texture from the 2-tile Front|Back atlas.
 */
function createBumpMapFromAtlas(analysis: ImageAnalysis): THREE.DataTexture {
  const { atlasCanvas } = analysis;
  const w = atlasCanvas.width;
  const h = atlasCanvas.height;
  const ctx = atlasCanvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) {
    throw new Error("2D canvas context unavailable for bump map.");
  }
  const src = ctx.getImageData(0, 0, w, h).data;
  const pixelCount = w * h;
  const bumpData = new Uint8Array(pixelCount * 4);

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const p = i * 4;
      const lum =
        (0.2126 * src[p] + 0.7152 * src[p + 1] + 0.0722 * src[p + 2]) / 255;
      const weave = Math.sin(x * 1.35 + y * 0.45) * Math.cos(y * 1.35) * 0.08;
      const val = Math.max(
        0,
        Math.min(255, Math.round((lum * 0.85 + 0.1 + weave) * 255)),
      );

      bumpData[p] = val;
      bumpData[p + 1] = val;
      bumpData[p + 2] = val;
      bumpData[p + 3] = 255;
    }
  }

  const tex = new THREE.DataTexture(bumpData, w, h, THREE.RGBAFormat);
  tex.flipY = true;
  tex.wrapS = THREE.ClampToEdgeWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.minFilter = THREE.LinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Projects Front|Back 2-tile UVs per triangle onto the unmodified normalized GLB mesh
 * so Front faces show the front design and Back faces show the clean synthesized back.
 */
function projectGarmentUvsOntoGlb(
  glbClone: THREE.Group,
  bounds: ImageAnalysis["bounds"],
  material: THREE.Material,
): void {
  glbClone.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(glbClone);
  const size = new THREE.Vector3();
  box.getSize(size);

  const safeW = size.x > 0 ? size.x : 1;
  const safeH = size.y > 0 ? size.y : 1;
  const centerZ = (box.min.z + box.max.z) * 0.5;
  const uSpan = Math.max(0.05, bounds.maxU - bounds.minU);
  const vSpan = Math.max(0.05, bounds.maxV - bounds.minV);

  const vA = new THREE.Vector3();
  const vB = new THREE.Vector3();
  const vC = new THREE.Vector3();

  glbClone.traverse((obj) => {
    if (obj instanceof THREE.Mesh && obj.geometry) {
      const indexedGeo = obj.geometry.clone() as THREE.BufferGeometry;
      if (!indexedGeo.attributes.normal) {
        indexedGeo.computeVertexNormals();
      }
      const finalGeo = indexedGeo.index ? indexedGeo.toNonIndexed() : indexedGeo;
      if (finalGeo !== indexedGeo) indexedGeo.dispose();

      const posAttr = finalGeo.attributes.position;
      if (posAttr) {
        const uvs = new Float32Array(posAttr.count * 2);

        for (let i = 0; i < posAttr.count; i += 3) {
          vA.fromBufferAttribute(posAttr, i).applyMatrix4(obj.matrixWorld);
          vB.fromBufferAttribute(posAttr, i + 1).applyMatrix4(obj.matrixWorld);
          vC.fromBufferAttribute(posAttr, i + 2).applyMatrix4(obj.matrixWorld);

          const triCenterZ = (vA.z + vB.z + vC.z) / 3;
          const isBack = triCenterZ < centerZ;
          const tileOffsetU = isBack ? 0.5 : 0.0;

          const verts = [vA, vB, vC];
          for (let k = 0; k < 3; k++) {
            const v = verts[k];
            const normX = Math.max(0, Math.min(1, (v.x - box.min.x) / safeW));
            const normY = Math.max(0, Math.min(1, (v.y - box.min.y) / safeH));
            const mappedX = isBack ? 1 - normX : normX;

            uvs[(i + k) * 2] = tileOffsetU + (bounds.minU + mappedX * uSpan) * 0.5;
            uvs[(i + k) * 2 + 1] = 1 - bounds.maxV + normY * vSpan;
          }
        }

        finalGeo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
      }
      obj.geometry = finalGeo;
      obj.material = material;
      obj.castShadow = true;
      obj.receiveShadow = true;
    }
  });
}

/**
 * Builds (and caches by imageUrl) a full, closed, volumetric 3D garment
 * with distinct Front & Back textures on the unmodified 3D GLB mesh.
 */
export function getTexturedGlbGarment(
  imageUrl: string,
): Promise<TexturedGlbGarmentResult> {
  const existing = garmentCache.get(imageUrl);
  if (existing) return existing;

  const promise = (async (): Promise<TexturedGlbGarmentResult> => {
    const [img, template] = await Promise.all([
      loadImageElement(imageUrl),
      getCachedGlbTemplate(),
    ]);

    const analysis = analyzeAndBuildFrontBackAtlas(img);
    const bumpMap = createBumpMapFromAtlas(analysis);

    const colorTex = new THREE.CanvasTexture(analysis.atlasCanvas);
    colorTex.colorSpace = THREE.SRGBColorSpace;
    colorTex.anisotropy = 4;
    colorTex.needsUpdate = true;

    const material = new THREE.MeshStandardMaterial({
      map: colorTex,
      bumpMap,
      bumpScale: 0.015 + analysis.richness * 0.01,
      roughness: 0.78 - analysis.richness * 0.14,
      metalness: 0.04 + analysis.richness * 0.08,
      envMapIntensity: 0.25 + analysis.richness * 0.15,
      side: THREE.DoubleSide,
      transparent: false,
      depthWrite: true,
      opacity: 1,
    });

    const createMeshGroup = (materialOverride?: THREE.Material): THREE.Group => {
      const clone = template.clone(true);
      projectGarmentUvsOntoGlb(
        clone,
        analysis.bounds,
        materialOverride ?? material,
      );
      return clone;
    };

    return {
      createMeshGroup,
      material,
      dispose: () => {
        colorTex.dispose();
        bumpMap.dispose();
        material.dispose();
      },
    };
  })().catch((err) => {
    garmentCache.delete(imageUrl);
    throw err;
  });

  garmentCache.set(imageUrl, promise);
  return promise;
}
