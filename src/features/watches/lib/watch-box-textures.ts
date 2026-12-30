import * as THREE from "three";

export interface PbrTexturePair {
  map: THREE.CanvasTexture;
  bumpMap: THREE.CanvasTexture;
}

function createSeededRandom(seedInit: number): () => number {
  let seed = seedInit;
  return () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };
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

  const rand = createSeededRandom(seedInit);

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

  // Fine calfskin pebble grain written directly to ImageData (avoids tens of thousands of arc()/fill() calls)
  const colorImg = cCtx.getImageData(0, 0, w, h);
  const cData = colorImg.data;
  const bumpImg = bCtx ? bCtx.getImageData(0, 0, w, h) : null;
  const bData = bumpImg ? bumpImg.data : null;

  for (let i = 0; i < cData.length; i += 4) {
    const tone = ((rand() - 0.5) * 28) | 0;
    // Uint8ClampedArray natively clamps channel writes to [0, 255].
    cData[i] = cData[i] + tone;
    cData[i + 1] = cData[i + 1] + ((tone * 2) >> 2);
    cData[i + 2] = cData[i + 2] + (tone >> 1);

    if (bData) {
      const bv = 128 + ((tone * 5) >> 1);
      bData[i] = bv;
      bData[i + 1] = bv;
      bData[i + 2] = bv;
    }
  }
  cCtx.putImageData(colorImg, 0, 0);
  if (bCtx && bumpImg) {
    bCtx.putImageData(bumpImg, 0, 0);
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

    const rand = createSeededRandom(4201);

    // Write suede velvet nap directly to ImageData (avoids 10,000+ fillRect calls per texture)
    const colorImg = cCtx.createImageData(size, size);
    const cData = colorImg.data;
    const bumpImg = bCtx.createImageData(size, size);
    const bData = bumpImg.data;

    for (let i = 0; i < cData.length; i += 4) {
      const delta = ((rand() - 0.5) * 18) | 0;
      // Uint8ClampedArray natively clamps channel writes to [0, 255].
      cData[i] = br + delta;
      cData[i + 1] = bg + delta;
      cData[i + 2] = bb + delta;
      cData[i + 3] = 255;

      const bv = 128 + delta * 3;
      bData[i] = bv;
      bData[i + 1] = bv;
      bData[i + 2] = bv;
      bData[i + 3] = 255;
    }
    cCtx.putImageData(colorImg, 0, 0);
    bCtx.putImageData(bumpImg, 0, 0);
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
