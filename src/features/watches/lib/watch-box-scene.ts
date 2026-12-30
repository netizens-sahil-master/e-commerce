import * as THREE from "three";
import {
  OUTER_D,
  OUTER_W,
  SLEEVE_W,
  SLOT_GAP,
  SLOT_WIDTH,
  TRAY_DEPTH,
  TRAY_INNER_W,
  WALL_H,
  WALL_THICK,
} from "./watch-box-constants";
import {
  createLeatherTextures,
  createLidTopTexture,
  createSoftShadowTexture,
  createSuedeTextures,
} from "./watch-box-textures";
import {
  createSharedWatchDialGeometries,
  disposeSharedWatchDialGeometries,
} from "./watch-dial.utils";
import type { SharedWatchDialGeometries } from "./watch-dial.utils";

export interface WatchBoxSharedGeometries {
  dividerGeo: THREE.BoxGeometry;
  outerSideBolsterGeo: THREE.ExtrudeGeometry;
  endLipGeo: THREE.ExtrudeGeometry;
  cavityFloorGeo: THREE.ExtrudeGeometry;
  innerCushionGeo: THREE.ExtrudeGeometry;
  watchShadowGeo: THREE.PlaneGeometry;
  hitGeo: THREE.BoxGeometry;
}

export interface WatchBoxSharedMaterials {
  suedeMat: THREE.MeshStandardMaterial;
  bolsterMat: THREE.MeshStandardMaterial;
  recessMat: THREE.MeshStandardMaterial;
  watchShadowMat: THREE.MeshBasicMaterial;
  hitMat: THREE.MeshBasicMaterial;
}

export interface WatchBoxFrame {
  boxGroup: THREE.Group;
  slotsGroup: THREE.Group;
  sleeveGroup: THREE.Group;
  lidSideMat: THREE.MeshStandardMaterial;
  lidTopMat: THREE.MeshStandardMaterial;
  sharedGeos: WatchBoxSharedGeometries;
  dialGeos: SharedWatchDialGeometries;
  sharedMats: WatchBoxSharedMaterials;
  dispose: () => void;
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
 * Adds balanced warm 3-point boutique lighting to the scene once on mount.
 * Shadow map is capped at 512x512 per storefront memory rules.
 */
export function addWatchBoxLights(
  scene: THREE.Scene,
  enableShadows: boolean,
): void {
  const ambient = new THREE.AmbientLight("#fff7eb", 0.62);
  scene.add(ambient);

  const keyLight = new THREE.DirectionalLight("#fffbf5", 1.12);
  keyLight.position.set(3.2, 8.2, 5.4);
  keyLight.castShadow = enableShadows;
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
}

/**
 * Builds the reusable collector's leather tray, 4 watertight walls, antique brass
 * pull handle, sliding outer sleeve, and shared PBR textures/geometries/materials ONCE.
 */
export function createWatchBoxFrame(
  scene: THREE.Scene,
  sleeveInitiallyVisible: boolean,
): WatchBoxFrame {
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

  sleeveGroup.visible = sleeveInitiallyVisible;
  boxGroup.add(sleeveGroup);

  const dialGeos = createSharedWatchDialGeometries();

  const dispose = () => {
    disposeSharedWatchDialGeometries(dialGeos);
    for (const geo of disposableGeos) geo.dispose();
    for (const mat of disposableMats) mat.dispose();
    for (const tex of disposableTex) tex.dispose();
  };

  return {
    boxGroup,
    slotsGroup,
    sleeveGroup,
    lidSideMat,
    lidTopMat,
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
    dispose,
  };
}

