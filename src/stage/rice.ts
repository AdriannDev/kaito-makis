import * as THREE from 'three';
import { Bend, LENGTH, NORI, RICE, T } from './profile';

/** Generador simple con semilla: el arroz sale igual en cada visita. */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function grainGeometry(rings: number, sides: number) {
  const pos: number[] = [];
  const idx: number[] = [];
  for (let i = 0; i <= rings; i++) {
    const u = -1 + (2 * i) / rings;
    const x = Math.sign(u) * (1 - Math.pow(1 - Math.abs(u), 1.6));
    const r = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x), 3.1)), 1 / 2.3);
    for (let j = 0; j < sides; j++) {
      const a = (j / sides) * Math.PI * 2;
      pos.push(x, Math.cos(a) * r - 0.16 * x * x, Math.sin(a) * r);
    }
  }
  for (let i = 0; i < rings; i++) {
    for (let j = 0; j < sides; j++) {
      const a = i * sides + j;
      const b = i * sides + ((j + 1) % sides);
      idx.push(a, b, b + sides, a, b + sides, a + sides);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.scale(0.1, 0.049, 0.053);
  g.computeVertexNormals();
  return g;
}

/** Reparto a lo largo de la hoja: más granos donde la curva estira el arroz. */
function spread(h: number) {
  const bend = new Bend(1);
  const n = bend.a.length - 1;
  const ds = LENGTH / n;
  const acc = new Float32Array(n + 1);
  for (let i = 0; i < n; i++) acc[i + 1] = acc[i] + ds + (bend.a[i + 1] - bend.a[i]) * h;
  return (u: number) => {
    const v = u * acc[n];
    let lo = 0;
    let hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (acc[mid] <= v) lo = mid;
      else hi = mid;
    }
    return ((lo + (v - acc[lo]) / (acc[hi] - acc[lo])) / n) * LENGTH;
  };
}

export interface RiceOptions {
  slices: number;
  perSlice: number;
  /** Parte de los granos que va a las caras del corte. */
  faces?: number;
  rings?: number;
  sides?: number;
  seed?: number;
}

/** Granos de arroz instanciados que siguen a la hoja mientras se enrolla y se corta. */
export class Rice {
  readonly mesh: THREE.InstancedMesh;
  readonly perSlice: number;
  private readonly n: number;
  private readonly s: Float32Array;
  private readonly h: Float32Array;
  private readonly z: Float32Array;
  private readonly m: Float32Array;

  constructor(material: THREE.Material, { slices, perSlice, faces = 0.44, rings = 6, sides = 6, seed = 7 }: RiceOptions) {
    this.perSlice = perSlice;
    const n = (this.n = slices * perSlice);
    this.mesh = new THREE.InstancedMesh(grainGeometry(rings, sides), material, n);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = this.mesh.receiveShadow = true;
    this.s = new Float32Array(n);
    this.h = new Float32Array(n);
    this.z = new Float32Array(n);
    this.m = new Float32Array(n * 9);

    const rnd = seeded(seed);
    const color = new Float32Array(n * 3);
    const e = new THREE.Euler();
    const q = new THREE.Matrix4();
    const face = 2 * Math.round(perSlice * faces * 0.5);
    const onFace = spread(RICE * 0.6);
    const onBack = spread(RICE - 0.03);
    const phi = 0.61803398875;
    for (let i = 0; i < n; i++) {
      const k = i % perSlice;
      const spin = rnd() * Math.PI;
      let depth: number;
      if (k < face) {
        // caras del corte: granos tendidos en el plano, repartidos con salto áureo para no dejar huecos
        const j = k >> 1;
        const half = face / 2;
        const up = (j * phi + rnd() * 0.14) % 1;
        this.s[i] = onFace(((j + rnd() * 0.9) / half) % 1);
        this.h[i] = NORI / 2 + 0.066 + up * (RICE - 0.126);
        this.z[i] = (k % 2 ? 1 : -1) * (T / 2 - 0.036 + (rnd() - 0.5) * 0.022);
        e.set((rnd() - 0.5) * 0.36, (rnd() - 0.5) * 0.3, spin, 'ZYX');
        depth = 0.84 + rnd() * 0.16 - 0.3 * Math.max(0, 1 - up / 0.16);
      } else {
        // manto: granos acostados sobre el rollo
        const j = k - face;
        const rest = perSlice - face;
        const up = rnd();
        this.s[i] = onBack(((j + rnd() * 0.9) / rest) % 1);
        this.z[i] = (((j * phi + rnd() * 0.12) % 1) - 0.5) * (T - 0.09);
        this.h[i] = RICE - 0.06 + up * 0.02;
        e.set((rnd() - 0.5) * 0.36, spin, (rnd() - 0.5) * 0.26, 'YXZ');
        depth = 0.8 + up * 0.2;
      }
      const w = 0.88 + rnd() * 0.24;
      q.makeRotationFromEuler(e);
      const el = q.elements;
      const lx = w * (0.88 + rnd() * 0.24);
      this.m.set([el[0] * lx, el[1] * lx, el[2] * lx, el[4] * w, el[5] * w, el[6] * w, el[8] * w, el[9] * w, el[10] * w], i * 9);
      color.fill(Math.min(1, depth), i * 3, i * 3 + 3);
    }
    this.mesh.instanceColor = new THREE.InstancedBufferAttribute(color, 3);
  }

  /** `cuts` son 12 matrices (una por corte) que se aplican después del enrollado. */
  update(bend: Bend, cuts: THREE.Matrix4[], visible = cuts.length) {
    const out = this.mesh.instanceMatrix.array as Float32Array;
    const p = { x: 0, y: 0, c: 1, s: 0 };
    const { s, h, z, m, perSlice } = this;
    const count = Math.min(this.n, visible * perSlice);
    for (let i = 0; i < count; i++) {
      const g = cuts[(i / perSlice) | 0].elements;
      bend.at(s[i], h[i], p);
      const o = i * 16;
      const k = i * 9;
      for (let c = 0; c < 3; c++) {
        // el marco local usa Y hacia afuera: afuera = (sen, -cos)
        const lx = m[k + c * 3];
        const ly = m[k + c * 3 + 1];
        const lz = m[k + c * 3 + 2];
        const x = p.c * lx + p.s * ly;
        const y = p.s * lx - p.c * ly;
        out[o + c * 4] = g[0] * x + g[4] * y - g[8] * lz;
        out[o + c * 4 + 1] = g[1] * x + g[5] * y - g[9] * lz;
        out[o + c * 4 + 2] = g[2] * x + g[6] * y - g[10] * lz;
        out[o + c * 4 + 3] = 0;
      }
      const px = p.x;
      const py = p.y;
      const pz = z[i];
      out[o + 12] = g[0] * px + g[4] * py + g[8] * pz + g[12];
      out[o + 13] = g[1] * px + g[5] * py + g[9] * pz + g[13];
      out[o + 14] = g[2] * px + g[6] * py + g[10] * pz + g[14];
      out[o + 15] = 1;
    }
    this.mesh.count = count;
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  dispose() {
    this.mesh.geometry.dispose();
    this.mesh.dispose();
  }
}
