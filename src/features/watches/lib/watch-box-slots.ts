import * as THREE from "three";
import type {
  WatchFinishPalette,
  WatchShowcaseMeta,
} from "@/data/products/watches-products.data";
import type { Product } from "@/entities/product/model/product.types";
import { SLOT_GAP, SLOT_RIG_POSE, SLOT_WIDTH } from "./watch-box-constants";
import type {
  WatchBoxSharedGeometries,
  WatchBoxSharedMaterials,
} from "./watch-box-scene";
import { createWatchDialAssembly } from "./watch-dial.utils";
import type { SharedWatchDialGeometries } from "./watch-dial.utils";
import {
  createRecoloredWatchBaseColorTexture,
  DEFAULT_WATCH_GLB_SRC,
  getCachedWatchGlbTemplate,
} from "./watch-glb.utils";

export interface WatchSlotEntry {
  product: Product;
  meta: WatchShowcaseMeta;
}

export interface SlotRig {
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

export interface PopulateWatchSlotsOptions {
  entries: WatchSlotEntry[];
  slotsGroup: THREE.Group;
  revealClipPlane: THREE.Plane;
  sharedGeos: WatchBoxSharedGeometries;
  dialGeos: SharedWatchDialGeometries;
  sharedMats: WatchBoxSharedMaterials;
  onAllWatchesReady: () => void;
  onFrameNeeded: () => void;
}

export interface PopulatedWatchSlots {
  rigs: SlotRig[];
  hitTargets: THREE.Object3D[];
  dispose: () => void;
}

function attachWatchInstance(
  template: THREE.Group,
  modelGroup: THREE.Group,
  finish: WatchFinishPalette | undefined,
  dialGeos: SharedWatchDialGeometries,
  revealClipPlane: THREE.Plane,
  batchMats: THREE.Material[],
  batchTex: THREE.Texture[],
): void {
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
}

/**
 * Populates the tray's `slotsGroup` with suede cradles, bolsters, hit targets,
 * and staggered 3D watch clones (1 watch build per animation frame to avoid stalling).
 */
export function populateWatchSlots(
  options: PopulateWatchSlotsOptions,
): PopulatedWatchSlots {
  const {
    entries,
    slotsGroup,
    revealClipPlane,
    sharedGeos,
    dialGeos,
    sharedMats,
    onAllWatchesReady,
    onFrameNeeded,
  } = options;

  let cancelled = false;
  const batchMats: THREE.Material[] = [];
  const batchTex: THREE.Texture[] = [];
  const rigs: SlotRig[] = [];
  const hitTargets: THREE.Object3D[] = [];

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
      Math.min(
        SLOT_RIG_POSE.maxFocusYaw,
        -slotX * SLOT_RIG_POSE.focusYawPerUnitX,
      ),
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

    rigs.push({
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
    });

    const glbSrc = entry.meta.glbSrc ?? DEFAULT_WATCH_GLB_SRC;
    const finish = entry.meta.swatchFinish;
    void getCachedWatchGlbTemplate(glbSrc)
      .then((template) => {
        if (cancelled) return;
        scheduleWatchBuild(() => {
          if (cancelled) return;
          attachWatchInstance(
            template,
            modelGroup,
            finish,
            dialGeos,
            revealClipPlane,
            batchMats,
            batchTex,
          );
          attachedWatchCount += 1;
          if (attachedWatchCount >= slotCount) {
            onAllWatchesReady();
          }
          onFrameNeeded();
        });
      })
      .catch((err) => {
        if (!cancelled) {
          attachedWatchCount += 1;
          if (attachedWatchCount >= slotCount) {
            onAllWatchesReady();
          }
          console.warn(
            `Failed to load 3D watch model for ${entry.product.id} (${glbSrc}):`,
            err,
          );
          onFrameNeeded();
        }
      });
  });

  const dispose = () => {
    cancelled = true;
    if (buildRafId !== 0) {
      cancelAnimationFrame(buildRafId);
      buildRafId = 0;
    }
    pendingWatchBuilds.length = 0;
    slotsGroup.clear();
    for (const mat of batchMats) mat.dispose();
    for (const tex of batchTex) tex.dispose();
  };

  return { rigs, hitTargets, dispose };
}

