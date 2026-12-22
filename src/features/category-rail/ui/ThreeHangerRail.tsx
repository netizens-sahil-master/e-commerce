"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { CategoryRailItem } from "@/data/categories/category-rail.data";
import { HangerRailStageSkeleton } from "./CategoryRailSkeleton";
import {
  attachClothFlutterShader,
  attachFrontBackGarmentShader,
  createFallbackFabricTexture,
  getGarmentFabricTexture,
  releaseFabricTexture,
  retainFabricTexture,
} from "../lib/three-garment-texture";
import {
  createLinenBumpTexture,
  getCachedGlbTemplate,
  getDeviceRenderTier,
} from "../lib/three-garment.utils";

export interface ThreeHangerRailProps {
  items: CategoryRailItem[];
  selectedIndex: number | null;
  hoveredIndex: number | null;
  enterFrom?: "right" | "left";
  packingDirection?: "next" | "prev" | null;
  onHoverChange: (index: number | null) => void;
  onSelect: (index: number, origin?: { x: number; y: number }) => void;
}

interface GarmentRig {
  textureKey: string;
  root: THREE.Group;
  swivelGroup: THREE.Group;
  garmentGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  wasSelected: boolean;
  fabricMat: THREE.MeshPhysicalMaterial;
  shaderHandle: ReturnType<typeof attachFrontBackGarmentShader>;
  frontPhotoMat: THREE.MeshStandardMaterial;
  backPhotoMat: THREE.MeshStandardMaterial;
  frontFlutterHandle: ReturnType<typeof attachClothFlutterShader>;
  backFlutterHandle: ReturnType<typeof attachClothFlutterShader>;
  hoverCanvas: HTMLCanvasElement | null;
  photoTexture: THREE.Texture | null;
  volumeMeshes: THREE.Mesh[];
  photoMeshes: THREE.Mesh[];
  currentRotY: number;
  currentX: number;
  currentY: number;
  velX: number;
  swingAngle: number;
  velSwing: number;
  windImpulse: number;
  velWind: number;
  entranceDelay: number;
  currentZ: number;
  currentScale: number;
  baseX: number;
  swayPhase: number;
}

interface PersistentRailContext {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  renderer: THREE.WebGLRenderer;
  chromeMat: THREE.MeshStandardMaterial;
  woodMat: THREE.MeshStandardMaterial;
  sharedHookGeo: THREE.TubeGeometry;
  sharedCollarGeo: THREE.CylinderGeometry;
  sharedShoulderGeo: THREE.TubeGeometry;
  sharedCordGeo: THREE.CylinderGeometry;
  sharedCordMat: THREE.MeshBasicMaterial;
  sharedTagGeo: THREE.BoxGeometry;
  sharedTagSideMat: THREE.MeshStandardMaterial;
  photoPlaneGeo: THREE.PlaneGeometry;
  sharedHitGeo: THREE.BoxGeometry;
  sharedHitMat: THREE.MeshBasicMaterial;
  bumpTex: THREE.CanvasTexture;
  fallbackTex: THREE.DataTexture;
  tagTexCache: Map<string, THREE.CanvasTexture>;
  rigs: GarmentRig[];
  hitTargets: THREE.Object3D[];
  tagMaterials: THREE.MeshStandardMaterial[];
  itemCount: number;
  spacing: number;
  templateReady: boolean;
  entranceTime: number;
  batchGeneration: number;
  disposeCurrentRigs: () => void;
}

/**
 * Subtle circular arc along Z so the horizontal rail curves gracefully around the viewer.
 */
function getRailZ(x: number): number {
  return 0.042 * x * x;
}

/**
 * Computes clean rail spacing for 1 to 50 garments without visual overload.
 */
function getDynamicSpacing(count: number, viewportWidth: number): number {
  const isMobile = viewportWidth < 640;
  if (count <= 6) return isMobile ? 0.62 : 0.76;
  if (count <= 12) return isMobile ? 0.48 : 0.54;
  if (count <= 24) return isMobile ? 0.36 : 0.4;
  return 0.32;
}

function createTagTexture(label: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 96;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    ctx.fillStyle = "#141413";
    ctx.beginPath();
    ctx.roundRect(4, 4, 248, 88, 14);
    ctx.fill();

    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 3;
    ctx.stroke();

    ctx.fillStyle = "#fafaf9";
    ctx.font = "600 32px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label.toUpperCase(), 128, 50);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createStorageBagTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, 384);
    grad.addColorStop(0, "#1e1e1c");
    grad.addColorStop(1, "#090908");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 384);

    ctx.strokeStyle = "rgba(255,255,255,0.12)";
    ctx.lineWidth = 4;
    ctx.strokeRect(12, 12, 488, 360);

    ctx.fillStyle = "#f5f5f4";
    ctx.font = "600 42px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("O M N I", 256, 165);

    ctx.fillStyle = "rgba(245,245,244,0.6)";
    ctx.font = "500 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("G A R M E N T   S T O R A G E", 256, 215);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Interactive Three.js 3D Clothing Hanger Rail:
 * - Scales cleanly for 1 to 50 products with smooth horizontal panning when needed.
 * - Supports 3D Storage Bag batch packing animation on Next/Prev Batch transitions.
 */
export function ThreeHangerRail({
  items,
  selectedIndex,
  hoveredIndex,
  enterFrom = "right",
  packingDirection = null,
  onHoverChange,
  onSelect,
}: ThreeHangerRailProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const sceneCtxRef = useRef<PersistentRailContext | null>(null);
  const [isReady, setIsReady] = useState(false);

  const stateRef = useRef({
    selectedIndex,
    hoveredIndex,
    packingDirection,
    pointerX: 0,
    pointerY: 0,
    targetPanX: 0,
    currentPanX: 0,
    maxPanX: 0,
  });

  const callbacksRef = useRef({ onHoverChange, onSelect });

  useEffect(() => {
    stateRef.current.selectedIndex = selectedIndex;
    stateRef.current.hoveredIndex = hoveredIndex;
    stateRef.current.packingDirection = packingDirection;
  }, [selectedIndex, hoveredIndex, packingDirection]);

  useEffect(() => {
    callbacksRef.current = { onHoverChange, onSelect };
  }, [onHoverChange, onSelect]);

  const panRail = (delta: number) => {
    const st = stateRef.current;
    st.targetPanX = Math.max(
      -st.maxPanX,
      Math.min(st.maxPanX, st.targetPanX + delta),
    );
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();

    const cameraZ = width < 640 ? 6.4 : width < 1024 ? 5.3 : 4.55;
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 60);
    camera.position.set(0, -0.78, cameraZ);
    camera.lookAt(0, -0.96, 0);

    const deviceTier = getDeviceRenderTier();
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, deviceTier.maxPixelRatio),
    );
    renderer.shadowMap.enabled = deviceTier.enableShadows;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    container.appendChild(renderer.domElement);

    // Subtle studio reflections for metallic buttons/brocade without washing out dark fabrics
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.18;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd6d3d1, 0.48);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 0.72);
    keyLight.position.set(2.5, 4.5, 5.2);
    keyLight.castShadow = deviceTier.enableShadows;
    keyLight.shadow.mapSize.set(512, 512);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe2e8f0, 0.32);
    rimLight.position.set(-4, 2.5, -3.5);
    scene.add(rimLight);

    // Wide Gently Curved (Circular) 3D Brushed-Steel Closet Rail
    const railPoints: THREE.Vector3[] = [];
    for (let x = -22; x <= 22; x += 0.6) {
      railPoints.push(new THREE.Vector3(x, 0.03, getRailZ(x)));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPoints);
    const railGeo = new THREE.TubeGeometry(railCurve, 120, 0.03, 18, false);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.9,
      roughness: 0.18,
    });
    const railMesh = new THREE.Mesh(railGeo, railMat);
    scene.add(railMesh);

    // Shared Geometries for 60fps performance across 1..50 garments
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.92,
      roughness: 0.16,
    });
    const woodMat = new THREE.MeshStandardMaterial({
      color: 0x4e3422,
      metalness: 0.08,
      roughness: 0.42,
    });
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.055, 0.055, -0.045),
      new THREE.Vector3(0.0, 0.1, 0.0),
      new THREE.Vector3(-0.055, 0.055, 0.035),
      new THREE.Vector3(-0.025, -0.03, 0.015),
      new THREE.Vector3(0.0, -0.085, 0.0),
      new THREE.Vector3(0.0, -0.145, 0.0),
    ]);
    const sharedHookGeo = new THREE.TubeGeometry(hookCurve, 20, 0.013, 8, false);
    const sharedCollarGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.04, 12);
    const shoulderCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.36, -0.31, 0.02),
      new THREE.Vector3(-0.18, -0.22, 0.0),
      new THREE.Vector3(0.0, -0.19, 0.0),
      new THREE.Vector3(0.18, -0.22, 0.0),
      new THREE.Vector3(0.36, -0.31, 0.02),
    ]);
    const sharedShoulderGeo = new THREE.TubeGeometry(
      shoulderCurve,
      20,
      0.022,
      10,
      false,
    );
    const sharedCordGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.12, 6);
    const sharedCordMat = new THREE.MeshBasicMaterial({ color: 0xa1a1aa });
    const sharedTagGeo = new THREE.BoxGeometry(0.24, 0.09, 0.007);
    const sharedTagSideMat = new THREE.MeshStandardMaterial({ color: 0x18181b });

    const photoPlaneGeo = new THREE.PlaneGeometry(1.42, 1.78, 16, 20);
    const pPos = photoPlaneGeo.attributes.position;
    for (let i = 0; i < pPos.count; i++) {
      const x = pPos.getX(i);
      const y = pPos.getY(i);
      const curveZ = Math.cos(Math.min(1.25, Math.abs(x) * 1.35)) * 0.085;
      const drapeZ = Math.sin(x * 12) * 0.006 * (1 - (y + 0.89) / 1.78);
      pPos.setZ(i, curveZ + drapeZ);
    }
    photoPlaneGeo.computeVertexNormals();

    const sharedHitGeo = new THREE.BoxGeometry(0.92, 1.95, 0.52);
    const sharedHitMat = new THREE.MeshBasicMaterial({ visible: false });

    // 3D Boutique Clothing Storage Bag (lazily allocated on first batch switch)
    const storageGroup = new THREE.Group();
    storageGroup.position.set(0, -2.8, 1.05);
    storageGroup.rotation.y = -0.18;
    storageGroup.visible = false;
    scene.add(storageGroup);

    let storageTex: THREE.CanvasTexture | null = null;
    let isStorageBagBuilt = false;
    const ensureStorageBagBuilt = () => {
      if (isStorageBagBuilt) return;
      isStorageBagBuilt = true;

      storageTex = createStorageBagTexture();
      const storageWallMat = new THREE.MeshStandardMaterial({
        color: 0x121211,
        roughness: 0.85,
        metalness: 0.06,
      });
      const storageFrontMat = new THREE.MeshStandardMaterial({
        map: storageTex,
        roughness: 0.72,
        metalness: 0.08,
      });
      const sbW = 1.85;
      const sbH = 1.15;
      const sbD = 0.72;
      const sWallT = 0.03;

      const sbFront = new THREE.Mesh(
        new THREE.BoxGeometry(sbW, sbH, sWallT),
        [
          storageWallMat,
          storageWallMat,
          storageWallMat,
          storageWallMat,
          storageFrontMat,
          storageWallMat,
        ],
      );
      sbFront.position.set(0, 0, sbD / 2);
      storageGroup.add(sbFront);

      const sbBack = new THREE.Mesh(
        new THREE.BoxGeometry(sbW, sbH, sWallT),
        storageWallMat,
      );
      sbBack.position.set(0, 0, -sbD / 2);
      storageGroup.add(sbBack);

      const sbLeft = new THREE.Mesh(
        new THREE.BoxGeometry(sWallT, sbH, sbD),
        storageWallMat,
      );
      sbLeft.position.set(-sbW / 2, 0, 0);
      storageGroup.add(sbLeft);

      const sbRight = new THREE.Mesh(
        new THREE.BoxGeometry(sWallT, sbH, sbD),
        storageWallMat,
      );
      sbRight.position.set(sbW / 2, 0, 0);
      storageGroup.add(sbRight);

      const sbBottom = new THREE.Mesh(
        new THREE.BoxGeometry(sbW, sWallT, sbD),
        storageWallMat,
      );
      sbBottom.position.set(0, -sbH / 2, 0);
      storageGroup.add(sbBottom);

      const sbInner = new THREE.Mesh(
        new THREE.BoxGeometry(sbW - 0.05, sbH - 0.05, sbD - 0.05),
        new THREE.MeshStandardMaterial({
          color: 0x050505,
          side: THREE.BackSide,
        }),
      );
      storageGroup.add(sbInner);

      // Storage bag handles
      for (const zS of [-1, 1]) {
        const hCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.34, sbH / 2 - 0.08, zS * (sbD / 2)),
          new THREE.Vector3(-0.26, sbH / 2 + 0.25, zS * (sbD / 2 - 0.03)),
          new THREE.Vector3(0.26, sbH / 2 + 0.25, zS * (sbD / 2 - 0.03)),
          new THREE.Vector3(0.34, sbH / 2 - 0.08, zS * (sbD / 2)),
        ]);
        storageGroup.add(
          new THREE.Mesh(
            new THREE.TubeGeometry(hCurve, 20, 0.02, 8, false),
            chromeMat,
          ),
        );
      }
    };

    const bumpTex = createLinenBumpTexture();
    const fallbackTex = createFallbackFabricTexture();
    const tagTexCache = new Map<string, THREE.CanvasTexture>();
    let isDisposed = false;
    const sideRotY = -1.18;

    const ctx: PersistentRailContext = {
      scene,
      camera,
      renderer,
      chromeMat,
      woodMat,
      sharedHookGeo,
      sharedCollarGeo,
      sharedShoulderGeo,
      sharedCordGeo,
      sharedCordMat,
      sharedTagGeo,
      sharedTagSideMat,
      photoPlaneGeo,
      sharedHitGeo,
      sharedHitMat,
      bumpTex,
      fallbackTex,
      tagTexCache,
      rigs: [],
      hitTargets: [],
      tagMaterials: [],
      itemCount: 0,
      spacing: 0.76,
      templateReady: false,
      entranceTime: 0,
      batchGeneration: 0,
      disposeCurrentRigs: () => {
        for (const rig of ctx.rigs) {
          ctx.scene.remove(rig.root);
          rig.fabricMat.dispose();
          rig.frontPhotoMat.dispose();
          rig.backPhotoMat.dispose();
          rig.photoTexture?.dispose();
          rig.hoverCanvas = null;
          releaseFabricTexture(rig.textureKey);
        }
        for (const mat of ctx.tagMaterials) {
          mat.dispose();
        }
        ctx.rigs = [];
        ctx.hitTargets = [];
        ctx.tagMaterials = [];
      },
    };
    sceneCtxRef.current = ctx;

    // Raycaster & Pan/Wheel handlers
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const nx = ((clientX - rect.left) / rect.width) * 2 - 1;
      const ny = -((clientY - rect.top) / rect.height) * 2 + 1;
      pointerNdc.set(nx, ny);
      stateRef.current.pointerX = nx;
      stateRef.current.pointerY = ny;
    };

    let needsRaycast = false;

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      needsRaycast = true;
    };

    const handlePointerLeave = () => {
      needsRaycast = false;
      renderer.domElement.style.cursor = "default";
      if (stateRef.current.hoveredIndex !== null) {
        callbacksRef.current.onHoverChange(null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      if (stateRef.current.packingDirection) return;
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(ctx.hitTargets, false);
      if (hits.length > 0 && typeof hits[0].object.userData.index === "number") {
        const idx = hits[0].object.userData.index as number;
        const rig = ctx.rigs[idx];
        let origin: { x: number; y: number } | undefined;
        if (rig) {
          const worldPos = new THREE.Vector3(
            rig.root.position.x,
            -1.02,
            rig.root.position.z,
          );
          worldPos.project(camera);
          const rect = renderer.domElement.getBoundingClientRect();
          origin = {
            x: rect.left + ((worldPos.x + 1) / 2) * rect.width,
            y: rect.top + ((-worldPos.y + 1) / 2) * rect.height,
          };
        }
        callbacksRef.current.onSelect(idx, origin);
      }
    };

    const handleWheel = (e: WheelEvent) => {
      if (stateRef.current.maxPanX <= 0.1) return;
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) {
        e.preventDefault();
        panRail(e.deltaX * 0.005);
      }
    };

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.addEventListener("click", handleClick);
    renderer.domElement.addEventListener("wheel", handleWheel, {
      passive: false,
    });

    const reducedMotionQuery = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    );
    let prefersReducedMotion = reducedMotionQuery.matches;
    const handleReducedMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
    };
    reducedMotionQuery.addEventListener("change", handleReducedMotionChange);

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || 540;
      camera.aspect = nextW / nextH;
      camera.position.z =
        nextW < 640
          ? 6.4
          : nextW < 1024
            ? 5.3
            : ctx.itemCount > 10
              ? 5.1
              : 4.55;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    let isInView = true;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();
    let elapsed = 0;
    let packingTime = 0;

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const syncLoop = () => {
      if (isDisposed) return;
      if (isInView && isTabVisible) {
        if (rafId === 0) {
          clock.getDelta();
          rafId = requestAnimationFrame(animate);
        }
      } else {
        stopLoop();
      }
    };

    const ensureRigPhotoTexture = (rig: GarmentRig) => {
      if (rig.photoTexture || !rig.hoverCanvas) return;
      const photoTex = new THREE.CanvasTexture(rig.hoverCanvas);
      photoTex.colorSpace = THREE.SRGBColorSpace;
      photoTex.anisotropy = 4;
      photoTex.needsUpdate = true;
      rig.photoTexture = photoTex;
      rig.frontPhotoMat.map = photoTex;
      rig.frontPhotoMat.needsUpdate = true;
      rig.backPhotoMat.map = photoTex;
      rig.backPhotoMat.needsUpdate = true;
    };

    const animate = () => {
      if (isDisposed || !isInView || !isTabVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);

      if (needsRaycast) {
        needsRaycast = false;
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(ctx.hitTargets, false);
        const hitIndex =
          hits.length > 0 && typeof hits[0].object.userData.index === "number"
            ? (hits[0].object.userData.index as number)
            : null;
        renderer.domElement.style.cursor =
          hitIndex !== null ? "pointer" : "default";
        if (hitIndex !== stateRef.current.hoveredIndex) {
          callbacksRef.current.onHoverChange(hitIndex);
        }
      }
      const dt = Math.min(clock.getDelta(), 0.024);
      elapsed += dt;
      if (ctx.templateReady) {
        ctx.entranceTime += dt;
      }

      const {
        selectedIndex: sel,
        hoveredIndex: hov,
        packingDirection: packDir,
        pointerX,
      } = stateRef.current;

      // Smooth horizontal pan along the curved rail
      stateRef.current.currentPanX +=
        (stateRef.current.targetPanX - stateRef.current.currentPanX) * 0.1;

      if (packDir !== null) {
        ensureStorageBagBuilt();
        packingTime += dt;
        storageGroup.visible = true;
        storageGroup.position.y += (-1.38 - storageGroup.position.y) * 0.12;
        storageGroup.rotation.y = -0.18 + Math.sin(elapsed * 2.2) * 0.03;
      } else {
        packingTime = 0;
        storageGroup.position.y += (-3.0 - storageGroup.position.y) * 0.12;
        if (storageGroup.position.y < -2.7) {
          storageGroup.visible = false;
        }
      }

      const activeFocusIdx = hov !== null ? hov : sel;
      const partOffsetMag =
        ctx.itemCount <= 6 ? 0.44 : ctx.itemCount <= 12 ? 0.5 : 0.54;

      // Step 1: Integrate horizontal spring positions for each garment
      for (let idx = 0; idx < ctx.rigs.length; idx++) {
        const rig = ctx.rigs[idx];
        if (packDir !== null) {
          // Gather all garments gracefully into the open 3D Storage Bag
          const stagger = Math.min(idx, 18) * 0.028;
          if (packingTime >= stagger) {
            rig.currentX += (0 - rig.currentX) * 0.12;
            rig.currentY += (-1.45 - rig.currentY) * 0.1;
            rig.currentZ += (1.05 - rig.currentZ) * 0.1;
            rig.currentScale += (0.18 - rig.currentScale) * 0.1;
            rig.currentRotY += (0 - rig.currentRotY) * 0.1;
          }

          rig.root.position.set(
            rig.currentX,
            rig.currentY,
            rig.currentY < -0.35
              ? rig.currentZ
              : getRailZ(rig.currentX) + rig.currentZ,
          );
          rig.root.scale.setScalar(Math.max(0.01, rig.currentScale));
          rig.root.visible = rig.currentScale > 0.22;
          rig.swivelGroup.rotation.y = rig.currentRotY;
          continue;
        }

        rig.root.visible =
          ctx.templateReady && ctx.entranceTime >= rig.entranceDelay;
        const isHovered = hov === idx;
        const isSelected = sel === idx;

        const partOffset =
          activeFocusIdx === null
            ? 0
            : idx < activeFocusIdx
              ? -partOffsetMag
              : idx > activeFocusIdx
                ? partOffsetMag
                : 0;

        const targetX = rig.baseX - stateRef.current.currentPanX + partOffset;
        const targetZOffset = isHovered || isSelected ? 0.42 : 0;
        const targetScale =
          isHovered || isSelected ? 1.1 : activeFocusIdx !== null ? 0.96 : 1;

        if (ctx.templateReady && ctx.entranceTime >= rig.entranceDelay) {
          const forceX = (targetX - rig.currentX) * 22;
          rig.velX = (rig.velX + forceX * dt) * Math.exp(-6.2 * dt);
          rig.currentX += rig.velX * dt;

          const swingTorque = -forceX * 0.0055 - rig.swingAngle * 16;
          rig.velSwing = (rig.velSwing + swingTorque * dt) * Math.exp(-3.4 * dt);
          rig.swingAngle += rig.velSwing * dt;

          if (prefersReducedMotion) {
            rig.windImpulse = 0;
            rig.velWind = 0;
          } else {
            // Spring-damped wind impulse for bottom-hem cloth lag & billowing
            const windForce = -forceX * 0.032 - rig.windImpulse * 9.5;
            rig.velWind = (rig.velWind + windForce * dt) * Math.exp(-3.6 * dt);
            rig.windImpulse = Math.max(
              -1.8,
              Math.min(1.8, rig.windImpulse + rig.velWind * dt),
            );
          }
        }

        const lerpFactor = 0.075;
        const targetRotY = isHovered
          ? pointerX * 0.08
          : isSelected
            ? pointerX * 0.08
            : sideRotY;
        rig.currentRotY += (targetRotY - rig.currentRotY) * lerpFactor;
        rig.currentY += (0 - rig.currentY) * lerpFactor;
        rig.currentZ += (targetZOffset - rig.currentZ) * lerpFactor;
        rig.currentScale += (targetScale - rig.currentScale) * lerpFactor;
      }

      // Step 2: Soft O(n) pairwise minimum-gap relaxation so hangers glide
      // smoothly aside without snapping or passing through each other.
      if (packDir === null && ctx.templateReady && ctx.rigs.length > 1) {
        const anchorIdx = activeFocusIdx !== null ? activeFocusIdx : 0;
        const sideGap = Math.max(ctx.spacing * 0.72, 0.3);
        const focusGap = Math.max(ctx.spacing + 0.34, 0.96);
        const softFactor = 0.28;

        // Gently guide right neighbors outward from anchor
        for (let i = anchorIdx; i < ctx.rigs.length - 1; i++) {
          const left = ctx.rigs[i];
          const right = ctx.rigs[i + 1];
          if (
            ctx.entranceTime < left.entranceDelay ||
            ctx.entranceTime < right.entranceDelay
          ) {
            continue;
          }
          const minGap =
            i === activeFocusIdx || i + 1 === activeFocusIdx
              ? focusGap
              : sideGap;
          const overlap = left.currentX + minGap - right.currentX;
          if (overlap > 0) {
            right.currentX += overlap * softFactor;
            right.velSwing = Math.max(
              -0.28,
              right.velSwing - Math.min(overlap, 0.08) * 0.7,
            );
          }
        }

        // Gently guide left neighbors outward from anchor
        for (let i = anchorIdx; i > 0; i--) {
          const right = ctx.rigs[i];
          const left = ctx.rigs[i - 1];
          if (
            ctx.entranceTime < left.entranceDelay ||
            ctx.entranceTime < right.entranceDelay
          ) {
            continue;
          }
          const minGap =
            i === activeFocusIdx || i - 1 === activeFocusIdx
              ? focusGap
              : sideGap;
          const overlap = left.currentX + minGap - right.currentX;
          if (overlap > 0) {
            left.currentX -= overlap * softFactor;
            left.velSwing = Math.min(
              0.28,
              left.velSwing + Math.min(overlap, 0.08) * 0.7,
            );
          }
        }
      }

      // Step 3: Commit resolved transforms & front/back visibility
      if (packDir === null) {
        for (let idx = 0; idx < ctx.rigs.length; idx++) {
          const rig = ctx.rigs[idx];
          const isHovered = hov === idx;
          const isSelected = sel === idx;

          rig.root.position.x = rig.currentX;
          rig.root.position.y = rig.currentY;
          rig.root.position.z = getRailZ(rig.currentX) + rig.currentZ;
          rig.root.rotation.y = -Math.atan(0.084 * rig.currentX) * 0.45;
          rig.root.scale.setScalar(rig.currentScale);

          const showFront = isHovered || isSelected;
          if (showFront) {
            ensureRigPhotoTexture(rig);
          }
          if (showFront && !rig.wasSelected) {
            rig.currentRotY = Math.max(rig.currentRotY, -0.88);
          }
          rig.wasSelected = showFront;

          rig.fabricMat.opacity = showFront ? 0 : 1;
          rig.fabricMat.depthWrite = !showFront;
          rig.frontPhotoMat.opacity = showFront ? 1 : 0;
          rig.frontPhotoMat.depthWrite = showFront;
          rig.backPhotoMat.opacity = showFront ? 1 : 0;
          rig.backPhotoMat.depthWrite = showFront;

          for (const m of rig.volumeMeshes) {
            m.visible = !showFront;
          }
          for (const m of rig.photoMeshes) {
            m.visible = showFront;
          }

          const ambientStrength = prefersReducedMotion ? 0 : 1.0;
          const draftWave =
            ambientStrength > 0
              ? Math.sin(elapsed * 0.85 - idx * 0.42) * 0.22 +
                Math.sin(elapsed * 1.45 + rig.swayPhase) * 0.1
              : 0;
          const totalWind = prefersReducedMotion
            ? 0
            : rig.windImpulse + draftWave;

          rig.shaderHandle.setWindParams(
            elapsed,
            totalWind,
            ambientStrength,
            rig.swayPhase,
          );
          if (showFront || prefersReducedMotion) {
            rig.frontFlutterHandle.setWindParams(
              elapsed,
              totalWind * 0.65,
              ambientStrength * 0.72,
              rig.swayPhase,
            );
            rig.backFlutterHandle.setWindParams(
              elapsed,
              totalWind * 0.65,
              ambientStrength * 0.72,
              rig.swayPhase,
            );
          }

          const idleSway =
            ambientStrength > 0
              ? Math.sin(elapsed * 1.1 + rig.swayPhase) * 0.016 +
                draftWave * 0.024
              : 0;
          const windSway = prefersReducedMotion ? 0 : rig.windImpulse * 0.028;
          rig.swivelGroup.rotation.y = rig.currentRotY;
          rig.swivelGroup.rotation.z = rig.swingAngle + idleSway + windSway;
        }
      }

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { rootMargin: "0px" },
    );
    observer.observe(container);

    const handleVisibilityChange = () => {
      isTabVisible = !document.hidden;
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);

    syncLoop();

    return () => {
      isDisposed = true;
      sceneCtxRef.current = null;
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      reducedMotionQuery.removeEventListener(
        "change",
        handleReducedMotionChange,
      );
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("click", handleClick);
      renderer.domElement.removeEventListener("wheel", handleWheel);
      ctx.disposeCurrentRigs();
      railGeo.dispose();
      railMat.dispose();
      sharedHookGeo.dispose();
      sharedCollarGeo.dispose();
      sharedShoulderGeo.dispose();
      sharedCordGeo.dispose();
      sharedTagGeo.dispose();
      photoPlaneGeo.dispose();
      sharedHitGeo.dispose();
      chromeMat.dispose();
      woodMat.dispose();
      sharedCordMat.dispose();
      sharedTagSideMat.dispose();
      sharedHitMat.dispose();
      const disposedMaterials = new Set<THREE.Material>();
      storageGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
          if (Array.isArray(obj.material)) {
            for (const m of obj.material) {
              if (!disposedMaterials.has(m)) {
                disposedMaterials.add(m);
                m.dispose();
              }
            }
          } else if (
            obj.material instanceof THREE.Material &&
            !disposedMaterials.has(obj.material)
          ) {
            disposedMaterials.add(obj.material);
            obj.material.dispose();
          }
        }
      });
      bumpTex.dispose();
      fallbackTex.dispose();
      storageTex?.dispose();
      envRenderTarget.dispose();
      for (const tex of tagTexCache.values()) {
        tex.dispose();
      }
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Swap only garment rigs inside the persistent WebGLRenderer on batch/size changes
  useEffect(() => {
    const ctx = sceneCtxRef.current;
    const container = mountRef.current;
    if (!ctx || !container) return;

    const currentGen = ++ctx.batchGeneration;
    ctx.disposeCurrentRigs();
    ctx.itemCount = items.length;
    ctx.templateReady = false;
    ctx.entranceTime = 0;

    const width = container.clientWidth || window.innerWidth;
    ctx.camera.position.z =
      width < 640
        ? 6.4
        : width < 1024
          ? 5.3
          : items.length > 10
            ? 5.1
            : 4.55;
    ctx.camera.updateProjectionMatrix();

    const spacing = getDynamicSpacing(items.length, width);
    ctx.spacing = spacing;
    const totalWidth = Math.max(0, (items.length - 1) * spacing);
    const visibleSpan = width < 640 ? 2.4 : width < 1024 ? 3.4 : 4.6;
    const maxPan = Math.max(0, (totalWidth - visibleSpan) / 2);

    stateRef.current.maxPanX = maxPan;
    stateRef.current.targetPanX = 0;
    stateRef.current.currentPanX = 0;

    const sideRotY = -1.18;
    const dirSign = enterFrom === "left" ? -1 : 1;

    items.forEach((item, index) => {
      const baseX = -totalWidth / 2 + index * spacing;
      const startX = baseX + dirSign * (7.2 + Math.min(index, 12) * 0.32);

      const root = new THREE.Group();
      root.position.set(startX, 0, getRailZ(startX));
      root.visible = false;

      // Fixed chrome hook
      const hookMesh = new THREE.Mesh(ctx.sharedHookGeo, ctx.chromeMat);
      const collarMesh = new THREE.Mesh(ctx.sharedCollarGeo, ctx.chromeMat);
      collarMesh.position.set(0, -0.16, 0);
      root.add(hookMesh, collarMesh);

      const swivelGroup = new THREE.Group();
      const shoulderMesh = new THREE.Mesh(ctx.sharedShoulderGeo, ctx.woodMat);
      shoulderMesh.castShadow = true;
      swivelGroup.add(shoulderMesh);

      if (item.badge) {
        const cord = new THREE.Mesh(ctx.sharedCordGeo, ctx.sharedCordMat);
        cord.position.set(0.03, -0.24, 0.05);
        cord.rotation.z = -0.12;
        swivelGroup.add(cord);

        let tagTex = ctx.tagTexCache.get(item.badge);
        if (!tagTex) {
          tagTex = createTagTexture(item.badge);
          ctx.tagTexCache.set(item.badge, tagTex);
        }
        const tagMat = new THREE.MeshStandardMaterial({
          map: tagTex,
          roughness: 0.5,
          metalness: 0.05,
        });
        ctx.tagMaterials.push(tagMat);
        const tagMesh = new THREE.Mesh(ctx.sharedTagGeo, [
          ctx.sharedTagSideMat,
          ctx.sharedTagSideMat,
          ctx.sharedTagSideMat,
          ctx.sharedTagSideMat,
          tagMat,
          tagMat,
        ]);
        tagMesh.position.set(0.04, -0.32, 0.06);
        tagMesh.rotation.z = -0.08;
        swivelGroup.add(tagMesh);
      }

      const garmentGroup = new THREE.Group();

      const fabricMat = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        map: ctx.fallbackTex,
        roughness: 0.86,
        metalness: 0.02,
        sheen: 0.65,
        sheenRoughness: 0.5,
        sheenColor: new THREE.Color(0x525252),
        bumpMap: ctx.bumpTex,
        bumpScale: 0.012,
        side: THREE.DoubleSide,
        transparent: false,
        opacity: 1,
        depthWrite: true,
      });
      const shaderHandle = attachFrontBackGarmentShader(
        fabricMat,
        ctx.fallbackTex,
      );

      const frontPhotoMat = new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        alphaTest: 0.18,
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.0,
        side: THREE.FrontSide,
      });

      const backPhotoMat = new THREE.MeshStandardMaterial({
        transparent: true,
        opacity: 0,
        depthWrite: false,
        alphaTest: 0.18,
        roughness: 0.94,
        metalness: 0.0,
        envMapIntensity: 0.0,
        side: THREE.FrontSide,
      });

      const frontFlutterHandle = attachClothFlutterShader(
        frontPhotoMat,
        -0.89,
        0.89,
      );
      const backFlutterHandle = attachClothFlutterShader(
        backPhotoMat,
        -0.89,
        0.89,
      );

      const frontPhotoMesh = new THREE.Mesh(ctx.photoPlaneGeo, frontPhotoMat);
      frontPhotoMesh.position.set(0, -1.07, 0.14);
      frontPhotoMesh.renderOrder = 2;
      frontPhotoMesh.visible = false;

      const backPhotoMesh = new THREE.Mesh(ctx.photoPlaneGeo, backPhotoMat);
      backPhotoMesh.position.set(0, -1.07, -0.14);
      backPhotoMesh.rotation.y = Math.PI;
      backPhotoMesh.renderOrder = 2;
      backPhotoMesh.visible = false;

      garmentGroup.add(frontPhotoMesh, backPhotoMesh);

      const rigIndex = ctx.rigs.length;
      const texturePromise = getGarmentFabricTexture(item.cutoutSrc);
      retainFabricTexture(item.cutoutSrc);
      void Promise.allSettled([texturePromise]).then(([outcome]) => {
        if (ctx.batchGeneration !== currentGen || outcome.status !== "fulfilled") {
          return;
        }
        const { frontMap, backMap, sheenColor, hoverCanvas } = outcome.value;
        fabricMat.color.setHex(0xffffff);
        fabricMat.map = frontMap;
        shaderHandle.setBackMap(backMap);
        fabricMat.sheenColor.copy(sheenColor);
        fabricMat.needsUpdate = true;

        const targetRig = ctx.rigs[rigIndex];
        if (targetRig) {
          targetRig.hoverCanvas = hoverCanvas;
        }
      });

      const hitMesh = new THREE.Mesh(ctx.sharedHitGeo, ctx.sharedHitMat);
      hitMesh.position.set(0, -1.02, 0);
      hitMesh.userData.index = index;
      garmentGroup.add(hitMesh);

      swivelGroup.add(garmentGroup);
      swivelGroup.rotation.y = sideRotY;
      root.add(swivelGroup);
      ctx.scene.add(root);

      ctx.hitTargets.push(hitMesh);
      ctx.rigs.push({
        textureKey: item.cutoutSrc,
        root,
        swivelGroup,
        garmentGroup,
        hitMesh,
        wasSelected: false,
        fabricMat,
        shaderHandle,
        frontPhotoMat,
        backPhotoMat,
        frontFlutterHandle,
        backFlutterHandle,
        hoverCanvas: null,
        photoTexture: null,
        volumeMeshes: [],
        photoMeshes: [frontPhotoMesh, backPhotoMesh],
        currentRotY: sideRotY,
        currentX: startX,
        currentY: 0,
        velX: 0,
        swingAngle: -0.16 * dirSign,
        velSwing: 0,
        windImpulse: -0.22 * dirSign,
        velWind: 0,
        entranceDelay: 0.1 + Math.min(index, 14) * 0.09,
        currentZ: 0,
        currentScale: 1,
        baseX,
        swayPhase: index * 1.15,
      });
    });

    void Promise.allSettled([getCachedGlbTemplate()]).then(([outcome]) => {
      if (ctx.batchGeneration !== currentGen) return;
      if (outcome.status === "fulfilled") {
        const normalizedTemplate = outcome.value;
        const localCenterZ =
          typeof normalizedTemplate.userData.localCenterZ === "number"
            ? (normalizedTemplate.userData.localCenterZ as number)
            : 0;
        const localMinY =
          typeof normalizedTemplate.userData.localMinY === "number"
            ? (normalizedTemplate.userData.localMinY as number)
            : -0.8;
        const localMaxY =
          typeof normalizedTemplate.userData.localMaxY === "number"
            ? (normalizedTemplate.userData.localMaxY as number)
            : 0.8;

        ctx.rigs.forEach((rig) => {
          const coloredClone = normalizedTemplate.clone(true);
          coloredClone.traverse((obj) => {
            if (obj instanceof THREE.Mesh) {
              obj.material = rig.fabricMat;
              obj.castShadow = true;
              obj.receiveShadow = true;
              rig.volumeMeshes.push(obj);
            }
          });
          rig.shaderHandle.setCenterZ(localCenterZ);
          rig.shaderHandle.setBounds(localMinY, localMaxY);
          rig.garmentGroup.add(coloredClone);
        });
      }
      ctx.templateReady = true;
      setIsReady(true);
    });

    return () => {
      ctx.batchGeneration += 1;
      ctx.disposeCurrentRigs();
    };
  }, [items, enterFrom]);

  return (
    <div className="relative w-full">
      {/* Studio Garment Skeleton Loader while 3D garments initialize */}
      <AnimatePresence>
        {!isReady && (
          <motion.div
            key="rail-studio-loader"
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-none absolute inset-0 z-30"
          >
            <HangerRailStageSkeleton />
          </motion.div>
        )}
      </AnimatePresence>

      <div
        ref={mountRef}
        className="relative h-[460px] w-full select-none sm:h-[520px] lg:h-[560px]"
        aria-label="Interactive 3D clothing hanger rail"
      />
    </div>
  );
}
