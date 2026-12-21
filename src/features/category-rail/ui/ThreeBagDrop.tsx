"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import {
  attachFrontBackGarmentShader,
  createFallbackFabricTexture,
  getGarmentFabricTexture,
} from "../lib/three-garment-texture";
import {
  createLinenBumpTexture,
  getCachedGlbTemplate,
} from "../lib/three-garment.utils";

export type BagAnimPhase = "idle" | "open" | "dropping" | "added";

export interface ThreeBagDropProps {
  phase: BagAnimPhase;
  productSrc: string;
}

/**
 * Generates crisp front branding CanvasTexture for the 3D OMNI General Store bag.
 */
function createBagFrontTexture(showAdded: boolean): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext("2d");

  if (ctx) {
    // Deep matte-obsidian paper gradient
    const grad = ctx.createLinearGradient(0, 0, 0, 640);
    grad.addColorStop(0, "#1c1c1a");
    grad.addColorStop(0.5, "#111110");
    grad.addColorStop(1, "#080807");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 640);

    // Subtle top fold crease
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(0, 96);
    ctx.lineTo(512, 96);
    ctx.stroke();

    // Metallic eyelets
    for (const ex of [168, 344]) {
      ctx.beginPath();
      ctx.arc(ex, 62, 11, 0, Math.PI * 2);
      ctx.fillStyle = "#2b2b28";
      ctx.fill();
      ctx.strokeStyle = "#a1a1aa";
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // OMNI wordmark
    ctx.fillStyle = "#f5f5f4";
    ctx.font = "600 48px ui-sans-serif, system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("O M N I", 256, 305);

    ctx.fillStyle = "rgba(245,245,244,0.58)";
    ctx.font = "500 18px ui-monospace, SFMono-Regular, Menlo, monospace";
    ctx.fillText("G E N E R A L   S T O R E", 256, 355);

    if (showAdded) {
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.beginPath();
      ctx.roundRect(156, 455, 200, 56, 28);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.4)";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = "#ffffff";
      ctx.font = "600 22px ui-monospace, SFMono-Regular, Menlo, monospace";
      ctx.fillText("✓  ADDED", 256, 484);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/**
 * Builds a real 3D OMNI Boutique Shopping Bag + 3D Garment drop animation using Three.js.
 */
export function ThreeBagDrop({ phase, productSrc }: ThreeBagDropProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const phaseRef = useRef<BagAnimPhase>(phase);
  const dropProgressRef = useRef(0);
  const bagMatRef = useRef<{
    frontMat: THREE.MeshStandardMaterial;
    texDefault: THREE.CanvasTexture;
    texAdded: THREE.CanvasTexture;
  } | null>(null);

  useEffect(() => {
    phaseRef.current = phase;
    if (phase === "dropping") {
      dropProgressRef.current = 0;
    }
    if (bagMatRef.current) {
      bagMatRef.current.frontMat.map =
        phase === "added"
          ? bagMatRef.current.texAdded
          : bagMatRef.current.texDefault;
      bagMatRef.current.frontMat.needsUpdate = true;
    }
  }, [phase]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 280;
    const height = container.clientHeight || 280;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 30);
    camera.position.set(0, 0.68, 4.9);
    camera.lookAt(0, 0.2, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.98;
    container.appendChild(renderer.domElement);

    // Balanced Studio Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd6d3d1, 0.75);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 1.15);
    key.position.set(2.5, 4, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe2e8f0, 0.65);
    rim.position.set(-3, 2, -2.5);
    scene.add(rim);

    // 3D Bag Root Group
    const bagGroup = new THREE.Group();
    bagGroup.position.set(0, -0.45, 0);
    bagGroup.rotation.y = -0.34;
    bagGroup.rotation.x = 0.14;
    scene.add(bagGroup);

    const texDefault = createBagFrontTexture(false);
    const texAdded = createBagFrontTexture(true);

    const sideMat = new THREE.MeshStandardMaterial({
      color: 0x10100f,
      roughness: 0.85,
      metalness: 0.05,
    });
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x050505,
      roughness: 0.95,
      side: THREE.BackSide,
    });
    const frontMat = new THREE.MeshStandardMaterial({
      map: texDefault,
      roughness: 0.72,
      metalness: 0.08,
    });

    // Hollow-top 3D Bag Shell (front, back, left, right, bottom)
    const bagW = 1.02;
    const bagH = 1.24;
    const bagD = 0.44;
    const wallT = 0.025;

    const frontWall = new THREE.Mesh(
      new THREE.BoxGeometry(bagW, bagH, wallT),
      [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat],
    );
    frontWall.position.set(0, 0, bagD / 2);
    bagGroup.add(frontWall);

    const backWall = new THREE.Mesh(
      new THREE.BoxGeometry(bagW, bagH, wallT),
      sideMat,
    );
    backWall.position.set(0, 0, -bagD / 2);
    bagGroup.add(backWall);

    const leftWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, bagH, bagD),
      sideMat,
    );
    leftWall.position.set(-bagW / 2, 0, 0);
    bagGroup.add(leftWall);

    const rightWall = new THREE.Mesh(
      new THREE.BoxGeometry(wallT, bagH, bagD),
      sideMat,
    );
    rightWall.position.set(bagW / 2, 0, 0);
    bagGroup.add(rightWall);

    const bottomWall = new THREE.Mesh(
      new THREE.BoxGeometry(bagW, wallT, bagD),
      sideMat,
    );
    bottomWall.position.set(0, -bagH / 2, 0);
    bagGroup.add(bottomWall);

    // Dark interior cavity
    const innerBox = new THREE.Mesh(
      new THREE.BoxGeometry(bagW - 0.04, bagH - 0.04, bagD - 0.04),
      innerMat,
    );
    bagGroup.add(innerBox);

    // 3D Braided Cord Handles (front + back)
    const handleMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      roughness: 0.45,
      metalness: 0.2,
    });
    for (const zSign of [-1, 1]) {
      const handleCurve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.18, bagH / 2 - 0.12, zSign * (bagD / 2)),
        new THREE.Vector3(-0.15, bagH / 2 + 0.24, zSign * (bagD / 2 - 0.02)),
        new THREE.Vector3(0, bagH / 2 + 0.34, zSign * (bagD / 2 - 0.03)),
        new THREE.Vector3(0.15, bagH / 2 + 0.24, zSign * (bagD / 2 - 0.02)),
        new THREE.Vector3(0.18, bagH / 2 - 0.12, zSign * (bagD / 2)),
      ]);
      const handleMesh = new THREE.Mesh(
        new THREE.TubeGeometry(handleCurve, 24, 0.018, 10, false),
        handleMat,
      );
      bagGroup.add(handleMesh);
    }

    // Articulated 3D Top Flap that closes when the garment lands inside
    const flapPivot = new THREE.Group();
    flapPivot.position.set(0, bagH / 2, -bagD / 2);
    const flapMesh = new THREE.Mesh(
      new THREE.BoxGeometry(bagW + 0.02, 0.025, bagD + 0.03),
      sideMat,
    );
    flapMesh.position.set(0, 0, bagD / 2);
    flapPivot.add(flapMesh);
    flapPivot.rotation.x = -1.65; // starts open
    bagGroup.add(flapPivot);

    bagMatRef.current = { frontMat, texDefault, texAdded };

    // 3D Garment Copy that rises up and drops cleanly into the open bag
    const dropGarmentGroup = new THREE.Group();
    dropGarmentGroup.visible = false;
    scene.add(dropGarmentGroup);

    const bumpTex = createLinenBumpTexture();
    const fallbackTex = createFallbackFabricTexture();
    const garmentMat = new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      map: fallbackTex,
      roughness: 0.86,
      metalness: 0.02,
      sheen: 0.7,
      sheenRoughness: 0.5,
      sheenColor: new THREE.Color(0x525252),
      bumpMap: bumpTex,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
      transparent: false,
      depthWrite: true,
    });
    const shaderHandle = attachFrontBackGarmentShader(garmentMat, fallbackTex);

    let isDisposed = false;

    getGarmentFabricTexture(productSrc)
      .then(({ frontMap, backMap, sheenColor }) => {
        if (isDisposed) return;
        garmentMat.color.setHex(0xffffff);
        garmentMat.map = frontMap;
        shaderHandle.setBackMap(backMap);
        garmentMat.sheenColor.copy(sheenColor);
        garmentMat.needsUpdate = true;
      })
      .catch((error: unknown) => {
        console.warn("[ThreeBagDrop] Failed to load garment texture:", error);
      });

    getCachedGlbTemplate()
      .then((normalizedTemplate) => {
        if (isDisposed) return;
        const model = new THREE.Group();
        model.add(normalizedTemplate.clone(true));
        model.traverse((obj) => {
          if (obj instanceof THREE.Mesh) {
            obj.material = garmentMat;
          }
        });

        model.updateMatrixWorld(true);
        const box = new THREE.Box3().setFromObject(model);
        const size = new THREE.Vector3();
        box.getSize(size);
        const scale = size.y > 0 ? 0.95 / size.y : 1;
        model.scale.setScalar(scale);

        model.updateMatrixWorld(true);
        const sBox = new THREE.Box3().setFromObject(model);
        const sCenter = new THREE.Vector3();
        sBox.getCenter(sCenter);
        model.position.sub(sCenter);

        const localCenterZ =
          typeof normalizedTemplate.userData.localCenterZ === "number"
            ? (normalizedTemplate.userData.localCenterZ as number)
            : 0;
        shaderHandle.setCenterZ(localCenterZ);
        dropGarmentGroup.add(model);
      })
      .catch((error: unknown) => {
        console.warn("[ThreeBagDrop] Failed to load cached GLB template:", error);
      });

    let rafId = 0;
    const clock = new THREE.Clock();
    let currentFlapX = -1.72;
    let bagBounceY = 0;
    let velBounceY = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.025);
      const curPhase = phaseRef.current;

      // Flap target: open (-1.72) while open/dropping, closed (0.04) when added
      const targetFlapX = curPhase === "added" ? 0.04 : -1.72;
      currentFlapX += (targetFlapX - currentFlapX) * 0.12;
      flapPivot.rotation.x = currentFlapX;

      if (curPhase === "open") {
        // Poised clearly above the open mouth of the 3D bag before dropping in
        dropGarmentGroup.visible = true;
        dropGarmentGroup.position.set(0, 1.08, 0.04);
        dropGarmentGroup.scale.setScalar(0.76);
        dropGarmentGroup.rotation.set(0, -0.22 + Math.sin(clock.elapsedTime * 2) * 0.04, 0);
      } else if (curPhase === "dropping") {
        dropProgressRef.current = Math.min(
          1,
          dropProgressRef.current + dt * 1.25,
        );
        const t = dropProgressRef.current;
        // Smooth ease-in-out curve straight down into the open bag cavity
        const ease = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;

        dropGarmentGroup.visible = t < 0.94;
        const dropY = THREE.MathUtils.lerp(1.08, -0.34, ease);
        const dropScale = THREE.MathUtils.lerp(0.76, 0.3, ease);

        dropGarmentGroup.position.set(0, dropY, THREE.MathUtils.lerp(0.04, 0, ease));
        dropGarmentGroup.scale.setScalar(dropScale);
        dropGarmentGroup.rotation.set(0, -0.22 + ease * 0.55, 0);

        // Trigger weighted catch bounce right as garment enters bag
        if (t > 0.72 && velBounceY === 0 && Math.abs(bagBounceY) < 0.01) {
          velBounceY = -1.25;
        }
      } else {
        dropGarmentGroup.visible = false;
      }

      // Weighted spring catch bounce on the 3D bag
      const forceY = -bagBounceY * 52;
      velBounceY = (velBounceY + forceY * dt) * Math.exp(-6.5 * dt);
      bagBounceY += velBounceY * dt;

      bagGroup.position.y = -0.45 + bagBounceY;
      bagGroup.rotation.x = 0.14 - bagBounceY * 0.4;
      bagGroup.rotation.y = -0.34 + Math.sin(clock.elapsedTime * 1.4) * 0.04;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      isDisposed = true;
      cancelAnimationFrame(rafId);
      bagGroup.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry.dispose();
        }
      });
      sideMat.dispose();
      innerMat.dispose();
      frontMat.dispose();
      handleMat.dispose();
      bumpTex.dispose();
      fallbackTex.dispose();
      garmentMat.dispose();
      texDefault.dispose();
      texAdded.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [productSrc]);

  return (
    <div
      ref={mountRef}
      className="h-[250px] w-[250px] select-none sm:h-[270px] sm:w-[270px]"
      aria-label="3D OMNI shopping bag animation"
    />
  );
}

