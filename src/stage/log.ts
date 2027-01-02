import * as THREE from 'three';
import type { Layer } from './maki';
import { Bend, NORI, RICE, T } from './profile';
import { Rice } from './rice';
import { bedMaterial, noriMaterial, riceMaterial } from './solo';
import { Band, noriLoop, riceLoop } from './wrap';

export interface LogPose {
  /** 1 rollo cerrado, 0 hoja plana. */
  curl: number;
  /** Cuántos cortes han salido de detrás del primero. */
  count: number;
  /** Aire entre cortes, en unidades. */
  gap: number;
  /** Los once que sobran se van hacia el fondo. */
  leave: number;
  /** El primero lo dibuja `Solo` mientras el rollo está cerrado. */
  hideFirst: boolean;
}

/** Fila donde descansa cada ingrediente cuando la hoja está abierta. La cubierta queda pegada al borde de la hoja, encima de su nombre. */
export const ROWS = { hat: 1.2, palta: -1.68, ebi: -4.36 };
const FLOOR = RICE + NORI;
const PIVOT = 1.18;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

interface Strip {
  mesh: THREE.InstancedMesh;
  local: THREE.Matrix4;
  kind: 'hat' | 'fill';
  row: number;
  /** Centro y base del ingrediente en el rollo cerrado. */
  mid: number;
  base: number;
}

/** El rollo entero: doce cortes que se abren como una sola hoja. */
export class Log {
  readonly group = new THREE.Group();
  readonly bend = new Bend(1);
  private readonly rice: Rice;
  private readonly bed: Band;
  private readonly nori: Band;
  private readonly cuts: THREE.Matrix4[];
  private readonly z: Float32Array;
  private readonly strips: Strip[] = [];
  private last = '';

  constructor(
    readonly n: number,
    grains: number,
    fine: boolean,
    layers: Layer[],
  ) {
    this.cuts = Array.from({ length: n }, () => new THREE.Matrix4());
    this.z = new Float32Array(n);
    const grain = riceMaterial();
    grain.color.set('#efe8db');
    this.rice = new Rice(grain, { slices: n, perSlice: grains, faces: 0.2, rings: 4, sides: 5, seed: 11 });
    // la sombra del arroz la da su cama: mitad de trabajo por cuadro
    this.rice.mesh.castShadow = false;
    this.bed = new Band(bedMaterial(), n, riceLoop, fine ? 84 : 60);
    this.nori = new Band(noriMaterial(), n, noriLoop, fine ? 84 : 60);
    this.group.add(this.rice.mesh, this.bed.mesh, this.nori.mesh);

    // Las capas también las usa `Solo`: aquí solo importa su lugar dentro del maki.
    const boxOf = (src: THREE.Mesh) => {
      src.geometry.computeBoundingBox();
      return src.geometry.boundingBox!.clone().applyMatrix4(src.matrix);
    };
    const meshes = layers.flatMap((l) => (l.group.children as THREE.Mesh[]).map((src) => ({ l, src, box: boxOf(src) })));
    const floor = Math.min(...meshes.filter(({ l }) => l.role !== 'fill').map(({ box }) => box.min.y));
    for (const { l, src, box } of meshes) {
      const fill = l.role === 'fill';
      const mesh = new THREE.InstancedMesh(src.geometry, src.material, n);
      mesh.castShadow = mesh.receiveShadow = true;
      mesh.frustumCulled = false;
      if (l.part === 'palta') for (let i = 0; i < n; i++) mesh.setColorAt(i, new THREE.Color(1.22, 1.2, 1.1));
      this.strips.push({
        mesh,
        local: src.matrix.clone(),
        kind: fill ? 'fill' : 'hat',
        row: fill ? (l.part === 'palta' ? ROWS.palta : ROWS.ebi) : ROWS.hat,
        mid: (box.min.y + box.max.y) / 2,
        base: fill ? box.min.y : floor,
      });
      this.group.add(mesh);
    }
  }

  pose({ curl, count, gap, leave, hideFirst }: LogPose) {
    const key = `${curl.toFixed(4)}|${count.toFixed(3)}|${gap.toFixed(3)}|${leave.toFixed(3)}|${hideFirst}`;
    if (key === this.last) return false;
    this.last = key;
    const { n, bend, cuts, z } = this;
    bend.set(curl);
    const shown = Math.min(n, Math.ceil(count - 1e-3) + 1);
    for (let i = 0; i < n; i++) {
      z[i] = -Math.min(i, count) * (T + gap) - (i ? leave * leave * (9 + i * 1.6) : 0);
      // los cortes sin uso se aplastan a cero: así el conteo no cambia los búferes
      const on = i < shown && !(i === 0 && hideFirst);
      cuts[i].makeTranslation(0, 0, z[i]);
      if (!on) cuts[i].scale(new THREE.Vector3(0, 0, 0));
    }
    this.rice.update(bend, cuts, shown);
    this.bed.update(bend, cuts, shown);
    this.nori.update(bend, cuts, shown);
    for (const s of this.strips) this.lay(s, curl, shown, hideFirst);
    return true;
  }

  private lay(s: Strip, curl: number, shown: number, hideFirst: boolean) {
    const { bodyX, bodyY, roll } = this.bend;
    const m = new THREE.Matrix4();
    if (s.kind === 'hat') {
      // La pesca sale primero: sube, pasa por encima del rollo y se tiende en su fila.
      const t = smooth(0.98, 0.52, curl);
      const e = smooth(0, 1, t);
      m.makeTranslation(s.row * e, -s.base * e + Math.sin(Math.PI * t) * 1.9, 0);
    } else {
      const d = smooth(s.row + 1.1, s.row - 0.5, bodyX);
      const home = roll > Math.PI ? 2 * Math.PI : 0;
      const ang = roll + (home - roll) * d;
      // centro del ingrediente dentro del rollo y en su fila
      const arm = s.mid - PIVOT;
      const cx = (bodyX - Math.sin(roll) * arm) * (1 - d) + s.row * d;
      const cy = (bodyY + Math.cos(roll) * arm) * (1 - d) + (s.mid - s.base + FLOOR) * d + Math.sin(Math.PI * d) * 0.35;
      m.makeRotationZ(ang).setPosition(cx, cy, 0).multiply(new THREE.Matrix4().makeTranslation(0, -s.mid, 0));
    }
    const w = new THREE.Matrix4();
    // Uno sí y uno no va de espaldas: la misma pieza no se nota repetida.
    const flip = new THREE.Matrix4().makeRotationY(Math.PI);
    for (let i = 0; i < this.n; i++) {
      if (i < shown && !(i === 0 && hideFirst)) {
        w.makeTranslation(0, 0, this.z[i]).multiply(m).multiply(s.local);
        if (i % 2) w.multiply(flip);
      }
      else w.makeScale(0, 0, 0);
      s.mesh.setMatrixAt(i, w);
    }
    s.mesh.instanceMatrix.needsUpdate = true;
  }
}
