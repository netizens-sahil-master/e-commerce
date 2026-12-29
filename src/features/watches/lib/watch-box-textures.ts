import * as THREE from "three";

export interface PbrTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

/**
 * Draws organic mottled chestnut leather tonal variation + fine pebble grain
 * matching a luxury hand-burnished calfskin collector's box.
 */
function paintBurnishedLeather(
  cCtx: CanvasRenderingContext2D,
  bCtx: CanvasRenderingContext2D | null,
  w: number,
  h: number,
  seedInit: number,
) {
  const grad = cCtx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, "#6f4027");
  grad.addColorStop(0.35, "#5c331e");
  grad.addColorStop(0.7, "#693b23");
  grad.addColorStop(1, "#4a2716");
  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 0, w, h);

  if (bCtx) {
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, w, h);
  }

  let seed = seedInit;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  // Large soft mottled cloud patches (real burnished leather patina!)
  for (let i = 0; i < 110; i++) {
    const cx = rand() * w;
    const cy = rand() * h;
    const rad = 36 + rand() * 88;
    const light = rand() > 0.45;
    const pGrad = cCtx.createRadialGradient(cx, cy, 4, cx, cy, rad);
    pGrad.addColorStop(
      0,
      light ? "rgba(148, 92, 54, 0.14)" : "rgba(44, 21, 10, 0.16)",
    );
    pGrad.addColorStop(1, "rgba(0,0,0,0)");
    cCtx.fillStyle = pGrad;
    cCtx.beginPath();
    cCtx.arc(cx, cy, rad, 0, Math.PI * 2);
    cCtx.fill();
  }

  // Fine calfskin pebble grain
  const dotCount = Math.round((w * h) / 24);
  for (let i = 0; i < dotCount; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 0.8 + rand() * 1.9;
    const tone = Math.floor((rand() - 0.5) * 34);
    const cr = Math.max(0, Math.min(255, 98 + tone));
    const cg = Math.max(0, Math.min(255, 56 + Math.floor(tone * 0.65)));
    const cb = Math.max(0, Math.min(255, 34 + Math.floor(tone * 0.45)));
    cCtx.fillStyle = `rgba(${cr},${cg},${cb},0.28)`;
    cCtx.beginPath();
    cCtx.arc(x, y, r, 0, Math.PI * 2);
    cCtx.fill();

    if (bCtx) {
      const bv = Math.max(0, Math.min(255, 128 + tone * 2.5));
      bCtx.fillStyle = `rgba(${bv},${bv},${bv},0.48)`;
      bCtx.beginPath();
      bCtx.arc(x, y, r, 0, Math.PI * 2);
      bCtx.fill();
    }
  }
}

/**
 * Generates perimeter-stitched mottled chestnut leather PBR textures
 * for the front and side walls of the collector's watch box.
 */
export function createLeatherTextures(): PbrTexturePair {
  const w = 1024;
  const h = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = w;
  colorCanvas.height = h;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx) {
    paintBurnishedLeather(cCtx, bCtx, w, h, 1337);

    // Subtle inset debossed panel crease
    cCtx.strokeStyle = "rgba(32, 16, 8, 0.52)";
    cCtx.lineWidth = 3;
    cCtx.strokeRect(12, 12, w - 24, h - 24);

    // Crisp warm-cream perimeter saddle stitch on all 4 edges
    cCtx.strokeStyle = "rgba(232, 214, 186, 0.72)";
    cCtx.lineWidth = 2.6;
    cCtx.setLineDash([11, 8]);
    cCtx.strokeRect(26, 26, w - 52, h - 52);
    cCtx.setLineDash([]);

    // Soft top highlight rim
    const topHi = cCtx.createLinearGradient(0, 0, 0, 22);
    topHi.addColorStop(0, "rgba(255, 222, 192, 0.14)");
    topHi.addColorStop(1, "rgba(255, 222, 192, 0)");
    cCtx.fillStyle = topHi;
    cCtx.fillRect(0, 0, w, 22);
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.needsUpdate = true;

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.needsUpdate = true;

  return { map, bumpMap };
}

/**
 * Generates the embossed burnished chestnut leather top-lid texture
 * matching the reference: perimeter cream saddle stitching + centered antique gold foil.
 */
export function createLidTopTexture(): THREE.CanvasTexture {
  const w = 1024;
  const h = 512;
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    paintBurnishedLeather(ctx, null, w, h, 9001);

    // Outer blind-debossed edge crease
    ctx.strokeStyle = "rgba(32, 16, 8, 0.48)";
    ctx.lineWidth = 3;
    ctx.strokeRect(14, 14, w - 28, h - 28);

    // Clean full-perimeter cream saddle stitch
    ctx.strokeStyle = "rgba(234, 217, 190, 0.76)";
    ctx.lineWidth = 2.8;
    ctx.setLineDash([12, 9]);
    ctx.strokeRect(30, 30, w - 60, h - 60);
    ctx.setLineDash([]);

    // Subtle antique gold foil embossed wordmark
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    // Tiny soft shadow under foil for realistic deboss feel
    ctx.fillStyle = "rgba(32, 16, 8, 0.45)";
    ctx.font = "600 94px Georgia, serif";
    ctx.fillText("OMNI", w / 2, h / 2 - 18 + 2);

    ctx.fillStyle = "#d9bc82";
    ctx.font = "600 94px Georgia, serif";
    ctx.fillText("OMNI", w / 2, h / 2 - 18);

    ctx.fillStyle = "rgba(217, 188, 130, 0.85)";
    ctx.font = "500 21px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("FINE TIMEPIECES  ·  COLLECTOR EDITION", w / 2, h / 2 + 46);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Generates soft velvet suede PBR textures for tray bays and watch bolsters.
 */
export function createSuedeTextures(hexBase = "#ded4c5"): PbrTexturePair {
  const size = 256;
  const colorCanvas = document.createElement("canvas");
  colorCanvas.width = size;
  colorCanvas.height = size;
  const cCtx = colorCanvas.getContext("2d");

  const bumpCanvas = document.createElement("canvas");
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext("2d");

  if (cCtx && bCtx) {
    cCtx.fillStyle = hexBase;
    cCtx.fillRect(0, 0, size, size);
    bCtx.fillStyle = "#808080";
    bCtx.fillRect(0, 0, size, size);

    const baseColor = new THREE.Color(hexBase);
    const br = Math.round(baseColor.r * 255);
    const bg = Math.round(baseColor.g * 255);
    const bb = Math.round(baseColor.b * 255);

    let seed = 4201;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < 5000; i++) {
      const x = rand() * size;
      const y = rand() * size;
      const delta = Math.floor((rand() - 0.5) * 18);
      cCtx.fillStyle = `rgba(${Math.max(0, Math.min(255, br + delta))},${Math.max(0, Math.min(255, bg + delta))},${Math.max(0, Math.min(255, bb + delta))},0.38)`;
      cCtx.fillRect(x, y, 2, 2);

      const bv = Math.max(0, Math.min(255, 128 + delta * 3));
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x, y, 2, 2);
    }
  }

  const map = new THREE.CanvasTexture(colorCanvas);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;
  map.repeat.set(2, 2);

  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(2, 2);

  return { map, bumpMap };
}

/**
 * Generates a soft feathered contact shadow texture for grounding the box and watches.
 */
export function createSoftShadowTexture(opacity = 0.28): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 128;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createRadialGradient(128, 64, 18, 128, 64, 118);
    grad.addColorStop(0, `rgba(22, 18, 14, ${opacity})`);
    grad.addColorStop(0.55, `rgba(22, 18, 14, ${opacity * 0.42})`);
    grad.addColorStop(1, "rgba(22, 18, 14, 0)");
    ctx.fillStyle = grad;
    ctx.scale(1, 0.5);
    ctx.fillRect(0, 0, 256, 256);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

/**
 * Loads a studio watch image and cleanly removes BOTH white studio backdrop
 * AND faint light-grey ground shadow puddles via border-seeded flood-fill + feathering.
 */
export function loadWatchPlaneTexture(src: string): Promise<THREE.CanvasTexture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const maxDim = 640;
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));

      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        canvas.width = 0;
        canvas.height = 0;
        reject(new Error("2D context unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, w, h);

      const imgData = ctx.getImageData(0, 0, w, h);
      const data = imgData.data;

      const isAlreadyTransparent = data[3] < 20 && data[(w - 1) * 4 + 3] < 20;

      if (!isAlreadyTransparent) {
        const totalPixels = w * h;
        const visited = new Uint8Array(totalPixels);
        const queue = new Int32Array(totalPixels);
        let head = 0;
        let tail = 0;

        const isBackdrop = (idx: number) => {
          const offset = idx * 4;
          const r = data[offset];
          const g = data[offset + 1];
          const b = data[offset + 2];
          const a = data[offset + 3];
          if (a < 20) return true;
          const max = r > g ? (r > b ? r : b) : g > b ? g : b;
          const min = r < g ? (r < b ? r : b) : g < b ? g : b;
          const sat = max - min;
          const lum = (r + g + b) / 3;
          return (min > 205 && sat < 20) || (lum > 192 && sat < 14);
        };

        const pushIfBg = (x: number, y: number) => {
          const idx = y * w + x;
          if (visited[idx]) return;
          if (isBackdrop(idx)) {
            visited[idx] = 1;
            queue[tail++] = idx;
          }
        };

        for (let x = 0; x < w; x++) {
          pushIfBg(x, 0);
          pushIfBg(x, h - 1);
        }
        for (let y = 0; y < h; y++) {
          pushIfBg(0, y);
          pushIfBg(w - 1, y);
        }

        while (head < tail) {
          const idx = queue[head++];
          data[idx * 4 + 3] = 0;
          const x = idx % w;
          const y = (idx - x) / w;
          if (x > 0) pushIfBg(x - 1, y);
          if (x < w - 1) pushIfBg(x + 1, y);
          if (y > 0) pushIfBg(x, y - 1);
          if (y < h - 1) pushIfBg(x, y + 1);
        }

        for (let y = 1; y < h - 1; y++) {
          for (let x = 1; x < w - 1; x++) {
            const idx = y * w + x;
            const offset = idx * 4;
            const a = data[offset + 3];
            if (a === 0) continue;
            const adjBg =
              data[(idx - 1) * 4 + 3] === 0 ||
              data[(idx + 1) * 4 + 3] === 0 ||
              data[(idx - w) * 4 + 3] === 0 ||
              data[(idx + w) * 4 + 3] === 0;
            if (adjBg) {
              const lum = (data[offset] + data[offset + 1] + data[offset + 2]) / 3;
              data[offset + 3] = Math.round(a * (lum > 180 ? 0.45 : 0.85));
            }
          }
        }

        ctx.putImageData(imgData, 0, 0);
      }

      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
      resolve(tex);
    };
    img.onerror = () => reject(new Error(`Failed to load watch texture: ${src}`));
    img.src = src;
  });
}
