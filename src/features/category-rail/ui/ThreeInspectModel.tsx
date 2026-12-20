"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import {
  applyContinuousGarmentUvs,
  attachFrontBackGarmentShader,
  createFallbackFabricTexture,
  getGarmentFabricTexture,
  type GarmentFabricTextureResult,
} from "../lib/three-garment-texture";
import {
  createLinenBumpTexture,
  DEFAULT_GARMENT_GLB_SRC,
} from "../lib/three-garment.utils";

export interface ThreeInspectModelProps {
  colorSrc: string;
  variantKey: string;
  sizeScale?: number;
  glbSrc?: string;
}

/**
 * Transparent 360° Interactive 3D Garment Viewer for Section 2 Quick-Inspect:
 * - Zero background (transparent WebGL alpha).
 * - Smooth 360° drag-to-spin + gentle idle rotation.
 * - On Size/Colour variant change: performs a 180° evaporate-turn and swaps cleanly in place.
 */
export function ThreeInspectModel({
  colorSrc,
  variantKey,
  sizeScale = 1,
  glbSrc,
}: ThreeInspectModelProps) {
  const mountRef = useRef<HTMLDivElement>(null);

  const stateRef = useRef({
    colorSrc,
    sizeScale,
    targetSizeScale: sizeScale,
    spinBoost: 0,
    pendingSwap: false,
    isDragging: false,
    lastPointerX: 0,
    lastPointerY: 0,
    rotY: -0.25,
    velRotY: 0,
    rotX: 0.04,
    pendingTexture: null as GarmentFabricTextureResult | null,
  });

  const prevVariantRef = useRef(variantKey);

  // Trigger 360° turn when variant (size or colour) changes
  useEffect(() => {
    stateRef.current.colorSrc = colorSrc;
    stateRef.current.targetSizeScale = sizeScale;
    stateRef.current.pendingTexture = null;

    let cancelled = false;
    getGarmentFabricTexture(colorSrc)
      .then((result) => {
        if (!cancelled) {
          stateRef.current.pendingTexture = result;
        }
      })
      .catch((error: unknown) => {
        console.warn(
          "[ThreeInspectModel] Failed to preload variant texture:",
          error,
        );
      });

    if (prevVariantRef.current !== variantKey) {
      prevVariantRef.current = variantKey;
      stateRef.current.pendingSwap = true;
      stateRef.current.spinBoost = Math.PI * 2;
    }

    return () => {
      cancelled = true;
    };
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
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.9;
    container.appendChild(renderer.domElement);

    // Subtle studio reflections for metallic buttons/brocade without washing out dark fabrics
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRenderTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRenderTarget.texture;
    scene.environmentIntensity = 0.22;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Balanced Studio Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0xd6d3d1, 0.48);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfffaf0, 0.74);
    key.position.set(2.5, 4, 4.5);
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xe2e8f0, 0.3);
    rim.position.set(-3, 2, -2.5);
    scene.add(rim);

    const modelGroup = new THREE.Group();
    scene.add(modelGroup);

    const bumpTex = createLinenBumpTexture();
    const fallbackTex = createFallbackFabricTexture();
    const fabricMat = new THREE.MeshPhysicalMaterial({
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
      opacity: 1,
    });
    const shaderHandle = attachFrontBackGarmentShader(fabricMat, fallbackTex);

    const coreMat = new THREE.MeshPhysicalMaterial({
      color: 0x1c1c1c,
      roughness: 0.9,
      metalness: 0.02,
      bumpMap: bumpTex,
      bumpScale: 0.012,
      side: THREE.DoubleSide,
      transparent: false,
      depthWrite: true,
      opacity: 1,
    });

    let isDisposed = false;

    const applyFabricTexture = (texResult: GarmentFabricTextureResult) => {
      fabricMat.color.setHex(0xffffff);
      fabricMat.map = texResult.frontMap;
      shaderHandle.setBackMap(texResult.backMap);
      fabricMat.sheenColor.copy(texResult.sheenColor);
      fabricMat.needsUpdate = true;

      coreMat.color.copy(texResult.dominantColor);
      coreMat.sheenColor.copy(texResult.sheenColor);
      coreMat.needsUpdate = true;
    };

    getGarmentFabricTexture(stateRef.current.colorSrc)
      .then((result) => {
        if (!isDisposed) {
          applyFabricTexture(result);
        }
      })
      .catch((error: unknown) => {
        console.warn(
          "[ThreeInspectModel] Failed to load initial garment texture:",
          error,
        );
      });

    const gltfLoader = new GLTFLoader();
    gltfLoader.load(glbSrc || DEFAULT_GARMENT_GLB_SRC, (gltf) => {
      if (isDisposed) return;
      const model = gltf.scene;
      const lights: THREE.Object3D[] = [];

      model.traverse((obj) => {
        if (obj instanceof THREE.Light) {
          obj.intensity = 0;
          lights.push(obj);
        } else if (obj instanceof THREE.Mesh) {
          obj.material = fabricMat;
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

      const localCenterZ = applyContinuousGarmentUvs(model);
      shaderHandle.setCenterZ(localCenterZ);
      modelGroup.add(model);

      // Solid inner lining core to guarantee zero holes
      const coreGeo = new THREE.CylinderGeometry(0.21, 0.24, 1.48, 20, 8);
      coreGeo.scale(1, 1, 0.34);
      const coreMesh = new THREE.Mesh(coreGeo, coreMat);
      coreMesh.position.set(0, -0.02, 0);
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
    let isInView = true;
    let isTabVisible = !document.hidden;
    const clock = new THREE.Clock();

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

    const animate = () => {
      if (isDisposed || !isInView || !isTabVisible) {
        rafId = 0;
        return;
      }
      rafId = requestAnimationFrame(animate);
      const dt = Math.min(clock.getDelta(), 0.025);
      const st = stateRef.current;

      // 360° gentle idle spin + inertia when not dragging
      if (!st.isDragging) {
        st.velRotY *= Math.exp(-5 * dt);
        st.rotY += st.velRotY + 0.36 * dt;
        st.rotX += (0.04 - st.rotX) * 0.05;
      }

      // Smooth, unhurried 360° turn on variant (size or colour) change — always solid opaque
      if (st.spinBoost > 0.001) {
        const step = st.spinBoost * Math.min(1, dt * 3.1);
        st.rotY += step;
        st.spinBoost -= step;
      }

      if (st.pendingSwap && st.spinBoost <= Math.PI * 1.45 && st.pendingTexture) {
        applyFabricTexture(st.pendingTexture);
        st.pendingSwap = false;
      }

      st.sizeScale += (st.targetSizeScale - st.sizeScale) * 0.08;

      modelGroup.rotation.y = st.rotY;
      modelGroup.rotation.x = st.rotX;
      modelGroup.position.y = 0;
      modelGroup.scale.setScalar(st.sizeScale);

      renderer.render(scene, camera);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        isInView = entries[0]?.isIntersecting ?? true;
        syncLoop();
      },
      { rootMargin: "120px" },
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
      stopLoop();
      observer.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      window.removeEventListener("resize", handleResize);
      canvas.removeEventListener("pointerdown", handlePointerDown);
      canvas.removeEventListener("pointermove", handlePointerMove);
      canvas.removeEventListener("pointerup", handlePointerUp);
      canvas.removeEventListener("pointercancel", handlePointerUp);
      bumpTex.dispose();
      fallbackTex.dispose();
      fabricMat.dispose();
      coreMat.dispose();
      envRenderTarget.dispose();
      renderer.dispose();
      if (canvas.parentNode === container) {
        container.removeChild(canvas);
      }
    };
  }, [glbSrc]);

  return (
    <div
      ref={mountRef}
      className="h-full w-full select-none"
      aria-label="Interactive 360 degree 3D garment model"
    />
  );
}

