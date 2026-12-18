"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import type { CategoryRailItem } from "@/data/categories/category-rail.data";

export interface ThreeHangerRailProps {
  items: CategoryRailItem[];
  selectedIndex: number | null;
  hoveredIndex: number | null;
  onHoverChange: (index: number | null) => void;
  onSelect: (index: number, origin?: { x: number; y: number }) => void;
}

interface GarmentRig {
  root: THREE.Group;
  swivelGroup: THREE.Group;
  garmentGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  isGlb: boolean;
  wasSelected: boolean;
  fabricMat: THREE.MeshStandardMaterial;
  frontPhotoMat: THREE.MeshStandardMaterial;
  backPhotoMat: THREE.MeshStandardMaterial;
  volumeMeshes: THREE.Mesh[];
  photoMeshes: THREE.Mesh[];
  currentRotY: number;
  currentX: number;
  velX: number;
  swingAngle: number;
  velSwing: number;
  entranceDelay: number;
  currentZ: number;
  currentScale: number;
  baseX: number;
  swayPhase: number;
}

const TEMPLATE_GLB_SRC = "/media/products/product1.glb";

/**
 * Subtle circular arc along Z so the horizontal rail curves gracefully around the viewer.
 */
function getRailZ(x: number): number {
  return 0.055 * x * x;
}

/**
 * Generates a subtle woven linen micro-bump texture so 3D garments have
 * realistic fabric grain and soft light falloff.
 */
function createLinenBumpTexture(): THREE.CanvasTexture {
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
 * Generates a crisp retail hang-tag CanvasTexture for badges like NEW, ONLY 3 LEFT, -18%.
 */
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

/**
 * Builds a 3D contoured walnut hanger + chrome swivel hook.
 */
function createHangerGroup(badge?: string): {
  hookGroup: THREE.Group;
  shoulderGroup: THREE.Group;
} {
  const hookGroup = new THREE.Group();
  const shoulderGroup = new THREE.Group();

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xd4d4d8,
    metalness: 0.92,
    roughness: 0.16,
  });

  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.055, 0.055, -0.045),
    new THREE.Vector3(0.0, 0.1, 0.0),
    new THREE.Vector3(-0.055, 0.055, 0.035),
    new THREE.Vector3(-0.025, -0.03, 0.015),
    new THREE.Vector3(0.0, -0.085, 0.0),
    new THREE.Vector3(0.0, -0.145, 0.0),
  ]);
  const hookGeo = new THREE.TubeGeometry(hookCurve, 24, 0.013, 10, false);
  const hookMesh = new THREE.Mesh(hookGeo, chromeMat);
  hookGroup.add(hookMesh);

  const collarGeo = new THREE.CylinderGeometry(0.022, 0.022, 0.04, 16);
  const collarMesh = new THREE.Mesh(collarGeo, chromeMat);
  collarMesh.position.set(0, -0.16, 0);
  hookGroup.add(collarMesh);

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0x4e3422,
    metalness: 0.08,
    roughness: 0.42,
  });

  const shoulderCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.36, -0.31, 0.02),
    new THREE.Vector3(-0.18, -0.22, 0.0),
    new THREE.Vector3(0.0, -0.19, 0.0),
    new THREE.Vector3(0.18, -0.22, 0.0),
    new THREE.Vector3(0.36, -0.31, 0.02),
  ]);
  const shoulderGeo = new THREE.TubeGeometry(shoulderCurve, 28, 0.022, 12, false);
  const shoulderMesh = new THREE.Mesh(shoulderGeo, woodMat);
  shoulderMesh.castShadow = true;
  shoulderGroup.add(shoulderMesh);

  if (badge) {
    const cordGeo = new THREE.CylinderGeometry(0.0035, 0.0035, 0.12, 6);
    const cordMat = new THREE.MeshBasicMaterial({ color: 0xa1a1aa });
    const cord = new THREE.Mesh(cordGeo, cordMat);
    cord.position.set(0.03, -0.24, 0.05);
    cord.rotation.z = -0.12;
    shoulderGroup.add(cord);

    const tagGeo = new THREE.BoxGeometry(0.24, 0.09, 0.007);
    const tagTex = createTagTexture(badge);
    const tagMat = new THREE.MeshStandardMaterial({
      map: tagTex,
      roughness: 0.5,
      metalness: 0.05,
    });
    const tagSideMat = new THREE.MeshStandardMaterial({ color: 0x18181b });
    const tagMesh = new THREE.Mesh(tagGeo, [
      tagSideMat,
      tagSideMat,
      tagSideMat,
      tagSideMat,
      tagMat,
      tagMat,
    ]);
    tagMesh.position.set(0.04, -0.32, 0.06);
    tagMesh.rotation.z = -0.08;
    shoulderGroup.add(tagMesh);
  }

  return { hookGroup, shoulderGroup };
}

/**
 * Samples the exact dominant fabric color from the center torso region of the garment image.
 */
function sampleGarmentColor(img: HTMLImageElement): THREE.Color {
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
      const alpha = data[i + 3];
      if (alpha > 210) {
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
 * Normalizes a loaded GLB scene to target height (1.62) and aligns collar beneath hanger.
 * Strips any embedded THREE.Light objects so scene studio lighting stays consistent.
 */
function normalizeGlbScene(sceneRoot: THREE.Group): THREE.Group {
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

  const targetHeight = 1.62;
  const scaleFactor = size.y > 0 ? targetHeight / size.y : 1;
  sceneRoot.scale.setScalar(scaleFactor);

  const scaledBox = new THREE.Box3().setFromObject(sceneRoot);
  const scaledCenter = new THREE.Vector3();
  scaledBox.getCenter(scaledCenter);

  sceneRoot.position.x -= scaledCenter.x;
  sceneRoot.position.z -= scaledCenter.z;
  sceneRoot.position.y -= scaledBox.max.y + 0.23;

  return sceneRoot;
}

/**
 * Sets up a garment rig with front/back photo planes (for click-to-front crisp product view)
 * and prepares its fabric material so the shared 25,253-vertex GLB mesh can be cloned onto it.
 */
function createGarmentShell(
  item: CategoryRailItem,
  loader: THREE.TextureLoader,
  bumpTex: THREE.CanvasTexture,
): {
  garmentGroup: THREE.Group;
  hitMesh: THREE.Mesh;
  fabricMat: THREE.MeshStandardMaterial;
  frontPhotoMat: THREE.MeshStandardMaterial;
  backPhotoMat: THREE.MeshStandardMaterial;
  photoMeshes: THREE.Mesh[];
} {
  const garmentGroup = new THREE.Group();
  const photoMeshes: THREE.Mesh[] = [];

  const fabricMat = new THREE.MeshStandardMaterial({
    color: 0x1c1c1c,
    roughness: 0.9,
    metalness: 0.02,
    bumpMap: bumpTex,
    bumpScale: 0.012,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 1,
    depthWrite: true,
  });

  // Curved Front & Back Product Photo Planes (visible only on click)
  const photoPlaneGeo = new THREE.PlaneGeometry(1.42, 1.78, 20, 24);
  const pPos = photoPlaneGeo.attributes.position;
  for (let i = 0; i < pPos.count; i++) {
    const x = pPos.getX(i);
    const y = pPos.getY(i);
    const curveZ = Math.cos(Math.min(1.25, Math.abs(x) * 1.35)) * 0.085;
    const drapeZ = Math.sin(x * 12) * 0.006 * (1 - (y + 0.89) / 1.78);
    pPos.setZ(i, curveZ + drapeZ);
  }
  photoPlaneGeo.computeVertexNormals();

  const frontPhotoMat = new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    alphaTest: 0.18,
    roughness: 0.82,
    metalness: 0.02,
    side: THREE.FrontSide,
  });

  const backPhotoMat = new THREE.MeshStandardMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
    alphaTest: 0.18,
    roughness: 0.86,
    metalness: 0.02,
    side: THREE.FrontSide,
  });

  const frontPhotoMesh = new THREE.Mesh(photoPlaneGeo, frontPhotoMat);
  frontPhotoMesh.position.set(0, -1.07, 0.14);
  frontPhotoMesh.renderOrder = 2;
  frontPhotoMesh.visible = false;
  garmentGroup.add(frontPhotoMesh);

  const backPhotoMesh = new THREE.Mesh(photoPlaneGeo, backPhotoMat);
  backPhotoMesh.position.set(0, -1.07, -0.14);
  backPhotoMesh.rotation.y = Math.PI;
  backPhotoMesh.renderOrder = 2;
  backPhotoMesh.visible = false;
  garmentGroup.add(backPhotoMesh);
  photoMeshes.push(frontPhotoMesh, backPhotoMesh);

  if (!item.glbSrc) {
    loader.load(item.cutoutSrc, (texture) => {
      texture.colorSpace = THREE.SRGBColorSpace;
      texture.anisotropy = 4;
      frontPhotoMat.map = texture;
      frontPhotoMat.needsUpdate = true;

      backPhotoMat.map = texture;
      backPhotoMat.needsUpdate = true;

      if (texture.image instanceof HTMLImageElement) {
        const sampled = sampleGarmentColor(texture.image);
        fabricMat.color.copy(sampled);
        fabricMat.needsUpdate = true;
      }
    });
  }

  const hitGeo = new THREE.BoxGeometry(0.95, 1.95, 0.55);
  const hitMat = new THREE.MeshBasicMaterial({ visible: false });
  const hitMesh = new THREE.Mesh(hitGeo, hitMat);
  hitMesh.position.set(0, -1.02, 0);
  garmentGroup.add(hitMesh);

  return {
    garmentGroup,
    hitMesh,
    fabricMat,
    frontPhotoMat,
    backPhotoMat,
    photoMeshes,
  };
}

/**
 * Interactive Three.js 3D Clothing Hanger Rail:
 * - Uses product1.glb's real 25,253-vertex sculpted 3D mesh for ALL garments in side-profile,
 *   re-skinned to each shirt's exact sampled fabric color + linen bump texture.
 * - Clicking any photo-backed shirt cleanly displays its crisp front product photo.
 */
export function ThreeHangerRail({
  items,
  selectedIndex,
  hoveredIndex,
  onHoverChange,
  onSelect,
}: ThreeHangerRailProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    selectedIndex,
    hoveredIndex,
    pointerX: 0,
    pointerY: 0,
  });

  const callbacksRef = useRef({ onHoverChange, onSelect });

  useEffect(() => {
    stateRef.current.selectedIndex = selectedIndex;
    stateRef.current.hoveredIndex = hoveredIndex;
  }, [selectedIndex, hoveredIndex]);

  useEffect(() => {
    callbacksRef.current = { onHoverChange, onSelect };
  }, [onHoverChange, onSelect]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 540;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 40);
    camera.position.set(0, -0.78, width < 640 ? 6.4 : width < 1024 ? 5.3 : 4.55);
    camera.lookAt(0, -0.96, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.94;
    container.appendChild(renderer.domElement);

    // Balanced Studio Lighting
    const hemiLight = new THREE.HemisphereLight(0xffffff, 0xd6d3d1, 0.65);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfffaf0, 0.85);
    keyLight.position.set(2.5, 4.5, 5.2);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xe2e8f0, 0.45);
    rimLight.position.set(-4, 2.5, -3.5);
    scene.add(rimLight);

    // Full-Width Gently Curved (Circular) 3D Brushed-Steel Closet Rail
    const railPoints: THREE.Vector3[] = [];
    for (let x = -11; x <= 11; x += 0.5) {
      railPoints.push(new THREE.Vector3(x, 0.03, getRailZ(x)));
    }
    const railCurve = new THREE.CatmullRomCurve3(railPoints);
    const railGeo = new THREE.TubeGeometry(railCurve, 88, 0.03, 20, false);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0xd4d4d8,
      metalness: 0.9,
      roughness: 0.18,
    });
    const railMesh = new THREE.Mesh(railGeo, railMat);
    scene.add(railMesh);

    const textureLoader = new THREE.TextureLoader();
    const gltfLoader = new GLTFLoader();
    const bumpTex = createLinenBumpTexture();
    const spacing = width < 640 ? 0.64 : 0.76;
    const totalWidth = (items.length - 1) * spacing;
    const rigs: GarmentRig[] = [];
    const hitTargets: THREE.Object3D[] = [];

    const sideRotY = -1.18;

    items.forEach((item, index) => {
      const baseX = -totalWidth / 2 + index * spacing;
      // Start off-screen to the right so garments slide in & swing naturally on load
      const startX = baseX + 5.2 + index * 0.55;

      const root = new THREE.Group();
      root.position.set(startX, 0, getRailZ(startX));

      const { hookGroup, shoulderGroup } = createHangerGroup(item.badge);
      root.add(hookGroup);

      const swivelGroup = new THREE.Group();
      swivelGroup.add(shoulderGroup);

      const {
        garmentGroup,
        hitMesh,
        fabricMat,
        frontPhotoMat,
        backPhotoMat,
        photoMeshes,
      } = createGarmentShell(item, textureLoader, bumpTex);
      hitMesh.userData.index = index;
      swivelGroup.add(garmentGroup);

      swivelGroup.rotation.y = sideRotY;
      root.add(swivelGroup);
      scene.add(root);

      hitTargets.push(hitMesh);
      rigs.push({
        root,
        swivelGroup,
        garmentGroup,
        hitMesh,
        isGlb: Boolean(item.glbSrc),
        wasSelected: false,
        fabricMat,
        frontPhotoMat,
        backPhotoMat,
        volumeMeshes: [],
        photoMeshes,
        currentRotY: sideRotY,
        currentX: startX,
        velX: 0,
        swingAngle: -0.18,
        velSwing: 0,
        entranceDelay: 0.12 + index * 0.14,
        currentZ: 0,
        currentScale: 1,
        baseX,
        swayPhase: index * 1.15,
      });
    });

    let templateReady = false;

    // Load product1.glb once and clone its real 25,253-vertex 3D mesh across all garments,
    // plus a slim solid inner lining core inside the torso so zero mesh holes ever show through.
    const innerCoreGeo = new THREE.CylinderGeometry(0.18, 0.21, 1.28, 20, 8);
    innerCoreGeo.scale(1, 1, 0.34);
    const glbLiningMat = new THREE.MeshStandardMaterial({
      color: 0x0b0b0b,
      roughness: 0.92,
      metalness: 0.02,
    });

    gltfLoader.load(TEMPLATE_GLB_SRC, (gltf) => {
      const normalizedTemplate = normalizeGlbScene(gltf.scene);

      rigs.forEach((rig) => {
        if (rig.isGlb) {
          const originalClone = normalizedTemplate.clone(true);
          rig.garmentGroup.add(originalClone);

          const glbLining = new THREE.Mesh(innerCoreGeo, glbLiningMat);
          glbLining.position.set(0, -1.04, 0);
          rig.garmentGroup.add(glbLining);
          return;
        }

        // Photo-backed items get a cloned 25,253-vertex 3D mesh + matching inner lining
        const coloredClone = normalizedTemplate.clone(true);
        coloredClone.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.material = rig.fabricMat;
            obj.castShadow = true;
            obj.receiveShadow = true;
            rig.volumeMeshes.push(obj);
          }
        });
        rig.garmentGroup.add(coloredClone);

        const liningMesh = new THREE.Mesh(innerCoreGeo, rig.fabricMat);
        liningMesh.position.set(0, -1.04, 0);
        rig.volumeMeshes.push(liningMesh);
        rig.garmentGroup.add(liningMesh);
      });

      templateReady = true;
    });

    // Raycaster for 3D hover & click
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

    const handlePointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      const hitIndex =
        hits.length > 0 && typeof hits[0].object.userData.index === "number"
          ? (hits[0].object.userData.index as number)
          : null;

      renderer.domElement.style.cursor = hitIndex !== null ? "pointer" : "default";
      if (hitIndex !== stateRef.current.hoveredIndex) {
        callbacksRef.current.onHoverChange(hitIndex);
      }
    };

    const handlePointerLeave = () => {
      renderer.domElement.style.cursor = "default";
      if (stateRef.current.hoveredIndex !== null) {
        callbacksRef.current.onHoverChange(null);
      }
    };

    const handleClick = (e: MouseEvent) => {
      updatePointer(e.clientX, e.clientY);
      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(hitTargets, false);
      if (hits.length > 0 && typeof hits[0].object.userData.index === "number") {
        const idx = hits[0].object.userData.index as number;
        const rig = rigs[idx];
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

    renderer.domElement.addEventListener("pointermove", handlePointerMove);
    renderer.domElement.addEventListener("pointerleave", handlePointerLeave);
    renderer.domElement.addEventListener("click", handleClick);

    const handleResize = () => {
      if (!container) return;
      const nextW = container.clientWidth || window.innerWidth;
      const nextH = container.clientHeight || 540;
      camera.aspect = nextW / nextH;
      camera.position.z = nextW < 640 ? 6.4 : nextW < 1024 ? 5.3 : 4.55;
      camera.updateProjectionMatrix();
      renderer.setSize(nextW, nextH);
    };
    window.addEventListener("resize", handleResize);

    // 60fps deterministic spring physics animation loop (starts cleanly once GLB is ready)
    let rafId = 0;
    const clock = new THREE.Clock();
    let elapsed = 0;
    let entranceTime = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.024);
      elapsed += dt;
      if (templateReady) {
        entranceTime += dt;
      }
      const { selectedIndex: sel, hoveredIndex: hov, pointerX } =
        stateRef.current;

      rigs.forEach((rig, idx) => {
        const isHovered = hov === idx;
        const isSelected = sel === idx;
        const activeFocusIdx = hov !== null ? hov : sel;

        const targetRotY = isHovered
          ? pointerX * 0.08
          : isSelected
            ? pointerX * 0.08
            : sideRotY;

        const partOffset =
          activeFocusIdx === null
            ? 0
            : idx < activeFocusIdx
              ? -0.58
              : idx > activeFocusIdx
                ? 0.58
                : 0;
        const targetX = rig.baseX + partOffset;
        const targetZOffset = isHovered || isSelected ? 0.5 : 0;
        const targetScale =
          isHovered || isSelected ? 1.12 : activeFocusIdx !== null ? 0.96 : 1;

        // Smooth, unhurried underdamped spring along the curved rail
        if (templateReady && entranceTime >= rig.entranceDelay) {
          const forceX = (targetX - rig.currentX) * 28;
          rig.velX = (rig.velX + forceX * dt) * Math.exp(-5.4 * dt);
          rig.currentX += rig.velX * dt;

          // Couple horizontal deceleration into graceful pendulum hanger swing
          const swingTorque = -forceX * 0.0085 - rig.swingAngle * 18;
          rig.velSwing = (rig.velSwing + swingTorque * dt) * Math.exp(-2.8 * dt);
          rig.swingAngle += rig.velSwing * dt;
        }

        const lerpFactor = 0.12;
        rig.currentRotY += (targetRotY - rig.currentRotY) * lerpFactor;
        rig.currentZ += (targetZOffset - rig.currentZ) * lerpFactor;
        rig.currentScale += (targetScale - rig.currentScale) * lerpFactor;

        rig.root.position.x = rig.currentX;
        rig.root.position.z = getRailZ(rig.currentX) + rig.currentZ;
        // Align hanger subtly tangent to the circular rail arc
        rig.root.rotation.y = -Math.atan(0.11 * rig.currentX) * 0.45;
        rig.root.scale.setScalar(rig.currentScale);

        if (!rig.isGlb) {
          const showFront = isHovered || isSelected;
          if (showFront && !rig.wasSelected) {
            rig.currentRotY = Math.max(rig.currentRotY, -0.42);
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
        }

        const idleSway = Math.sin(elapsed * 1.1 + rig.swayPhase) * 0.01;
        rig.swivelGroup.rotation.y = rig.currentRotY;
        rig.swivelGroup.rotation.z = rig.swingAngle + idleSway;
      });

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      renderer.domElement.removeEventListener("pointermove", handlePointerMove);
      renderer.domElement.removeEventListener("pointerleave", handlePointerLeave);
      renderer.domElement.removeEventListener("click", handleClick);
      bumpTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [items]);

  return (
    <div
      ref={mountRef}
      className="relative h-[460px] w-full select-none sm:h-[520px] lg:h-[560px]"
      aria-label="Interactive 3D clothing hanger rail"
    />
  );
}
