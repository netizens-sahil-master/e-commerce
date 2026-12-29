import * as THREE from "three";
import type { WatchFinishPalette } from "@/data/products/watches-products.data";
import { hexToRgb } from "./watch-glb.utils";

/**
 * Exact dial plane coordinates measured from normalized `watch-base.glb`
 * (after `1.56 / maxAxis` normalization and bounding-box centering).
 */
export const WATCH_DIAL_PLACEMENT = {
  centerX: -0.004,
  centerY: 0.136,
  centerZ: 0.4575,
  normalX: -0.0766,
  normalY: 0.2792,
  normalZ: 0.9572,
  /** Offset outward along the dial normal so the crisp dial clears the underlying AI hands completely. */
  normalOffset: 0.068,
  /** Outer radius sized to sit cleanly inside the solid bezel collar. */
  radius: 0.378,
  /** Solid round bezel ring dimensions covering any wavy AI edge. */
  bezelTubeRadius: 0.022,
  /** Open-ended recessed collar extending backward into the case to block side/bottom gaps. */
  skirtHeight: 0.105,
} as const;

const DIAL_TEXTURE_SIZE = 512;
const DIAL_RADIAL_SEGMENTS = 64;
const DIAL_MAX_ANISOTROPY = 4;
const DEFAULT_BRAND_LABEL = "OMNI";
const DEFAULT_DATE_LABEL = "29";
const LIGHT_DIAL_LUM_THRESHOLD = 0.56;
const LUM_WEIGHT_R = 0.299;
const LUM_WEIGHT_G = 0.587;
const LUM_WEIGHT_B = 0.114;
const LOCAL_FACE_NORMAL = new THREE.Vector3(0, 0, 1);
const SCRATCH_DIAL_NORMAL = new THREE.Vector3();

/** Classic luxury watch display pose (10:10:27) framing the wordmark cleanly. */
const HAND_ANGLES_RAD = {
  hour: ((10 + 10 / 60) / 12) * -Math.PI * 2,
  minute: (10 / 60) * -Math.PI * 2,
  second: (27 / 60) * -Math.PI * 2,
} as const;

export interface SharedWatchDialGeometries {
  dialDiscGeo: THREE.CircleGeometry;
  bezelGeo: THREE.TorusGeometry;
  skirtGeo: THREE.CylinderGeometry;
  hourHandGeo: THREE.BoxGeometry;
  minuteHandGeo: THREE.BoxGeometry;
  secondHandGeo: THREE.BoxGeometry;
  pinCapGeo: THREE.CylinderGeometry;
}

export interface WatchDialAssembly {
  group: THREE.Group;
  materials: THREE.Material[];
  textures: THREE.Texture[];
}

function isLightHex(hex: string): boolean {
  const [r, g, b] = hexToRgb(hex);
  return (r * LUM_WEIGHT_R + g * LUM_WEIGHT_G + b * LUM_WEIGHT_B) / 255 >
    LIGHT_DIAL_LUM_THRESHOLD;
}

function adjustHexBrightness(hex: string, factor: number): string {
  const [r, g, b] = hexToRgb(hex);
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  return `rgb(${clamp(r * factor)}, ${clamp(g * factor)}, ${clamp(b * factor)})`;
}

/**
 * Allocates shared lightweight geometries for all watch dial overlays ONCE per WebGL scene.
 */
export function createSharedWatchDialGeometries(): SharedWatchDialGeometries {
  const { radius, bezelTubeRadius, skirtHeight } = WATCH_DIAL_PLACEMENT;

  const dialDiscGeo = new THREE.CircleGeometry(radius, DIAL_RADIAL_SEGMENTS);
  const bezelGeo = new THREE.TorusGeometry(
    radius + bezelTubeRadius * 0.38,
    bezelTubeRadius,
    16,
    DIAL_RADIAL_SEGMENTS,
  );
  // Open-ended collar extending behind the dial into the watch case to seal angled gaps
  const skirtGeo = new THREE.CylinderGeometry(
    radius + bezelTubeRadius * 0.6,
    radius + bezelTubeRadius * 0.85,
    skirtHeight,
    DIAL_RADIAL_SEGMENTS,
    1,
    true,
  );
  skirtGeo.rotateX(Math.PI / 2);

  // Translate hands upward along +Y so rotation pivots precisely from the center pin.
  const hourHandGeo = new THREE.BoxGeometry(0.024, 0.185, 0.007);
  hourHandGeo.translate(0, 0.078, 0);

  const minuteHandGeo = new THREE.BoxGeometry(0.016, 0.26, 0.007);
  minuteHandGeo.translate(0, 0.112, 0);

  const secondHandGeo = new THREE.BoxGeometry(0.006, 0.312, 0.005);
  secondHandGeo.translate(0, 0.105, 0);

  const pinCapGeo = new THREE.CylinderGeometry(0.022, 0.024, 0.015, 20);
  pinCapGeo.rotateX(Math.PI / 2);

  return {
    dialDiscGeo,
    bezelGeo,
    skirtGeo,
    hourHandGeo,
    minuteHandGeo,
    secondHandGeo,
    pinCapGeo,
  };
}

export function disposeSharedWatchDialGeometries(
  geos: SharedWatchDialGeometries,
): void {
  geos.dialDiscGeo.dispose();
  geos.bezelGeo.dispose();
  geos.skirtGeo.dispose();
  geos.hourHandGeo.dispose();
  geos.minuteHandGeo.dispose();
  geos.secondHandGeo.dispose();
  geos.pinCapGeo.dispose();
}

/**
 * Generates a crisp 512x512 sunburst dial texture with fine railroad minute track,
 * applied-style hour batons, recessed bezel vignette, 3 o'clock date window, and wordmark.
 */
function createWatchDialTexture(
  palette: WatchFinishPalette,
  brandLabel = DEFAULT_BRAND_LABEL,
): THREE.CanvasTexture {
  const size = DIAL_TEXTURE_SIZE;
  const half = size / 2;
  const r = half * 0.96;
  const lightDial = isLightHex(palette.dialHex);

  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // 1. Rich sunburst radial enamel base
    const baseGrad = ctx.createRadialGradient(
      half * 0.88,
      half * 0.8,
      size * 0.03,
      half,
      half,
      half,
    );
    baseGrad.addColorStop(
      0,
      adjustHexBrightness(palette.dialHex, lightDial ? 1.05 : 1.32),
    );
    baseGrad.addColorStop(0.68, palette.dialHex);
    baseGrad.addColorStop(
      1,
      adjustHexBrightness(palette.dialHex, lightDial ? 0.82 : 0.56),
    );
    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, size, size);

    // 2. Subtle radial brushed sheen
    ctx.save();
    ctx.translate(half, half);
    const sheenColor = lightDial
      ? "rgba(255, 255, 255, 0.05)"
      : "rgba(255, 255, 255, 0.035)";
    const shadowColor = "rgba(0, 0, 0, 0.03)";
    for (let i = 0; i < 72; i++) {
      ctx.rotate((Math.PI * 2) / 72);
      ctx.fillStyle = i % 2 === 0 ? sheenColor : shadowColor;
      ctx.fillRect(-1.2, 0, 2.4, r);
    }
    ctx.restore();

    const inkColor =
      palette.handsHex ?? (lightDial ? "#1d2126" : "#f2efe7");
    const mutedInk = lightDial
      ? "rgba(28, 30, 34, 0.58)"
      : "rgba(242, 239, 231, 0.62)";
    const accentColor =
      palette.accentHex ?? (lightDial ? "#8c5c2b" : "#c9a45c");

    // 3. Outer precision minute track
    ctx.strokeStyle = mutedInk;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(half, half, r * 0.885, 0, Math.PI * 2);
    ctx.stroke();

    // 4. 60 minute ticks + applied-style metallic hour batons
    for (let i = 0; i < 60; i++) {
      // Leave room at 3 o'clock (i === 15) for the date window
      if (i === 15) continue;

      const angle = (i / 60) * Math.PI * 2 - Math.PI / 2;
      const isHour = i % 5 === 0;
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      if (!isHour) {
        ctx.strokeStyle = mutedInk;
        ctx.lineWidth = 1.7;
        ctx.beginPath();
        ctx.moveTo(half + cos * r * 0.835, half + sin * r * 0.835);
        ctx.lineTo(half + cos * r * 0.878, half + sin * r * 0.878);
        ctx.stroke();
        continue;
      }

      const isTwelve = i === 0;
      const inner = isTwelve ? r * 0.665 : r * 0.7;
      const outer = r * 0.855;
      const batonLen = outer - inner;

      ctx.save();
      ctx.translate(half, half);
      ctx.rotate(angle + Math.PI / 2);

      if (isTwelve) {
        for (const ox of [-8, 8]) {
          ctx.fillStyle = "rgba(0,0,0,0.24)";
          ctx.fillRect(ox - 4.2 + 1.5, -outer + 2, 8.4, batonLen);
          ctx.fillStyle = inkColor;
          ctx.fillRect(ox - 4.2, -outer, 8.4, batonLen);
        }
      } else {
        const w = i % 15 === 0 ? 10.5 : 8;
        ctx.fillStyle = "rgba(0,0,0,0.24)";
        ctx.fillRect(-w / 2 + 1.5, -outer + 2, w, batonLen);
        ctx.fillStyle = inkColor;
        ctx.fillRect(-w / 2, -outer, w, batonLen);
      }
      ctx.restore();
    }

    // 5. Crisp 3 o'clock date aperture
    const dateW = 42;
    const dateH = 30;
    const dateX = half + r * 0.65 - dateW / 2;
    const dateY = half - dateH / 2;
    ctx.fillStyle = "rgba(0, 0, 0, 0.24)";
    ctx.fillRect(dateX - 2, dateY - 2, dateW + 4, dateH + 4);
    ctx.fillStyle = lightDial ? "#faf7f0" : "#f4f1ea";
    ctx.fillRect(dateX, dateY, dateW, dateH);
    ctx.strokeStyle = mutedInk;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(dateX, dateY, dateW, dateH);
    ctx.fillStyle = "#1c1f24";
    ctx.font = "600 18px ui-monospace, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(DEFAULT_DATE_LABEL, dateX + dateW / 2, dateY + dateH / 2 + 1);

    // 6. Refined wordmark and horology micro-copy
    ctx.fillStyle = inkColor;
    ctx.font = "600 32px Georgia, serif";
    ctx.fillText(brandLabel, half, half - r * 0.34);

    ctx.fillStyle = accentColor;
    ctx.font = "600 13px ui-sans-serif, system-ui, sans-serif";
    ctx.fillText("AUTOMATIC", half, half + r * 0.34);

    ctx.fillStyle = mutedInk;
    ctx.font = "500 11px ui-monospace, monospace";
    ctx.fillText("CHRONOMETER", half, half + r * 0.44);

    // 7. Recessed bezel rim shadow so the dial tucks naturally under the watch case
    const rimShadow = ctx.createRadialGradient(
      half,
      half,
      r * 0.72,
      half,
      half,
      half,
    );
    rimShadow.addColorStop(0, "rgba(0, 0, 0, 0)");
    rimShadow.addColorStop(0.76, "rgba(0, 0, 0, 0.14)");
    rimShadow.addColorStop(1, "rgba(0, 0, 0, 0.46)");
    ctx.fillStyle = rimShadow;
    ctx.fillRect(0, 0, size, size);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = DIAL_MAX_ANISOTROPY;
  tex.needsUpdate = true;
  return tex;
}

/**
 * Builds a clean, glare-free watch face assembly (matte dial + real 3D hands + pin cap)
 * oriented flush against the physical bezel plane of normalized `watch-base.glb`.
 */
export function createWatchDialAssembly(
  sharedGeos: SharedWatchDialGeometries,
  palette: WatchFinishPalette,
  revealClipPlane: THREE.Plane,
): WatchDialAssembly {
  const {
    centerX,
    centerY,
    centerZ,
    normalX,
    normalY,
    normalZ,
    normalOffset,
  } = WATCH_DIAL_PLACEMENT;

  const group = new THREE.Group();
  SCRATCH_DIAL_NORMAL.set(normalX, normalY, normalZ).normalize();
  group.position.set(
    centerX + SCRATCH_DIAL_NORMAL.x * normalOffset,
    centerY + SCRATCH_DIAL_NORMAL.y * normalOffset,
    centerZ + SCRATCH_DIAL_NORMAL.z * normalOffset,
  );
  group.quaternion.setFromUnitVectors(LOCAL_FACE_NORMAL, SCRATCH_DIAL_NORMAL);

  const dialTex = createWatchDialTexture(palette);
  const clipPlanes = [revealClipPlane];

  const dialMat = new THREE.MeshStandardMaterial({
    map: dialTex,
    roughness: 0.68,
    metalness: 0.04,
    clippingPlanes: clipPlanes,
  });
  const dialMesh = new THREE.Mesh(sharedGeos.dialDiscGeo, dialMat);
  dialMesh.receiveShadow = true;
  group.add(dialMesh);

  const caseMetalMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.caseHex),
    roughness: 0.24,
    metalness: 0.88,
    clippingPlanes: clipPlanes,
  });

  // Solid circular bezel rim + recessed collar seal any gap against the underlying AI mesh
  const bezelMesh = new THREE.Mesh(sharedGeos.bezelGeo, caseMetalMat);
  bezelMesh.position.z = 0.008;
  bezelMesh.castShadow = true;
  bezelMesh.receiveShadow = true;
  group.add(bezelMesh);

  const skirtMesh = new THREE.Mesh(sharedGeos.skirtGeo, caseMetalMat);
  skirtMesh.position.z = -WATCH_DIAL_PLACEMENT.skirtHeight * 0.42;
  group.add(skirtMesh);

  const lightDial = isLightHex(palette.dialHex);
  const handColor = palette.handsHex ?? (lightDial ? "#1d2126" : "#f2efe7");
  const handMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(handColor),
    roughness: 0.24,
    metalness: lightDial ? 0.6 : 0.88,
    clippingPlanes: clipPlanes,
  });

  const hourHand = new THREE.Mesh(sharedGeos.hourHandGeo, handMat);
  hourHand.position.z = 0.011;
  hourHand.rotation.z = HAND_ANGLES_RAD.hour;
  group.add(hourHand);

  const minuteHand = new THREE.Mesh(sharedGeos.minuteHandGeo, handMat);
  minuteHand.position.z = 0.015;
  minuteHand.rotation.z = HAND_ANGLES_RAD.minute;
  group.add(minuteHand);

  const secondMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(palette.accentHex ?? "#c9a45c"),
    roughness: 0.28,
    metalness: 0.78,
    clippingPlanes: clipPlanes,
  });
  const secondHand = new THREE.Mesh(sharedGeos.secondHandGeo, secondMat);
  secondHand.position.z = 0.019;
  secondHand.rotation.z = HAND_ANGLES_RAD.second;
  group.add(secondHand);

  const pinCap = new THREE.Mesh(sharedGeos.pinCapGeo, caseMetalMat);
  pinCap.position.z = 0.018;
  group.add(pinCap);

  return {
    group,
    materials: [dialMat, caseMetalMat, handMat, secondMat],
    textures: [dialTex],
  };
}

