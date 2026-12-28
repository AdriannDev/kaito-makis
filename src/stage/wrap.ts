import * as THREE from 'three';
import { Bend, LENGTH, NORI, RICE, T } from './profile';

/**
 * Banda que sigue a la hoja: el cuerpo del arroz o el alga.
 * `loop` es la sección en (h, z) de un corte, recorrida en sentido fijo.
 */
export class Band {
  readonly mesh: THREE.Mesh;
  private readonly pos: Float32Array;
  private readonly cuts: number;
  private readonly m: number;

  constructor(
    material: THREE.Material,
    slices: number,
    private readonly loop: [number, number][],
    private readonly steps = 96,
  ) {
    this.cuts = slices;
    this.m = loop.length;
    const verts = slices * (steps + 1) * this.m;
    this.pos = new Float32Array(verts * 3);
    const idx = new Uint32Array(slices * (steps * this.m * 6 + (this.m - 2) * 6));
    let w = 0;
    for (let c = 0; c < slices; c++) {
      const base = c * (steps + 1) * this.m;
      for (let i = 0; i < steps; i++) {
        for (let j = 0; j < this.m; j++) {
          const a = base + i * this.m + j;
          const b = base + i * this.m + ((j + 1) % this.m);
          idx.set([a, a + this.m, b, b, a + this.m, b + this.m], w);
          w += 6;
        }
      }
      const end = base + steps * this.m;
      for (let j = 1; j < this.m - 1; j++) {
        idx.set([base, base + j, base + j + 1, end, end + j + 1, end + j], w);
        w += 6;
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(verts * 3), 3).setUsage(THREE.DynamicDrawUsage));
    g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.mesh = new THREE.Mesh(g, material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
  }

  update(bend: Bend, cuts: THREE.Matrix4[], visible = cuts.length) {
    const p = { x: 0, y: 0, c: 1, s: 0 };
    const { pos, loop, steps, m } = this;
    let w = 0;
    for (let c = 0; c < Math.min(visible, this.cuts); c++) {
      const g = cuts[c].elements;
      for (let i = 0; i <= steps; i++) {
        const s = (i / steps) * LENGTH;
        for (let j = 0; j < m; j++) {
          bend.at(s, loop[j][0], p);
          const z = loop[j][1];
          pos[w++] = g[0] * p.x + g[4] * p.y + g[8] * z + g[12];
          pos[w++] = g[1] * p.x + g[5] * p.y + g[9] * z + g[13];
          pos[w++] = g[2] * p.x + g[6] * p.y + g[10] * z + g[14];
        }
      }
    }
    const geo = this.mesh.geometry;
    const perSlice = steps * m * 6 + (m - 2) * 6;
    geo.setDrawRange(0, Math.min(visible, this.cuts) * perSlice);
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
  }

  dispose() {
    this.mesh.geometry.dispose();
  }
}

const e = T / 2;
export const riceLoop: [number, number][] = [
  [NORI / 2, -e + 0.02], [RICE - 0.11, -e + 0.02], [RICE - 0.06, -e + 0.07],
  [RICE - 0.045, 0],
  [RICE - 0.06, e - 0.07], [RICE - 0.11, e - 0.02], [NORI / 2, e - 0.02],
];
export const noriLoop: [number, number][] = [
  [-NORI / 2, -e], [NORI / 2, -e], [NORI / 2, e], [-NORI / 2, e],
];
