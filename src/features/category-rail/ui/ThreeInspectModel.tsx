"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export interface ThreeInspectModelProps {
  colorSrc: string;
  isGlb?: boolean;
  variantKey: string;
  sizeScale?: number;
}

const TEMPLATE_GLB_SRC = "/media/products/product1.glb";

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

function sampleColorFromUrl(
  url: string,
  onColor: (color: THREE.Color) => void,
) {
  const img = new Image();
  img.crossOrigin = "anonymous";
  img.onload = () => {
    try {
      const canvas = document.createElement("canvas");
      canvas.width = 48;
      canvas.height = 48;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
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
      if (count > 0) {
        const c = new THREE.Color();
        c.setRGB(
          r / count / 255,
          g / count / 255,
          b / count / 255,
          THREE.SRGBColorSpace,
        );
        onColor(c);
      }
    } catch {
      // ignore cross-origin issues
    }
  };
  img.src = url;
}

/**
 * Transparent 360° Interactive 3D Garment Viewer for Section 2 Quick-Inspect:
 * - Zero background (transparent WebGL alpha).
 * - Smooth 360° drag-to-spin + gentle idle rotation.
 * - On Size/Colour variant change: performs a 180° evaporate-turn and swaps cleanly in place.
 */
export function ThreeInspectModel({
  colorSrc,
  isGlb = false,
  variantKey,
  sizeScale = 1,
}: ThreeInspectModelProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    colorSrc,
    sizeScale,
    targetSizeScale: sizeScale,
    evapPhase: "idle" as "idle" | "out" | "in",
    opacity: 1,
    spinBoost: 0,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    rotY: -0.25,
    velRotY: 0,
    rotX: 0.04,
    pendingColor: null as THREE.Color | null,
  });

  const prevVariantRef = useRef(variantKey);

  // Trigger 180° evaporate-turn when variant (size or colour) changes
  useEffect(() => {
    stateRef.current.colorSrc = colorSrc;
    stateRef.current.targetSizeScale = sizeScale;

    sampleColorFromUrl(colorSrc, (c) => {
      stateRef.current.pendingColor = c;
    });

    if (prevVariantRef.current !== variantKey) {
      prevVariantRef.current = variantKey;
      stateRef.current.evapPhase = "out";
      stateRef.current.spinBoost = Math.PI;
    }
  }, [colorSrc, variantKey, sizeScale]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 340;
    const height = container.clientHeight || 410;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 30);
    camera.position.set(0, 0.05, 3.65);
    camera.lookAt(0, -0.02, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.96;
    container.appendChild(renderer.domElement);

    // Balanced Studio Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd6d3d1, 0.72);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 1.0);
    key.position.set(2.5, 4, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe2e8f0, 0.55);
    rim.position.set(-3, 2, -2.5);
    scene.add(rim);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const bumpTex = createLinenBumpTexture();
    const fabricMat = new THREE.MeshStandardMaterial({
      color: 0x1c1c1c,
      roughness: 0.9,
      metalness: 0.02,
      bumpMap: bumpTex,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 1,
    });

    sampleColorFromUrl(stateRef.current.colorSrc, (c) => {
      fabricMat.color.copy(c);
      fabricMat.needsUpdate = true;
    });

    const glbMaterials: THREE.Material[] = [];
    const glbMeshes: { mesh: THREE.Mesh; originalMat: THREE.Material }[] = [];
    let coreMeshRef: THREE.Mesh | null = null;
    let coreOrigMat: THREE.Material | null = null;

    const gltfLoader = new GLTFLoader();
    gltfLoader.load(TEMPLATE_GLB_SRC, (gltf) => {
      const model = gltf.scene;
      const lights: THREE.Object3D[] = [];

      model.traverse((obj) => {
        if (obj instanceof THREE.Light) {
          obj.intensity = 0;
          lights.push(obj);
        } else if (obj instanceof THREE.Mesh) {
          if (isGlb) {
            if (obj.material instanceof THREE.Material) {
              obj.material.side = THREE.DoubleSide;
              obj.material.transparent = true;
              glbMaterials.push(obj.material);
              glbMeshes.push({ mesh: obj, originalMat: obj.material });
            }
          } else {
            obj.material = fabricMat;
          }
        }
      });
      for (const l of lights) l.removeFromParent();

      const box = new THREE.Box3().setFromObject(model);
      const size = new THREE.Vector3();
      box.getSize(size);
      const normScale = size.y > 0 ? 1.88 / size.y : 1;
      model.scale.setScalar(normScale);

      const sBox = new THREE.Box3().setFromObject(model);
      const sCenter = new THREE.Vector3();
      sBox.getCenter(sCenter);
      model.position.sub(sCenter);

      modelGroup.add(model);

      // Solid inner lining core to guarantee zero holes
      const coreGeo = new THREE.CylinderGeometry(0.21, 0.24, 1.48, 20, 8);
      coreGeo.scale(1, 1, 0.34);
      const coreMat = isGlb
        ? new THREE.MeshStandardMaterial({
            color: 0x0b0b0b,
            roughness: 0.92,
            transparent: true,
            opacity: 1,
          })
        : fabricMat;
      if (isGlb) glbMaterials.push(coreMat);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.set(0, -0.02, 0);
      coreMeshRef = coreMesh;
      coreOrigMat = coreMat;
      modelGroup.add(coreMesh);
    });

    // Pointer 360° Drag-to-Orbit handlers
    const canvas = renderer.domElement;
    canvas.style.cursor = "grab";

    const handlePointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastPointerX = e.clientX;
      stateRef.current.lastPointerY = e.clientY;
      canvas.style.cursor = "grabbing";
      canvas.setPointerCapture(e.pointerId);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (!stateRef.current.isDragging) return;
      const dx = e.clientX - stateRef.current.lastPointerX;
      const dy = e.clientY - stateRef.current.lastPointerY;
      stateRef.current.lastPointerX = e.clientX;
      stateRef.current.lastPointerY = e.clientY;

      stateRef.current.rotY += dx * 0.012;
      stateRef.current.velRotY = dx * 0.012;
      stateRef.current.rotX = Math.max(
        -0.25,
        Math.min(0.28, stateRef.current.rotX + dy * 0.004),
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      stateRef.current.isDragging = false;
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener("pointerdown", handlePointerDown);
    canvas.addEventListener("pointermove", handlePointerMove);
    canvas.addEventListener("pointerup", handlePointerUp);
    canvas.addEventListener("pointercancel", handlePointerUp);

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 340;
      const nh = container.clientHeight || 410;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener("resize", handleResize);

    let rafId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.025);
      const st = stateRef.current;

      // 360° gentle idle spin + inertia when not dragging
      if (!st.isDragging) {
        st.velRotY *= Math.exp(-5 * dt);
        st.rotY += st.velRotY + 0.36 * dt;
        st.rotX += (0.04 - st.rotX) * 0.05;
      }

      // 180° Evaporate-Turn on variant change
      if (st.spinBoost > 0.001) {
        const step = st.spinBoost * Math.min(1, dt * 6.5);
        st.rotY += step;
        st.spinBoost -= step;
      }

      if (st.evapPhase === "out") {
        st.opacity = Math.max(0, st.opacity - dt * 3.8);
        if (st.opacity <= 0.02) {
          // Swap fabric color & size at midpoint of the 180° turn (including for GLB items)
          if (st.pendingColor) {
            fabricMat.color.copy(st.pendingColor);
            fabricMat.needsUpdate = true;
            if (isGlb) {
              const useOriginal = st.colorSrc.includes("cutout.webp");
              for (const entry of glbMeshes) {
                entry.mesh.material = useOriginal
                  ? entry.originalMat
                  : fabricMat;
              }
              if (coreMeshRef && coreOrigMat) {
                coreMeshRef.material = useOriginal ? coreOrigMat : fabricMat;
              }
            }
          }
          st.sizeScale = st.targetSizeScale;
          st.evapPhase = "in";
        }
      } else if (st.evapPhase === "in") {
        st.opacity = Math.min(1, st.opacity + dt * 3.4);
        if (st.opacity >= 0.99) {
          st.opacity = 1;
          st.evapPhase = "idle";
        }
      } else {
        st.sizeScale += (st.targetSizeScale - st.sizeScale) * 0.12;
      }

      // Apply opacity & evaporate scale/lift
      fabricMat.opacity = st.opacity;
      for (const m of glbMaterials) {
        m.opacity = st.opacity;
      }

      const evapLiftY = (1 - st.opacity) * 0.1;
      const evapScale = st.sizeScale * (0.9 + st.opacity * 0.1);

      modelGroup.rotation.y = st.rotY;
      modelGroup.rotation.x = st.rotX;
      modelGroup.position.y = evapLiftY;
      modelGroup.scale.setScalar(evapScale);

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      bumpTex.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [isGlb]);

  return (
    <div
      ref={mountRef}
      className="h-full w-full select-none"
      aria-label="Interactive 360 degree 3D garment model"
    />
  );
}

