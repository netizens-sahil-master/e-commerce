"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "motion/react";
import * as THREE from "three";
import type { WatchShowcaseMeta } from "@/data/products/watches-products.data";
import type { Product } from "@/entities/product/model/product.types";
import { getDeviceRenderTier } from "@/shared/lib/device-tier";
import { useReducedMotion } from "@/shared/hooks/useReducedMotion";
import {
  createLeatherTextures,
  createLidTopTexture,
  createSoftShadowTexture,
  createSuedeTextures,
} from "../lib/watch-box-textures";
import {
  createRecoloredWatchBaseColorTexture,
  DEFAULT_WATCH_GLB_SRC,
  getCachedWatchGlbTemplate,
} from "../lib/watch-glb.utils";
import {
  createSharedWatchDialGeometries,
  createWatchDialAssembly,
  disposeSharedWatchDialGeometries,
} from "../lib/watch-dial.utils";
import type { SharedWatchDialGeometries } from "../lib/watch-dial.utils";
import { WatchBoxSkeleton } from "./WatchBoxSkeleton";

export interface WatchSlotEntry {
  product: Product;
  meta: WatchShowcaseMeta;
}

export interface ThreeWatchDisplayBoxProps {
  entries: WatchSlotEntry[];
  activeProductId: string | null;
  batchDirection?: "next" | "prev" | null;
  replayKey?: number;
  onSelect: (productId: string) => void;
  onUnboxComplete?: () => void;
  onAnimatingChange?: (animating: boolean) => void;
}

interface SlotRig {
  productId: string;
  itemGroup: THREE.Group;
  modelGroup: THREE.Group;
  shadowMesh: THREE.Mesh;
  baseY: number;
  baseZ: number;
  restRotX: number;
  focusRotY: number;
  currentLift: number;
  currentZ: number;
  currentRotX: number;
  currentRotY: number;
  currentScale: number;
}

interface SharedBoxScene {
  slotsGroup: THREE.Group;
  rigs: SlotRig[];
  hitTargets: THREE.Object3D[];
  revealClipPlane: THREE.Plane;
  boxGroup: THREE.Group;
  sleeveGroup: THREE.Group;
  sleeveW: number;
  camera: THREE.PerspectiveCamera;
  container: HTMLDivElement;
  getEndY: (w: number) => number;
  getEndZ: (w: number) => number;
  sharedGeos: {
    dividerGeo: THREE.BoxGeometry;
    outerSideBolsterGeo: THREE.ExtrudeGeometry;
    endLipGeo: THREE.ExtrudeGeometry;
    cavityFloorGeo: THREE.ExtrudeGeometry;
    innerCushionGeo: THREE.ExtrudeGeometry;
    watchShadowGeo: THREE.PlaneGeometry;
    hitGeo: THREE.BoxGeometry;
  };
  dialGeos: SharedWatchDialGeometries;
  sharedMats: {
    suedeMat: THREE.MeshStandardMaterial;
    bolsterMat: THREE.MeshStandardMaterial;
    recessMat: THREE.MeshStandardMaterial;
    watchShadowMat: THREE.MeshBasicMaterial;
    hitMat: THREE.MeshBasicMaterial;
  };
  resetHover: () => void;
  requestRender: () => void;
  compileScene: () => void;
}

const BOX_MAX_SLOTS = 4;
const SLOT_WIDTH = 2.02;
const SLOT_GAP = 0.22;
const TRAY_DEPTH = 3.04;
const WALL_THICK = 0.28;
const WALL_H = 0.8;
const TRAY_INNER_W =
  BOX_MAX_SLOTS * SLOT_WIDTH + (BOX_MAX_SLOTS - 1) * SLOT_GAP + 0.56;
const OUTER_W = TRAY_INNER_W + WALL_THICK * 2;
const OUTER_D = TRAY_DEPTH + WALL_THICK * 2;
const SLEEVE_W = OUTER_W + 0.14;
const UNBOX_TIMELINE = {
  /** Max time to hold the closed lid while initial watch GLB/textures attach & compile. */
  maxWarmupWaitSec: 2.2,
  /** Brief top-view beat showing the embossed OMNI lid. */
  topHoldEndSec: 0.25,
  /** Camera arc from flat top view into the angled reveal view. */
  topTiltEndSec: 1.25,
  topTiltDurationSec: 1.0,
  /** Leather sleeve slide-out window and duration (gently overlaps end of tilt). */
  sleeveStartSec: 1.18,
  sleevePhaseEndSec: 2.73,
  sleeveSlideDurationSec: 1.55,
  /** Smooth settle starts as sleeve finishes clearing (no dead pause/snap). */
  finalTiltStartSec: 2.6,
  finalTiltDurationSec: 1.25,
  /** Unlock hover/active tilt just as the camera settles. */
  interactiveReadySec: 3.7,
  totalSec: 3.9,
} as const;
const UNBOX_TOTAL_SEC = UNBOX_TIMELINE.totalSec;

const LID_FADE_START_PROGRESS = 0.78;
const REVEAL_CLIP_CLOSED_MARGIN = 0.5;
const REVEAL_CLIP_SLIDE_MARGIN = 0.05;
const REVEAL_CLIP_OPEN_CONSTANT = 100;

function getLidFadeOpacity(slideProgress: number): number {
  if (slideProgress <= LID_FADE_START_PROGRESS) return 1;
  return Math.max(
    0,
    1 -
      (slideProgress - LID_FADE_START_PROGRESS) /
        (1 - LID_FADE_START_PROGRESS),
  );
}

/**
 * Aligns the world-space clipping plane (`normal = (-1, 0, 0)`, visible where
 * `worldX <= constant`) with the moving sleeve's left edge.
 *
 * Must include `boxGroup.position.x`: when sliding in from the left on PREV,
 * omitting the box offset leaves leftmost watches in the unclipped half-space
 * and lets them poke through the closed leather lid.
 */
function syncRevealClipPlane(
  plane: THREE.Plane,
  boxWorldX: number,
  sleeveLocalX: number,
  sleeveWidth: number,
  margin: number,
): void {
  plane.constant = boxWorldX + sleeveLocalX - sleeveWidth / 2 - margin;
}

/** Shortened closed-box glide + sleeve reveal used on PREV / NEXT batch swaps. */
const QUICK_UNBOX_TIMELINE = {
  /** Horizontal starting offset for the incoming closed box. */
  slideStartOffsetX: 4.2,
  /** Phase 1: closed box glides smoothly into center at hero angle. */
  boxSlideInEndSec: 0.42,
  /** Phase 2: leather sleeve slides open to reveal the new batch. */
  sleeveSlideDurationSec: 1.3,
  sleevePhaseEndSec: 1.72,
  /** Unlock hover/active tilt slightly before full settle. */
  interactiveReadySec: 1.65,
  totalSec: 1.85,
} as const;
const MAX_FRAME_DELTA_SEC = 0.05;
const RIG_SMOOTH_RATE = 7.0;
const RIG_SETTLE_EPSILON = 0.0008;

const SLOT_RIG_POSE = {
  baseY: 0.42,
  baseZ: 0.16,
  restRotX: -0.68,
  hoverRotX: -0.44,
  activeRotX: -0.34,
  hoverLift: 0.12,
  activeLift: 0.18,
  hoverZ: 0.08,
  activeZ: 0.12,
  restScale: 0.88,
  hoverScale: 0.92,
  activeScale: 0.95,
  hoverFocusYawFactor: 0.6,
  maxFocusYaw: 0.18,
  focusYawPerUnitX: 0.06,
  minShadowScale: 0.78,
  shadowLiftShrink: 0.65,
} as const;

function easeInOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

function easeOutCubic(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return 1 - Math.pow(1 - c, 3);
}

/**
 * Interpolates camera Y/Z along a smooth polar orbital arc around (0, 0, 0)
 * instead of a straight chord lerp, preventing awkward zoom-in/out while tilting.
 */
function interpolateCameraArc(
  fromY: number,
  fromZ: number,
  toY: number,
  toZ: number,
  t: number,
): { y: number; z: number } {
  const rFrom = Math.hypot(fromY, fromZ);
  const rTo = Math.hypot(toY, toZ);
  const angleFrom = Math.atan2(fromZ, fromY);
  const angleTo = Math.atan2(toZ, toY);
  const r = rFrom + (rTo - rFrom) * t;
  const angle = angleFrom + (angleTo - angleFrom) * t;
  return {
    y: r * Math.cos(angle),
    z: r * Math.sin(angle),
  };
}

function createRoundedBoxGeometry(
  width: number,
  height: number,
  depth: number,
  radius: number,
): THREE.ExtrudeGeometry {
  const hw = Math.max(0.05, width / 2 - radius);
  const hd = Math.max(0.05, depth / 2 - radius);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hd - radius);
  shape.lineTo(hw, -hd - radius);
  shape.quadraticCurveTo(hw + radius, -hd - radius, hw + radius, -hd);
  shape.lineTo(hw + radius, hd);
  shape.quadraticCurveTo(hw + radius, hd + radius, hw, hd + radius);
  shape.lineTo(-hw, hd + radius);
  shape.quadraticCurveTo(-hw - radius, hd + radius, -hw - radius, hd);
  shape.lineTo(-hw - radius, -hd);
  shape.quadraticCurveTo(-hw - radius, -hd - radius, -hw, -hd - radius);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: Math.min(radius * 0.4, 0.06),
    bevelSize: Math.min(radius * 0.4, 0.06),
    bevelSegments: 4,
    curveSegments: 8,
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

/**
 * Commanding 3D Collector's Watch Display Box with 5-Beat Unboxing Choreography.
 *
 * Lifecycle invariant (05-memory-and-lifecycle.md):
 * - Mount effect (`[]`) creates WebGLRenderer, Scene, Camera, lights, leather box,
 *   sleeve, shared PBR textures/materials/geometries, observers, and RAF loop ONCE.
 * - Data effect (`[entries, batchDirection, prefersReducedMotion]`) swaps ONLY per-slot
 *   rigs inside `slotsGroup` and disposes removed batch materials/textures without
 *   recreating the WebGL context.
 */
export function ThreeWatchDisplayBox({
  entries,
  activeProductId,
  batchDirection = null,
  replayKey = 0,
  onSelect,
  onUnboxComplete,
  onAnimatingChange,
}: ThreeWatchDisplayBoxProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneCtxRef = useRef<SharedBoxScene | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [isReady, setIsReady] = useState(false);

  const activeIdRef = useRef(activeProductId);
  const prefersReducedMotionRef = useRef(prefersReducedMotion);
  const onSelectRef = useRef(onSelect);
  const onUnboxCompleteRef = useRef(onUnboxComplete);
  const onAnimatingChangeRef = useRef(onAnimatingChange);
  const unboxClockRef = useRef<{
    elapsedSec: number;
    notified: boolean;
    warmupStartedMs: number;
    watchesReady: boolean;
  }>({
    elapsedSec: 0,
    notified: false,
    warmupStartedMs: 0,
    watchesReady: false,
  });
  const slideOffsetRef = useRef<number>(0);
  const quickUnboxRef = useRef<{
    active: boolean;
    elapsedSec: number;
    fromX: number;
  }>({ active: false, elapsedSec: 0, fromX: 0 });

  useEffect(() => {
    activeIdRef.current = activeProductId;
    sceneCtxRef.current?.requestRender();
  }, [activeProductId]);

  useEffect(() => {
    prefersReducedMotionRef.current = prefersReducedMotion;
    sceneCtxRef.current?.requestRender();
  }, [prefersReducedMotion]);

  useEffect(() => {
    onSelectRef.current = onSelect;
  }, [onSelect]);

  useEffect(() => {
    onUnboxCompleteRef.current = onUnboxComplete;
  }, [onUnboxComplete]);

  useEffect(() => {
    onAnimatingChangeRef.current = onAnimatingChange;
  }, [onAnimatingChange]);

  // Trigger clean unboxing replay whenever replayKey increments without recreating WebGL
  useEffect(() => {
    if (replayKey === 0) return;
    quickUnboxRef.current.active = false;
    quickUnboxRef.current.elapsedSec = 0;
    slideOffsetRef.current = 0;
    unboxClockRef.current = {
      elapsedSec: prefersReducedMotion ? UNBOX_TOTAL_SEC + 1 : 0,
      notified: prefersReducedMotion,
      warmupStartedMs: performance.now(),
      watchesReady: true,
    };
    if (prefersReducedMotion) {
      onUnboxCompleteRef.current?.();
    }
    sceneCtxRef.current?.requestRender();
  }, [replayKey, prefersReducedMotion]);

  // ── 1. MOUNT EFFECT: create WebGLRenderer, scene, box frame, lights & loop ONCE ──
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Kick off shared GLB download immediately in parallel with WebGL setup
    void getCachedWatchGlbTemplate(DEFAULT_WATCH_GLB_SRC).catch((err) => {
      console.warn(
        `Failed to preload default 3D watch model (${DEFAULT_WATCH_GLB_SRC}):`,
        err,
      );
    });

    let disposed = false;
    const tier = getDeviceRenderTier();

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 480;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(27, width / height, 0.1, 60);
    const getEndZ = (w: number) =>
      w < 640
        ? OUTER_W * 1.15
        : w < 1024
          ? OUTER_W * 0.84
          : Math.max(5.55, OUTER_W * 0.635);
    const getEndY = (w: number) => (w < 640 ? 8.2 : w < 1024 ? 7.0 : 6.15);

    const startY = width < 640 ? 15.5 : width < 1024 ? 12.8 : 11.4;
    const startZ = 0.35;
    const midY = 3.2;
    const midZ = getEndZ(width) * 1.2;

    const reduceAtMount = prefersReducedMotionRef.current;
    camera.position.set(
      0,
      reduceAtMount ? getEndY(width) : startY,
      reduceAtMount ? getEndZ(width) : startZ,
    );
    camera.lookAt(0, 0, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, tier.maxPixelRatio));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    renderer.localClippingEnabled = true;
    renderer.shadowMap.enabled = tier.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const revealClipPlane = new THREE.Plane(new THREE.Vector3(-1, 0, 0), -10);

    // Balanced warm 3-point boutique lighting (shadow map capped at 512x512 per memory rule)
    const ambient = new THREE.AmbientLight("#fff7eb", 0.62);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight("#fffbf5", 1.12);
    keyLight.position.set(3.2, 8.2, 5.4);
    keyLight.castShadow = tier.enableShadows;
    keyLight.shadow.mapSize.set(512, 512);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 26;
    keyLight.shadow.camera.left = -9;
    keyLight.shadow.camera.right = 9;
    keyLight.shadow.camera.top = 7;
    keyLight.shadow.camera.bottom = -7;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const frontBounce = new THREE.DirectionalLight("#f5e6d3", 0.54);
    frontBounce.position.set(0, 2.2, 7.5);
    scene.add(frontBounce);

    const rimLight = new THREE.DirectionalLight("#ffffff", 0.36);
    rimLight.position.set(-5.0, 5.5, -3.5);
    scene.add(rimLight);

    // Shared procedural PBR textures (painted ONCE on mount, never on batch swap)
    const leatherTex = createLeatherTextures();
    const lidTopTex = createLidTopTexture();
    const suedeBayTex = createSuedeTextures("#cdc0ae");
    const bolsterTex = createSuedeTextures("#e2d8c9");
    const recessTex = createSuedeTextures("#2d2722");
    const trayShadowTex = createSoftShadowTexture(0.28);
    const watchShadowTex = createSoftShadowTexture(0.42);

    const leatherMat = new THREE.MeshStandardMaterial({
      map: leatherTex.map,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.028,
      roughness: 0.68,
      metalness: 0.05,
    });

    const lidSideMat = new THREE.MeshStandardMaterial({
      map: leatherTex.map,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.026,
      roughness: 0.66,
      metalness: 0.05,
      transparent: true,
      opacity: 1,
    });

    const lidTopMat = new THREE.MeshStandardMaterial({
      map: lidTopTex,
      bumpMap: leatherTex.bumpMap,
      bumpScale: 0.02,
      roughness: 0.64,
      metalness: 0.06,
      transparent: true,
      opacity: 1,
    });

    const suedeMat = new THREE.MeshStandardMaterial({
      map: suedeBayTex.map,
      bumpMap: suedeBayTex.bumpMap,
      bumpScale: 0.015,
      roughness: 0.95,
      metalness: 0,
    });

    const bolsterMat = new THREE.MeshStandardMaterial({
      map: bolsterTex.map,
      bumpMap: bolsterTex.bumpMap,
      bumpScale: 0.016,
      roughness: 0.96,
      metalness: 0,
    });

    const recessMat = new THREE.MeshStandardMaterial({
      map: recessTex.map,
      bumpMap: recessTex.bumpMap,
      bumpScale: 0.018,
      roughness: 0.98,
      metalness: 0,
    });

    const brassMat = new THREE.MeshStandardMaterial({
      color: "#c8ab7c",
      roughness: 0.28,
      metalness: 0.88,
    });

    const trayShadowMat = new THREE.MeshBasicMaterial({
      map: trayShadowTex,
      transparent: true,
      depthWrite: false,
    });

    const watchShadowMat = new THREE.MeshBasicMaterial({
      map: watchShadowTex,
      transparent: true,
      depthWrite: false,
    });

    const hitMat = new THREE.MeshBasicMaterial({ visible: false });

    const boxGroup = new THREE.Group();
    scene.add(boxGroup);

    const slotsGroup = new THREE.Group();
    boxGroup.add(slotsGroup);

    // Shared slot geometries (reused across all batches)
    const dividerGeo = new THREE.BoxGeometry(
      SLOT_GAP * 0.72,
      0.56,
      TRAY_DEPTH - 0.04,
    );
    const outerSideBolsterGeo = createRoundedBoxGeometry(0.32, 0.34, 2.0, 0.1);
    const endLipGeo = createRoundedBoxGeometry(
      SLOT_WIDTH * 0.82,
      0.3,
      0.28,
      0.09,
    );
    const cavityFloorGeo = createRoundedBoxGeometry(
      SLOT_WIDTH * 0.62,
      0.06,
      1.64,
      0.08,
    );
    const innerCushionGeo = createRoundedBoxGeometry(
      SLOT_WIDTH * 0.56,
      0.24,
      1.5,
      0.12,
    );
    const watchShadowGeo = new THREE.PlaneGeometry(1.24, 0.78);
    const hitGeo = new THREE.BoxGeometry(
      SLOT_WIDTH * 0.96,
      2.1,
      TRAY_DEPTH * 0.88,
    );

    const disposableGeos: THREE.BufferGeometry[] = [
      dividerGeo,
      outerSideBolsterGeo,
      endLipGeo,
      cavityFloorGeo,
      innerCushionGeo,
      watchShadowGeo,
      hitGeo,
    ];
    const disposableMats: THREE.Material[] = [
      leatherMat,
      lidSideMat,
      lidTopMat,
      suedeMat,
      bolsterMat,
      recessMat,
      brassMat,
      trayShadowMat,
      watchShadowMat,
      hitMat,
    ];
    const disposableTex: THREE.Texture[] = [
      leatherTex.map,
      leatherTex.bumpMap,
      lidTopTex,
      suedeBayTex.map,
      suedeBayTex.bumpMap,
      bolsterTex.map,
      bolsterTex.bumpMap,
      recessTex.map,
      recessTex.bumpMap,
      trayShadowTex,
      watchShadowTex,
    ];

    // Grounded soft studio shadow underneath tray
    const trayShadowGeo = new THREE.PlaneGeometry(
      OUTER_W * 1.18,
      OUTER_D * 1.38,
    );
    disposableGeos.push(trayShadowGeo);
    const trayShadow = new THREE.Mesh(trayShadowGeo, trayShadowMat);
    trayShadow.rotation.x = -Math.PI / 2;
    trayShadow.position.set(0, -0.56, 0.22);
    boxGroup.add(trayShadow);

    // Solid bottom slab
    const trayBottomGeo = new THREE.BoxGeometry(OUTER_W, 0.22, OUTER_D);
    disposableGeos.push(trayBottomGeo);
    const trayBottom = new THREE.Mesh(trayBottomGeo, leatherMat);
    trayBottom.position.y = -0.44;
    trayBottom.castShadow = true;
    trayBottom.receiveShadow = true;
    boxGroup.add(trayBottom);

    // Inner suede floor bed
    const suedeFloorGeo = new THREE.BoxGeometry(TRAY_INNER_W, 0.08, TRAY_DEPTH);
    disposableGeos.push(suedeFloorGeo);
    const suedeFloor = new THREE.Mesh(suedeFloorGeo, suedeMat);
    suedeFloor.position.y = -0.3;
    suedeFloor.receiveShadow = true;
    boxGroup.add(suedeFloor);

    // 4 watertight closed leather walls
    const frontBackGeo = new THREE.BoxGeometry(OUTER_W, WALL_H, WALL_THICK);
    const sideWallGeo = new THREE.BoxGeometry(WALL_THICK, WALL_H, OUTER_D);
    disposableGeos.push(frontBackGeo, sideWallGeo);

    const wallCenterY = -0.33 + WALL_H / 2;

    const backWall = new THREE.Mesh(frontBackGeo, leatherMat);
    backWall.position.set(0, wallCenterY, -(TRAY_DEPTH + WALL_THICK) / 2);
    backWall.castShadow = true;
    backWall.receiveShadow = true;
    boxGroup.add(backWall);

    const frontWall = new THREE.Mesh(frontBackGeo, leatherMat);
    frontWall.position.set(0, wallCenterY, (TRAY_DEPTH + WALL_THICK) / 2);
    frontWall.castShadow = true;
    frontWall.receiveShadow = true;
    boxGroup.add(frontWall);

    const leftWall = new THREE.Mesh(sideWallGeo, leatherMat);
    leftWall.position.set(-(TRAY_INNER_W + WALL_THICK) / 2, wallCenterY, 0);
    leftWall.castShadow = true;
    leftWall.receiveShadow = true;
    boxGroup.add(leftWall);

    const rightWall = new THREE.Mesh(sideWallGeo, leatherMat);
    rightWall.position.set((TRAY_INNER_W + WALL_THICK) / 2, wallCenterY, 0);
    rightWall.castShadow = true;
    rightWall.receiveShadow = true;
    boxGroup.add(rightWall);

    // Antique brass ring-pull drawer handle
    const rosetteGeo = new THREE.CylinderGeometry(0.11, 0.13, 0.05, 24);
    rosetteGeo.rotateX(Math.PI / 2);
    const pinGeo = new THREE.CylinderGeometry(0.04, 0.04, 0.1, 16);
    pinGeo.rotateX(Math.PI / 2);
    const ringGeo = new THREE.TorusGeometry(0.16, 0.032, 14, 32);
    disposableGeos.push(rosetteGeo, pinGeo, ringGeo);

    const pullGroup = new THREE.Group();
    pullGroup.position.set(0, wallCenterY, OUTER_D / 2 + 0.025);
    pullGroup.add(new THREE.Mesh(rosetteGeo, brassMat));
    const pin = new THREE.Mesh(pinGeo, brassMat);
    pin.position.z = 0.05;
    pullGroup.add(pin);
    const ring = new THREE.Mesh(ringGeo, brassMat);
    ring.position.set(0, -0.15, 0.08);
    ring.rotation.x = -0.18;
    pullGroup.add(ring);
    boxGroup.add(pullGroup);

    // Outer sliding sleeve
    const sleeveGroup = new THREE.Group();
    const sleeveGap = 0.08;
    const sleeveThick = 0.09;
    const sleeveH = WALL_H + 0.24 + sleeveGap;
    const sleeveD = OUTER_D + sleeveGap * 2;
    const sleeveCenterY = -0.44 + sleeveH / 2;

    const sleeveTopGeo = new THREE.BoxGeometry(
      SLEEVE_W,
      sleeveThick,
      sleeveD + sleeveThick * 2,
    );
    const sleeveSideGeo = new THREE.BoxGeometry(
      SLEEVE_W,
      sleeveH,
      sleeveThick,
    );
    disposableGeos.push(sleeveTopGeo, sleeveSideGeo);

    const sleeveTop = new THREE.Mesh(sleeveTopGeo, [
      lidSideMat,
      lidSideMat,
      lidTopMat,
      lidSideMat,
      lidSideMat,
      lidSideMat,
    ]);
    sleeveTop.position.set(0, sleeveCenterY + sleeveH / 2 - sleeveThick / 2, 0);
    sleeveTop.castShadow = true;
    sleeveTop.receiveShadow = true;
    sleeveGroup.add(sleeveTop);

    const sleeveFront = new THREE.Mesh(sleeveSideGeo, lidSideMat);
    sleeveFront.position.set(0, sleeveCenterY, sleeveD / 2 + sleeveThick / 2);
    sleeveFront.castShadow = true;
    sleeveFront.receiveShadow = true;
    sleeveGroup.add(sleeveFront);

    const sleeveBack = new THREE.Mesh(sleeveSideGeo, lidSideMat);
    sleeveBack.position.set(0, sleeveCenterY, -(sleeveD / 2 + sleeveThick / 2));
    sleeveBack.castShadow = true;
    sleeveBack.receiveShadow = true;
    sleeveGroup.add(sleeveBack);

    sleeveGroup.visible = !reduceAtMount;
    boxGroup.add(sleeveGroup);

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let hoveredId: string | null = null;

    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    let signalledReady = false;
    let lastAnimating = !reduceAtMount;
    let prevFrameMs = performance.now();

    const resetHover = () => {
      if (hoveredId !== null) {
        hoveredId = null;
        renderer.domElement.style.cursor = "default";
        requestRender();
      } else {
        renderer.domElement.style.cursor = "default";
      }
    };

    const requestRender = () => {
      if (disposed || !isInView || !isTabVisible || rafId !== 0) return;
      prevFrameMs = performance.now();
      rafId = requestAnimationFrame(animate);
    };

    const compileScene = () => {
      if (disposed) return;
      renderer.compile(scene, camera);
    };

    const dialGeos = createSharedWatchDialGeometries();

    const sceneCtx: SharedBoxScene = {
      slotsGroup,
      rigs: [],
      hitTargets: [],
      revealClipPlane,
      boxGroup,
      sleeveGroup,
      sleeveW: SLEEVE_W,
      camera,
      container,
      getEndY,
      getEndZ,
      sharedGeos: {
        dividerGeo,
        outerSideBolsterGeo,
        endLipGeo,
        cavityFloorGeo,
        innerCushionGeo,
        watchShadowGeo,
        hitGeo,
      },
      dialGeos,
      sharedMats: {
        suedeMat,
        bolsterMat,
        recessMat,
        watchShadowMat,
        hitMat,
      },
      resetHover,
      requestRender,
      compileScene,
    };
    sceneCtxRef.current = sceneCtx;

    if (reduceAtMount) {
      unboxClockRef.current = {
        elapsedSec: UNBOX_TOTAL_SEC + 1,
        notified: true,
        warmupStartedMs: performance.now(),
        watchesReady: true,
      };
      revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
    } else {
      unboxClockRef.current = {
        elapsedSec: 0,
        notified: false,
        warmupStartedMs: performance.now(),
        watchesReady: false,
      };
      syncRevealClipPlane(
        revealClipPlane,
        boxGroup.position.x,
        0,
        SLEEVE_W,
        REVEAL_CLIP_CLOSED_MARGIN,
      );
    }

    const pickSlotId = (clientX: number, clientY: number): string | null => {
      if (sceneCtx.hitTargets.length === 0) return null;
      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.set(
        ((clientX - rect.left) / Math.max(rect.width, 1)) * 2 - 1,
        -(((clientY - rect.top) / Math.max(rect.height, 1)) * 2 - 1),
      );
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(sceneCtx.hitTargets, false);
      return (hits[0]?.object.userData?.productId as string | undefined) ?? null;
    };

    const handlePointerMove = (e: PointerEvent) => {
      const nextHovered = pickSlotId(e.clientX, e.clientY);
      if (nextHovered !== hoveredId) {
        hoveredId = nextHovered;
        renderer.domElement.style.cursor = hoveredId ? "pointer" : "default";
        requestRender();
      }
    };

    const handleClick = (e: MouseEvent) => {
      const hitId = pickSlotId(e.clientX, e.clientY);
      if (hitId) {
        onSelectRef.current(hitId);
        requestRender();
      }
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", resetHover);
    renderer.domElement.addEventListener("click", handleClick);

    const resizeObserver = new ResizeObserver(() => {
      if (disposed) return;
      const nextW = container.clientWidth || 1280;
      const nextH = container.clientHeight || 480;
      camera.aspect = nextW / nextH;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
      requestRender();
    });
    resizeObserver.observe(container);

    const intersectionObserver = new IntersectionObserver(
      (observerEntries) => {
        isInView = observerEntries.some((entry) => entry.isIntersecting);
        if (isInView) {
          requestRender();
        } else if (rafId !== 0) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
      },
      { threshold: 0.01 },
    );
    intersectionObserver.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      if (isTabVisible) {
        requestRender();
      } else if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    onAnimatingChangeRef.current?.(lastAnimating);

    function animate() {
      rafId = 0;
      if (disposed || !isInView || !isTabVisible) return;

      const nowMs = performance.now();
      const dt = Math.min(MAX_FRAME_DELTA_SEC, Math.max(0.001, (nowMs - prevFrameMs) / 1000));
      prevFrameMs = nowMs;
      const smoothFactor = 1 - Math.exp(-RIG_SMOOTH_RATE * dt);

      const reduceMotion = prefersReducedMotionRef.current;
      const clock = unboxClockRef.current;
      const warmupElapsedSec = (nowMs - clock.warmupStartedMs) / 1000;
      const canAdvanceUnbox =
        clock.watchesReady || warmupElapsedSec >= UNBOX_TIMELINE.maxWarmupWaitSec;
      if (
        !reduceMotion &&
        !quickUnboxRef.current.active &&
        signalledReady &&
        canAdvanceUnbox
      ) {
        clock.elapsedSec += dt;
      }
      const elapsedSec = clock.elapsedSec;
      const currW = sceneCtx.container.clientWidth || 1280;
      const endY = getEndY(currW);
      const endZ = getEndZ(currW);

      const quick = quickUnboxRef.current;
      let quickUnboxReady = true;
      let quickUnboxSettled = true;

      if (!reduceMotion && quick.active) {
        quick.elapsedSec += dt;
        const qElapsed = quick.elapsedSec;
        camera.position.set(0, endY, endZ);
        camera.lookAt(0, -0.04, 0.08);

        if (qElapsed < QUICK_UNBOX_TIMELINE.boxSlideInEndSec) {
          // Phase 1: closed leather box glides in from left/right to center
          const slideInP = easeOutCubic(
            qElapsed / QUICK_UNBOX_TIMELINE.boxSlideInEndSec,
          );
          const nextX = quick.fromX * (1 - slideInP);
          slideOffsetRef.current = nextX;
          boxGroup.position.x = nextX;
          sleeveGroup.visible = true;
          sleeveGroup.position.set(0, 0, 0);
          syncRevealClipPlane(
            revealClipPlane,
            nextX,
            0,
            SLEEVE_W,
            REVEAL_CLIP_CLOSED_MARGIN,
          );
          lidSideMat.opacity = 1;
          lidTopMat.opacity = 1;
          quickUnboxReady = false;
          quickUnboxSettled = false;
        } else if (qElapsed < QUICK_UNBOX_TIMELINE.sleevePhaseEndSec) {
          // Phase 2: sleeve slides open to reveal the new watch batch
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
          const slideP = easeInOutCubic(
            (qElapsed - QUICK_UNBOX_TIMELINE.boxSlideInEndSec) /
              QUICK_UNBOX_TIMELINE.sleeveSlideDurationSec,
          );
          const sleeveX = slideP * (SLEEVE_W + 1.8);
          sleeveGroup.visible = true;
          sleeveGroup.position.set(sleeveX, 0, 0);
          syncRevealClipPlane(
            revealClipPlane,
            0,
            sleeveX,
            SLEEVE_W,
            REVEAL_CLIP_SLIDE_MARGIN,
          );
          const fadeOut = getLidFadeOpacity(slideP);
          lidSideMat.opacity = fadeOut;
          lidTopMat.opacity = fadeOut;
          quickUnboxReady =
            qElapsed >= QUICK_UNBOX_TIMELINE.interactiveReadySec;
          quickUnboxSettled = false;
        } else if (qElapsed < QUICK_UNBOX_TIMELINE.totalSec) {
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
          sleeveGroup.visible = false;
          revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
          quickUnboxReady =
            qElapsed >= QUICK_UNBOX_TIMELINE.interactiveReadySec;
          quickUnboxSettled = false;
        } else {
          quick.active = false;
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
          sleeveGroup.visible = false;
          revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
        }
      } else {
        if (quick.active) {
          quick.active = false;
        }
        // Smooth drawer slide settling when not running quick unbox
        if (Math.abs(slideOffsetRef.current) > 0.002) {
          slideOffsetRef.current += (0 - slideOffsetRef.current) * smoothFactor;
          boxGroup.position.x = slideOffsetRef.current;
        } else {
          slideOffsetRef.current = 0;
          boxGroup.position.x = 0;
        }

        if (!reduceMotion && elapsedSec < UNBOX_TOTAL_SEC) {
          // 1. Sleeve position & lid fade (gently overlaps end of top tilt & start of final settle)
          if (elapsedSec < UNBOX_TIMELINE.sleeveStartSec) {
            sleeveGroup.visible = true;
            sleeveGroup.position.set(0, 0, 0);
            syncRevealClipPlane(
              revealClipPlane,
              boxGroup.position.x,
              0,
              SLEEVE_W,
              REVEAL_CLIP_CLOSED_MARGIN,
            );
            lidSideMat.opacity = 1;
            lidTopMat.opacity = 1;
          } else if (elapsedSec < UNBOX_TIMELINE.sleevePhaseEndSec) {
            const slideP = easeInOutCubic(
              (elapsedSec - UNBOX_TIMELINE.sleeveStartSec) /
                UNBOX_TIMELINE.sleeveSlideDurationSec,
            );
            const sleeveX = slideP * (SLEEVE_W + 1.8);
            sleeveGroup.visible = true;
            sleeveGroup.position.set(sleeveX, 0, 0);
            syncRevealClipPlane(
              revealClipPlane,
              boxGroup.position.x,
              sleeveX,
              SLEEVE_W,
              REVEAL_CLIP_SLIDE_MARGIN,
            );
            const fadeOut = getLidFadeOpacity(slideP);
            lidSideMat.opacity = fadeOut;
            lidTopMat.opacity = fadeOut;
          } else {
            sleeveGroup.visible = false;
            revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
          }

          // 2. Smooth polar orbital camera path (zero dead pauses, zero velocity snaps)
          if (elapsedSec < UNBOX_TIMELINE.topHoldEndSec) {
            camera.position.set(0, startY, startZ);
            camera.lookAt(0, 0, 0);
          } else if (elapsedSec < UNBOX_TIMELINE.topTiltEndSec) {
            const p = easeInOutCubic(
              (elapsedSec - UNBOX_TIMELINE.topHoldEndSec) /
                UNBOX_TIMELINE.topTiltDurationSec,
            );
            const pos = interpolateCameraArc(startY, startZ, midY, midZ, p);
            camera.position.set(0, pos.y, pos.z);
            camera.lookAt(0, p * 0.08, p * 0.06);
          } else if (elapsedSec < UNBOX_TIMELINE.finalTiltStartSec) {
            camera.position.set(0, midY, midZ);
            camera.lookAt(0, 0.08, 0.06);
          } else {
            const tiltP = easeInOutCubic(
              Math.min(
                1,
                (elapsedSec - UNBOX_TIMELINE.finalTiltStartSec) /
                  UNBOX_TIMELINE.finalTiltDurationSec,
              ),
            );
            const pos = interpolateCameraArc(midY, midZ, endY, endZ, tiltP);
            camera.position.set(0, pos.y, pos.z);
            camera.lookAt(0, 0.08 - tiltP * 0.12, 0.06 + tiltP * 0.02);
          }
        } else {
          sleeveGroup.visible = false;
          revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
          camera.position.set(0, endY, endZ);
          camera.lookAt(0, -0.04, 0.08);
          if (!unboxClockRef.current.notified) {
            unboxClockRef.current.notified = true;
            onUnboxCompleteRef.current?.();
          }
        }
      }

      // Per-slot 3D tilt-up presentation on hover and active selection
      const unboxReady =
        (quickUnboxReady &&
          elapsedSec > UNBOX_TIMELINE.interactiveReadySec) ||
        reduceMotion;
      const rigs = sceneCtx.rigs;
      let anyRigMoving = false;
      for (let i = 0; i < rigs.length; i++) {
        const rig = rigs[i];
        const isActive = unboxReady && rig.productId === activeIdRef.current;
        const isHovered = unboxReady && rig.productId === hoveredId;

        const targetLift = isActive
          ? SLOT_RIG_POSE.activeLift
          : isHovered
            ? SLOT_RIG_POSE.hoverLift
            : 0;
        const targetZ = isActive
          ? SLOT_RIG_POSE.activeZ
          : isHovered
            ? SLOT_RIG_POSE.hoverZ
            : 0;
        const targetRotX = isActive
          ? SLOT_RIG_POSE.activeRotX
          : isHovered
            ? SLOT_RIG_POSE.hoverRotX
            : rig.restRotX;
        const targetRotY = isActive
          ? rig.focusRotY
          : isHovered
            ? rig.focusRotY * SLOT_RIG_POSE.hoverFocusYawFactor
            : 0;
        const targetScale = isActive
          ? SLOT_RIG_POSE.activeScale
          : isHovered
            ? SLOT_RIG_POSE.hoverScale
            : SLOT_RIG_POSE.restScale;

        const dLift = targetLift - rig.currentLift;
        const dZ = targetZ - rig.currentZ;
        const dRotX = targetRotX - rig.currentRotX;
        const dRotY = targetRotY - rig.currentRotY;
        const dScale = targetScale - rig.currentScale;

        if (
          Math.abs(dLift) > RIG_SETTLE_EPSILON ||
          Math.abs(dZ) > RIG_SETTLE_EPSILON ||
          Math.abs(dRotX) > RIG_SETTLE_EPSILON ||
          Math.abs(dRotY) > RIG_SETTLE_EPSILON ||
          Math.abs(dScale) > RIG_SETTLE_EPSILON
        ) {
          rig.currentLift += dLift * smoothFactor;
          rig.currentZ += dZ * smoothFactor;
          rig.currentRotX += dRotX * smoothFactor;
          rig.currentRotY += dRotY * smoothFactor;
          rig.currentScale += dScale * smoothFactor;
          anyRigMoving = true;
        } else {
          rig.currentLift = targetLift;
          rig.currentZ = targetZ;
          rig.currentRotX = targetRotX;
          rig.currentRotY = targetRotY;
          rig.currentScale = targetScale;
        }

        rig.itemGroup.position.y = rig.baseY + rig.currentLift;
        rig.itemGroup.position.z = rig.baseZ + rig.currentZ;
        rig.modelGroup.rotation.x = rig.currentRotX;
        rig.modelGroup.rotation.y = rig.currentRotY;
        rig.modelGroup.scale.setScalar(rig.currentScale);

        rig.shadowMesh.scale.setScalar(
          Math.max(
            SLOT_RIG_POSE.minShadowScale,
            1 - rig.currentLift * SLOT_RIG_POSE.shadowLiftShrink,
          ),
        );
      }

      const slideSettled = Math.abs(slideOffsetRef.current) <= 0.02;
      const unboxSettled = reduceMotion || elapsedSec >= UNBOX_TOTAL_SEC;
      const isNowAnimating =
        !slideSettled || !unboxSettled || !quickUnboxSettled;
      if (isNowAnimating !== lastAnimating) {
        lastAnimating = isNowAnimating;
        onAnimatingChangeRef.current?.(isNowAnimating);
      }

      renderer.render(scene, camera);
      if (!signalledReady) {
        signalledReady = true;
        unboxClockRef.current.warmupStartedMs = performance.now();
        setIsReady(true);
      }

      // On-demand loop: continue while animating or settling rigs; sleep at 0% idle GPU otherwise
      if (
        isNowAnimating ||
        anyRigMoving ||
        Math.abs(slideOffsetRef.current) > 0.002
      ) {
        rafId = requestAnimationFrame(animate);
      }
    }

    requestRender();

    return () => {
      disposed = true;
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", resetHover);
      renderer.domElement.removeEventListener("click", handleClick);

      sceneCtxRef.current = null;
      disposeSharedWatchDialGeometries(dialGeos);
      for (const geo of disposableGeos) geo.dispose();
      for (const mat of disposableMats) mat.dispose();
      for (const tex of disposableTex) tex.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // ── 2. DATA EFFECT: swap ONLY per-slot rigs inside the existing WebGL scene ──
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    if (!ctx || entries.length === 0) return;

    let cancelled = false;
    const batchMats: THREE.Material[] = [];
    const batchTex: THREE.Texture[] = [];
    const rigs: SlotRig[] = [];
    const hitTargets: THREE.Object3D[] = [];

    const {
      slotsGroup,
      revealClipPlane,
      boxGroup,
      sleeveGroup,
      sleeveW,
      camera,
      container,
      getEndY,
      getEndZ,
      sharedGeos,
      dialGeos,
      sharedMats,
      resetHover,
      requestRender,
      compileScene,
    } = ctx;

    // Clear previous batch hover state and run quick unbox on PREV / NEXT swap
    resetHover();
    const width = container.clientWidth || 1280;
    const reduceMotion = prefersReducedMotionRef.current;
    const skipUnbox = reduceMotion || batchDirection !== null;
    if (skipUnbox) {
      unboxClockRef.current = {
        elapsedSec: UNBOX_TOTAL_SEC + 1,
        notified: true,
        warmupStartedMs: performance.now(),
        watchesReady: true,
      };
      camera.position.set(0, getEndY(width), getEndZ(width));
      camera.lookAt(0, -0.04, 0.08);

      if (!reduceMotion && batchDirection) {
        const fromX =
          batchDirection === "next"
            ? QUICK_UNBOX_TIMELINE.slideStartOffsetX
            : -QUICK_UNBOX_TIMELINE.slideStartOffsetX;
        quickUnboxRef.current = {
          active: true,
          elapsedSec: 0,
          fromX,
        };
        slideOffsetRef.current = fromX;
        boxGroup.position.x = fromX;
        sleeveGroup.visible = true;
        sleeveGroup.position.set(0, 0, 0);
        syncRevealClipPlane(
          revealClipPlane,
          fromX,
          0,
          sleeveW,
          REVEAL_CLIP_CLOSED_MARGIN,
        );
      } else {
        quickUnboxRef.current.active = false;
        quickUnboxRef.current.elapsedSec = 0;
        slideOffsetRef.current = 0;
        boxGroup.position.x = 0;
        sleeveGroup.visible = false;
        revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
      }
    } else {
      const alreadyUnboxed =
        unboxClockRef.current.elapsedSec >= UNBOX_TOTAL_SEC;
      quickUnboxRef.current.active = false;
      quickUnboxRef.current.elapsedSec = 0;
      if (alreadyUnboxed) {
        unboxClockRef.current.watchesReady = true;
        revealClipPlane.constant = REVEAL_CLIP_OPEN_CONSTANT;
      } else {
        unboxClockRef.current.watchesReady = false;
        unboxClockRef.current.warmupStartedMs = performance.now();
        syncRevealClipPlane(
          revealClipPlane,
          boxGroup.position.x,
          0,
          sleeveW,
          REVEAL_CLIP_CLOSED_MARGIN,
        );
      }
    }

    const slotCount = entries.length;
    const startX = -((slotCount - 1) * (SLOT_WIDTH + SLOT_GAP)) / 2;
    let attachedWatchCount = 0;
    let buildRafId = 0;
    const pendingWatchBuilds: Array<() => void> = [];

    const flushNextWatchBuild = () => {
      buildRafId = 0;
      if (cancelled) return;
      const job = pendingWatchBuilds.shift();
      if (job) {
        job();
      }
      if (pendingWatchBuilds.length > 0) {
        buildRafId = requestAnimationFrame(flushNextWatchBuild);
      }
    };

    const scheduleWatchBuild = (job: () => void) => {
      pendingWatchBuilds.push(job);
      if (buildRafId === 0) {
        buildRafId = requestAnimationFrame(flushNextWatchBuild);
      }
    };

    entries.forEach((entry, index) => {
      const slotX = startX + index * (SLOT_WIDTH + SLOT_GAP);

      if (index > 0) {
        const div = new THREE.Mesh(sharedGeos.dividerGeo, sharedMats.suedeMat);
        div.position.set(slotX - (SLOT_WIDTH + SLOT_GAP) / 2, -0.04, 0);
        div.castShadow = true;
        div.receiveShadow = true;
        slotsGroup.add(div);
      }

      const cradleGroup = new THREE.Group();
      cradleGroup.position.set(slotX, -0.1, -0.08);
      cradleGroup.rotation.x = 0.12;
      slotsGroup.add(cradleGroup);

      const leftBolster = new THREE.Mesh(
        sharedGeos.outerSideBolsterGeo,
        sharedMats.bolsterMat,
      );
      leftBolster.position.set(-SLOT_WIDTH * 0.34, 0.04, 0);
      leftBolster.castShadow = true;
      leftBolster.receiveShadow = true;
      cradleGroup.add(leftBolster);

      const rightBolster = new THREE.Mesh(
        sharedGeos.outerSideBolsterGeo,
        sharedMats.bolsterMat,
      );
      rightBolster.position.set(SLOT_WIDTH * 0.34, 0.04, 0);
      rightBolster.castShadow = true;
      rightBolster.receiveShadow = true;
      cradleGroup.add(rightBolster);

      const topLip = new THREE.Mesh(sharedGeos.endLipGeo, sharedMats.bolsterMat);
      topLip.position.set(0, 0.02, -0.89);
      topLip.castShadow = true;
      topLip.receiveShadow = true;
      cradleGroup.add(topLip);

      const bottomLip = new THREE.Mesh(
        sharedGeos.endLipGeo,
        sharedMats.bolsterMat,
      );
      bottomLip.position.set(0, 0.02, 0.89);
      bottomLip.castShadow = true;
      bottomLip.receiveShadow = true;
      cradleGroup.add(bottomLip);

      const cavityFloor = new THREE.Mesh(
        sharedGeos.cavityFloorGeo,
        sharedMats.recessMat,
      );
      cavityFloor.position.set(0, -0.08, 0);
      cavityFloor.receiveShadow = true;
      cradleGroup.add(cavityFloor);

      const innerCushion = new THREE.Mesh(
        sharedGeos.innerCushionGeo,
        sharedMats.bolsterMat,
      );
      innerCushion.position.set(0, -0.02, 0);
      innerCushion.castShadow = true;
      innerCushion.receiveShadow = true;
      cradleGroup.add(innerCushion);

      const watchShadow = new THREE.Mesh(
        sharedGeos.watchShadowGeo,
        sharedMats.watchShadowMat,
      );
      watchShadow.rotation.x = -Math.PI / 2;
      watchShadow.position.set(0, 0.145, 0.12);
      cradleGroup.add(watchShadow);

      const itemGroup = new THREE.Group();
      const { baseY, baseZ, restRotX, restScale } = SLOT_RIG_POSE;
      const focusRotY = Math.max(
        -SLOT_RIG_POSE.maxFocusYaw,
        Math.min(SLOT_RIG_POSE.maxFocusYaw, -slotX * SLOT_RIG_POSE.focusYawPerUnitX),
      );
      itemGroup.position.set(slotX, baseY, baseZ);
      slotsGroup.add(itemGroup);

      const modelGroup = new THREE.Group();
      modelGroup.rotation.x = restRotX;
      modelGroup.scale.setScalar(restScale);
      itemGroup.add(modelGroup);

      const hitMesh = new THREE.Mesh(sharedGeos.hitGeo, sharedMats.hitMat);
      hitMesh.position.set(slotX, 0.45, baseZ);
      hitMesh.userData = { productId: entry.product.id };
      slotsGroup.add(hitMesh);
      hitTargets.push(hitMesh);

      const rig: SlotRig = {
        productId: entry.product.id,
        itemGroup,
        modelGroup,
        shadowMesh: watchShadow,
        baseY,
        baseZ,
        restRotX,
        focusRotY,
        currentLift: 0,
        currentZ: 0,
        currentRotX: restRotX,
        currentRotY: 0,
        currentScale: restScale,
      };
      rigs.push(rig);

      const glbSrc = entry.meta.glbSrc ?? DEFAULT_WATCH_GLB_SRC;
      const finish = entry.meta.swatchFinish;
      void getCachedWatchGlbTemplate(glbSrc)
        .then((template) => {
          if (cancelled) return;
          // Stagger CPU texture recoloring & dial canvas painting 1 watch per frame
          // so the main thread never stalls mid-tilt or mid-unbox.
          scheduleWatchBuild(() => {
            if (cancelled) return;
            const instance = template.clone(true);
            instance.traverse((child) => {
              if (child instanceof THREE.Mesh) {
                // Cradle already renders a soft grounded shadow plane; skip 215k-tri shadow-map pass
                child.castShadow = false;
                child.receiveShadow = true;
                const rawMats = Array.isArray(child.material)
                  ? child.material
                  : [child.material];
                const clonedMats = rawMats.map((m) => {
                  const clone = m.clone();
                  clone.clippingPlanes = [revealClipPlane];

                  if (clone instanceof THREE.MeshStandardMaterial && finish) {
                    if (clone.map) {
                      const tintedMap = createRecoloredWatchBaseColorTexture(
                        clone.map,
                        clone.metalnessMap ?? clone.roughnessMap ?? null,
                        finish,
                      );
                      if (tintedMap) {
                        clone.map = tintedMap;
                        batchTex.push(tintedMap);
                      }
                    }
                    if (finish.roughness !== undefined) {
                      clone.roughness = finish.roughness;
                    }
                    if (finish.metalness !== undefined) {
                      clone.metalness = finish.metalness;
                    }
                    clone.needsUpdate = true;
                  }

                  batchMats.push(clone);
                  return clone;
                });
                child.material = Array.isArray(child.material)
                  ? clonedMats
                  : clonedMats[0];
              }
            });
            if (finish) {
              const dialAssembly = createWatchDialAssembly(
                dialGeos,
                finish,
                revealClipPlane,
              );
              batchMats.push(...dialAssembly.materials);
              batchTex.push(...dialAssembly.textures);
              instance.add(dialAssembly.group);
            }
            modelGroup.add(instance);
            attachedWatchCount += 1;

            if (attachedWatchCount >= slotCount) {
              // Pre-compile all watch/dial shaders under the closed lid before leaving top view
              compileScene();
              unboxClockRef.current.watchesReady = true;
            }
            requestRender();
          });
        })
        .catch((err) => {
          if (!cancelled) {
            attachedWatchCount += 1;
            if (attachedWatchCount >= slotCount) {
              unboxClockRef.current.watchesReady = true;
            }
            console.warn(
              `Failed to load 3D watch model for ${entry.product.id} (${glbSrc}):`,
              err,
            );
            requestRender();
          }
        });
    });

    ctx.rigs = rigs;
    ctx.hitTargets = hitTargets;
    requestRender();

    return () => {
      cancelled = true;
      if (buildRafId !== 0) {
        cancelAnimationFrame(buildRafId);
        buildRafId = 0;
      }
      pendingWatchBuilds.length = 0;
      ctx.rigs = [];
      ctx.hitTargets = [];
      slotsGroup.clear();
      for (const mat of batchMats) mat.dispose();
      for (const tex of batchTex) tex.dispose();
    };
  }, [entries, batchDirection]);

  return (
    <div className="relative w-full">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[54%] h-px bg-border/80"
      />
      <div
        ref={mountRef}
        aria-label="Interactive 3D leather watch display box"
        className="relative h-[370px] w-full sm:h-[430px] lg:h-[490px]"
      />
      <AnimatePresence>
        {!isReady && <WatchBoxSkeleton slotCount={entries.length} />}
      </AnimatePresence>
    </div>
  );
}
