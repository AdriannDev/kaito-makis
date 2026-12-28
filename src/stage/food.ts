import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';

const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<Map<string, THREE.BufferGeometry>>>();

/** Carga una pieza de /cocina y devuelve sus partes por nombre, ya en unidades del maki. */
export function piece(base: string, name: string) {
  const url = `${base}${name}.glb`;
  let hit = cache.get(url);
  if (!hit) {
    hit = loader.loadAsync(url).then(({ scene }) => {
      const parts = new Map<string, THREE.BufferGeometry>();
      scene.updateMatrixWorld(true);
      scene.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        const src = mesh.geometry;
        const g = new THREE.BufferGeometry();
        for (const key of ['position', 'normal'] as const) {
          const a = src.getAttribute(key);
          const f = new Float32Array(a.count * 3);
          for (let i = 0; i < a.count; i++) f.set([a.getX(i), a.getY(i), a.getZ(i)], i * 3);
          g.setAttribute(key, new THREE.BufferAttribute(f, 3));
        }
        g.setAttribute('color', src.getAttribute('color'));
        g.setAttribute('fx', src.getAttribute('_fx') ?? src.getAttribute('_FX'));
        g.setIndex(src.getIndex());
        g.applyMatrix4(mesh.matrixWorld);
        parts.set(mesh.name || o.parent?.name || 'pieza', g);
        src.dispose();
      });
      return parts;
    });
    hit.catch(() => cache.delete(url));
    cache.set(url, hit);
  }
  return hit;
}
