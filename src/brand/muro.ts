import { LETREROS, type Nombre, type Tono } from './neon';

/** Lugar de un letrero: x desde el centro, en unidades de muro; y en milésimas del alto de la portada. */
type Punto = readonly [x: number, y: number];

export interface Lugar {
  id: Nombre;
  /** En pantalla echada: entre −800 y 800 se ve siempre; más allá, solo en pantallas anchas. */
  h?: Punto;
  /** En pantalla parada: un celular muestra de −397 a 397; una tableta, un poco más. */
  v?: Punto;
  /** Giro en grados y escala. */
  g?: number;
  e?: number;
  /** Cambia el blanco del letrero por este color. */
  c?: Tono;
  /** Atajo a una sección. El menú ofrece lo mismo, así que estos no se anuncian. */
  a?: string;
}

/** La pared, en el orden de los locales: lo de comer a la izquierda, lo de brindar a la derecha. */
export const PARED: readonly Lugar[] = [
  { id: 'letseat', h: [-520, 205], v: [-520, 150], g: 3 },
  { id: 'langostino', h: [-734, 196], v: [-520, 900] },
  { id: 'flecha', h: [-372, 262], g: 180 },
  { id: 'all', h: [-684, 444], v: [-262, 196], a: 'barra-libre' },
  { id: 'boca', h: [-438, 448], v: [-8, 186] },
  { id: 'estrella', h: [-548, 338], v: [-132, 268], g: 8, e: 0.85, c: 'naranja' },
  { id: 'flama', h: [-738, 735], v: [-312, 738] },
  { id: 'sello', h: [-578, 706], v: [-520, 400] },
  { id: 'estrella', h: [-405, 640], v: [-222, 652], g: -12, e: 0.92, c: 'amarillo' },
  { id: 'pez', h: [-318, 752] },
  { id: 'burbujas', h: [-190, 606], v: [226, 652] },
  { id: 'pezmaki', h: [-530, 874] },
  { id: 'nube', h: [-300, 893] },
  { id: 'flecha', h: [366, 160] },
  { id: 'mano', h: [500, 214], v: [222, 178] },
  { id: 'estrella', h: [636, 132], v: [128, 96], g: 10, c: 'azul' },
  { id: 'rayo', h: [740, 172], v: [352, 128] },
  { id: 'tarros', h: [690, 312], v: [372, 250] },
  { id: 'cara', h: [430, 418], v: [520, 130] },
  { id: 'estrella', h: [548, 352], g: -8, e: 0.85 },
  { id: 'naruto', h: [564, 452] },
  { id: 'cheers', h: [712, 470] },
  { id: 'makis', h: [312, 722], v: [316, 768], a: 'makis' },
  { id: 'ikt', h: [456, 616], v: [520, 420] },
  { id: 'nigiri', h: [664, 616], v: [530, 700] },
  { id: 'estrella', h: [578, 552], e: 0.8, c: 'naranja' },
  { id: 'huevos', h: [424, 812], v: [318, 916] },
  { id: 'estrella', h: [530, 740], g: 14, c: 'violeta' },
  { id: 'ramen', h: [562, 852], v: [510, 900] },
  { id: 'mar', h: [722, 778] },
  // los costados de una pantalla ancha
  { id: 'pokes', h: [-905, 296], v: [-520, 700], a: 'barra' },
  { id: 'sandwich', h: [-944, 566] },
  { id: 'vaso', h: [-878, 790] },
  { id: 'sopa', h: [-1062, 250], v: [-306, 894] },
  { id: 'estrella', h: [-1050, 720], c: 'azul' },
  { id: 'tocino', h: [868, 300] },
  { id: 'vaso', h: [985, 260] },
  { id: 'sopa', h: [905, 600] },
  { id: 'estrella', h: [860, 740], c: 'celeste' },
  { id: 'langostino', h: [1050, 560], g: -20 },
  { id: 'sello', h: [985, 840] },
];

/** Cuánto se extiende el resplandor alrededor de un letrero. */
export const AURA = 56;
/** Ancho de la lámina donde van todos los resplandores juntos. */
const ANCHO = 2000;

export const clave = (id: Nombre, tono?: Tono) => (tono ? `${id}-${tono}` : id);

/** Acomoda los resplandores por filas, del más alto al más bajo, para servirlos en una sola imagen. */
function acomodar() {
  const piezas = new Map<string, { id: Nombre; tono?: Tono; w: number; h: number; x: number; y: number }>();
  for (const { id, c } of [{ id: 'kaito' as Nombre, c: undefined }, ...PARED]) {
    const { w, h } = LETREROS[id];
    piezas.set(clave(id, c), { id, tono: c, w: w + 2 * AURA, h: h + 2 * AURA, x: 0, y: 0 });
  }
  const filas: { x: number; y: number; h: number }[] = [];
  for (const p of [...piezas.values()].sort((a, b) => b.h - a.h || b.w - a.w)) {
    let fila = filas.find((f) => f.x + p.w <= ANCHO);
    if (!fila) {
      const last = filas.at(-1);
      filas.push((fila = { x: 0, y: last ? last.y + last.h : 0, h: p.h }));
    }
    p.x = fila.x;
    p.y = fila.y;
    fila.x += p.w;
  }
  const last = filas.at(-1)!;
  return { w: ANCHO, h: last.y + last.h, piezas };
}

export const RESPLANDOR = acomodar();
