import * as THREE from 'three';
import type { Maki } from '../lib/makis';
import { TOP } from './profile';
import { piece } from './food';
import { foodMaterial } from './materials';

/** Una capa del maki, con el nombre del ingrediente que muestra y su lugar al desarmarse. */
export interface Layer {
  role: 'fill' | 'skin' | 'cover' | 'sauce' | 'topper';
  part: string;
  group: THREE.Group;
}

const CENTER = TOP / 2;
const plain = foodMaterial('food');
const tinted = new Map<string, THREE.Material>();
const tint = (color: string) => {
  let m = tinted.get(color);
  if (!m) tinted.set(color, (m = foodMaterial('food', { color })));
  return m;
};

/** Agranda el lomo lo justo para que una capa descanse sobre la anterior. */
function lifted(lift: number) {
  const k = 1 + lift / CENTER;
  return new THREE.Matrix4().makeTranslation(0, CENTER * (1 - k), 0).multiply(new THREE.Matrix4().makeScale(k, k, 1));
}

export function recipe(m: Maki) {
  const list: { role: Layer['role']; file: string; color?: string; lift: number; part: string }[] = [];
  let lift = 0;
  if (m.skin) {
    list.push({ role: 'skin', file: `skin-${m.skin}`, lift: 0, part: 'skin' });
    lift = 0.07;
  }
  if (m.cover) {
    list.push({ role: 'cover', file: `cover-${m.cover}`, lift, part: 'cover' });
    lift += 0.085;
  }
  if (m.sauce) {
    const { shape, color, second, seeds } = m.sauce;
    list.push({ role: 'sauce', file: `sauce-${shape}${seeds ? '-seeds' : ''}`, color, lift, part: 'sauce' });
    lift += shape === 'cap' ? 0.06 : shape === 'ribbon' ? 0.045 : 0.01;
    if (second) list.push({ role: 'sauce', file: 'sauce-drizzle', color: second, lift: lift + 0.004, part: 'second' });
  }
  for (const t of m.toppers) list.push({ role: 'topper', file: `top-${t}`, lift: t === 'sesame-coat' ? 0 : lift, part: t });
  return list;
}

/** Arma un maki completo (sin arroz ni alga, que son comunes a todos). */
export async function buildMaki(base: string, m: Maki): Promise<Layer[]> {
  const list = recipe(m);
  const [fill, ...rest] = await Promise.all([piece(base, `fill-${m.fill}`), ...list.map((l) => piece(base, l.file))]);
  const make = (g: THREE.BufferGeometry, mat: THREE.Material, matrix?: THREE.Matrix4) => {
    const mesh = new THREE.Mesh(g, mat);
    mesh.castShadow = mesh.receiveShadow = true;
    if (matrix) {
      mesh.matrixAutoUpdate = false;
      mesh.matrix.copy(matrix);
    }
    return mesh;
  };
  const layers: Layer[] = [];
  for (const [part, g] of fill) {
    const group = new THREE.Group();
    group.add(make(g, plain));
    layers.push({ role: 'fill', part, group });
  }
  list.forEach((l, i) => {
    const group = new THREE.Group();
    for (const g of rest[i].values()) group.add(make(g, l.color ? tint(l.color) : plain, lifted(l.lift)));
    layers.push({ role: l.role, part: l.part, group });
  });
  return layers;
}
