import { LETREROS, type Nombre, type Tono } from './neon';

/** Lugar de un letrero: x desde el eje del letrero KAI-TO, en unidades de muro; y en milésimas del alto de la portada. */
type Punto = readonly [x: number, y: number];

export interface Lugar {
  id: Nombre;
  /** En pantalla echada se ve siempre de −970 a 340; una laptop común llega de −1500 a 560. El texto va de −1450 a −330, desde 400 hacia abajo. */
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

/** La pared: encendida alrededor del texto y del maki, y a media luz detrás de las letras. */
export const PARED: readonly Lugar[] = [
  // la fila de arriba, sobre el titular
  { id: 'flecha', h: [-356, 296], g: 180 },
  { id: 'letseat', h: [-500, 212], v: [-520, 150], g: 3 },
  { id: 'boca', h: [-752, 250], v: [-10, 168] },
  { id: 'estrella', h: [-618, 342], g: 8, e: 0.85, c: 'naranja' },
  { id: 'all', h: [-1000, 246], v: [-268, 170], a: 'barra-libre' },
  { id: 'langostino', h: [-1188, 232], v: [-520, 900] },
  { id: 'pokes', h: [-1352, 250], v: [-520, 700], a: 'barra' },
  { id: 'sopa', h: [-1530, 220], v: [-306, 894] },
  // al lado de los botones
  { id: 'flama', h: [-330, 742], v: [-312, 738] },
  { id: 'sello', h: [-512, 790], v: [-520, 400] },
  { id: 'burbujas', h: [-268, 440], v: [226, 652] },
  { id: 'estrella', h: [-400, 640], v: [-222, 652], g: -12, e: 0.92, c: 'amarillo' },
  { id: 'pezmaki', h: [-760, 858] },
  // detrás de las letras
  { id: 'cara', h: [-470, 480], v: [520, 130] },
  { id: 'pez', h: [-740, 470], v: [-250, 414] },
  { id: 'nube', h: [-980, 520], v: [40, 500] },
  { id: 'sandwich', h: [-1240, 480] },
  { id: 'vaso', h: [-1470, 560] },
  { id: 'nigiri', h: [-720, 700], v: [530, 700] },
  { id: 'langostino', h: [-960, 720], g: -20 },
  { id: 'huevos', h: [-1180, 740], v: [318, 916] },
  // alrededor del maki
  { id: 'mano', h: [478, 218], v: [208, 166] },
  { id: 'estrella', h: [350, 306], v: [128, 96], g: 10, c: 'azul' },
  { id: 'rayo', v: [350, 176] },
  { id: 'tarros', h: [468, 408], v: [520, 262] },
  { id: 'naruto', h: [286, 430], v: [290, 540] },
  { id: 'makis', h: [292, 716], v: [316, 768], a: 'makis' },
  { id: 'ikt', h: [450, 592], v: [520, 420] },
  { id: 'mar', h: [440, 800], v: [262, 392] },
  { id: 'estrella', h: [538, 706], g: 14, c: 'violeta' },
  { id: 'cheers', v: [-280, 560] },
  { id: 'ramen', h: [600, 850], v: [510, 900] },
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
