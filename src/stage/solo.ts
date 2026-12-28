import * as THREE from 'three';
import type { Layer } from './maki';
import { foodMaterial } from './materials';
import { Bend, TOP } from './profile';
import { Rice } from './rice';
import { Band, noriLoop, riceLoop } from './wrap';

/** Cama de arroz bajo los granos: tapa los huecos sin costo. */
export function bedMaterial() {
  return new THREE.MeshStandardMaterial({ color: '#fbf6ea', roughness: 0.9, side: THREE.DoubleSide });
}
export const riceMaterial = () => foodMaterial('rice', { color: '#f6f0e5' });
export const noriMaterial = () => foodMaterial('nori', { color: '#18231a', side: THREE.DoubleSide });

const out = (t: number) => 1 - Math.pow(1 - t, 4);
const clamp = (t: number) => Math.min(1, Math.max(0, t));

/** Cuánto sube cada capa al desarmarse: primero la cubierta, al final lo que va encima. */
const LIFT = { skin: 0.35, cover: 0.86, sauce: 0.6, topper: 0.56 };

/** Un corte suelto: el de la portada y el del visor. */
export class Solo {
  readonly group = new THREE.Group();
  /** Gira sobre su eje sin mover la luz. */
  readonly turn = new THREE.Group();
  layers: Layer[] = [];
  private readonly rice: Rice;
  private readonly food = new THREE.Group();
  private readonly up: number[] = [];

  constructor(grains: number) {
    const bend = new Bend(1);
    const one = [new THREE.Matrix4()];
    this.rice = new Rice(riceMaterial(), { slices: 1, perSlice: grains });
    const bed = new Band(bedMaterial(), 1, riceLoop);
    const nori = new Band(noriMaterial(), 1, noriLoop);
    for (const p of [this.rice, bed, nori]) {
      p.update(bend, one);
      this.turn.add(p.mesh);
    }
    this.turn.add(this.food);
    this.group.add(this.turn);
  }

  dress(layers: Layer[]) {
    this.food.clear();
    this.layers = layers;
    this.up.length = 0;
    let y = 0;
    for (const l of layers) {
      this.food.add(l.group);
      if (l.role !== 'fill') y += LIFT[l.role];
      this.up.push(y);
    }
  }

  /** Alto total de las capas cuando está desarmado. */
  get height() {
    return TOP + (this.up.at(-1) ?? 0);
  }

  /**
   * `apart` separa las capas. `land` las deja caer sobre el arroz: 0 en el aire, 1 en su sitio.
   */
  pose(apart: number, land = 1) {
    const fills = this.layers.filter((l) => l.role === 'fill').length;
    const hats = this.layers.length - fills;
    this.layers.forEach((l, i) => {
      if (l.role === 'fill') {
        const side = fills > 2 && i < 2 ? (i ? 0.32 : -0.32) : 0;
        l.group.position.set(side * apart, (i / Math.max(1, fills - 1) - 0.35) * 0.3 * apart, 1.55 * apart);
        l.group.scale.setScalar(1);
        return;
      }
      const k = clamp(land * (1 + hats * 0.16) - (i - fills) * 0.16);
      const fall = 1 - out(k);
      l.group.position.set(0, this.up[i] * apart + fall * 2.4, 0);
      // se aplasta apenas al tocar el arroz
      const squash = k < 1 ? Math.sin(Math.min(1, k * 1.15) * Math.PI) * 0.1 : 0;
      l.group.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
      l.group.visible = k > 0.001;
    });
  }
}
