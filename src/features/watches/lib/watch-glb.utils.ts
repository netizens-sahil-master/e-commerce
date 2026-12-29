import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";

export const DEFAULT_WATCH_GLB_SRC = "/media/products/watch.glb";

const cachedWatchPromises = new Map<string, Promise<THREE.Group>>();

/**
 * Loads and normalizes a watch `.glb` EXACTLY ONCE per URL (never mutating the source file).
 * All tray bays using the same URL share the single underlying GPU BufferGeometry & texture.
 */
export function getCachedWatchGlbTemplate(
  src = DEFAULT_WATCH_GLB_SRC,
): Promise<THREE.Group> {
  const existing = cachedWatchPromises.get(src);
  if (existing) {
    return existing;
  }

  const loader = new GLTFLoader();
  const promise = new Promise<THREE.Group>((resolve, reject) => {
    loader.load(
      src,
      (gltf) => {
        const root = gltf.scene;
        root.updateMatrixWorld(true);

        const box = new THREE.Box3().setFromObject(root);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();
        box.getSize(size);
        box.getCenter(center);

        const maxAxis = Math.max(size.x, size.y, size.z, 0.001);
        const normalizedScale = 1.56 / maxAxis;

        // Center inside a wrapper group so cloned bays can scale freely without overriding normalization
        const wrapper = new THREE.Group();
        root.scale.setScalar(normalizedScale);
        root.position.sub(center.multiplyScalar(normalizedScale));

        root.traverse((child) => {
          if (child instanceof THREE.Mesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });

        wrapper.add(root);
        resolve(wrapper);
      },
      undefined,
      (err) => {
        cachedWatchPromises.delete(src);
        reject(err);
      },
    );
  });

  cachedWatchPromises.set(src, promise);
  return promise;
}

