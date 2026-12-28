import type { Maki } from './makis';
import { PHI, RB, RT, TOP, XB, YB, YT } from '../stage/profile';

/** El corte del maki dibujado en plano: icono de sistema de toda la web. */

const n = (v: number) => String(Math.round(v * 100) / 100);

/** Contorno del arco metido `i` hacia adentro, con Y hacia abajo. */
function arch(i: number) {
  const c = Math.cos(PHI);
  const s = Math.sin(PHI);
  const rb = RB - i;
  const rt = RT - i;
  const y = (v: number) => n(TOP - v);
  return `M${n(-XB)} ${y(YB - rb)}H${n(XB)}A${n(rb)} ${n(rb)} 0 0 0 ${n(XB + rb * c)} ${y(YB + rb * s)}` +
    `L${n(rt * c)} ${y(YT + rt * s)}A${n(rt)} ${n(rt)} 0 0 0 ${n(-rt * c)} ${y(YT + rt * s)}` +
    `L${n(-XB - rb * c)} ${y(YB + rb * s)}A${n(rb)} ${n(rb)} 0 0 0 ${n(-XB)} ${y(YB - rb)}Z`;
}

const OUT = arch(0);
const NORI = arch(0.25);
const IN = arch(0.31);

const HEART: Record<string, [shell: string | null, core: string]> = {
  ebi: ['#e9a23b', '#fff1e6'], lomo: ['#e0913a', '#9c4a39'], sakana: ['#e9a23b', '#fffaf0'],
  platano: ['#e0913a', '#f8cd55'], cecina: ['#e0913a', '#a8402f'],
  palta: [null, '#a8cb3c'], queso: [null, '#fffaf0'], trucha: [null, '#f9773f'],
};
/** Cada relleno ocupa una caja [x0, y0, x1, y1] del hueco, con Y hacia abajo. */
const BOX: Record<string, [kind: string, x0: number, y0: number, x1: number, y1: number][]> = {
  'ebi-palta': [['palta', -1, 0.2, 1, 1.2], ['ebi', -1, 1.24, 1, 2.6]],
  'sakana-palta': [['palta', -1, 0.2, 1, 1.2], ['sakana', -1, 1.24, 1, 2.6]],
  'ebi-queso': [['queso', -1, 0.2, 1, 1.12], ['ebi', -1, 1.16, 1, 2.6]],
  'lomo-queso': [['queso', -1, 0.2, 1, 1.12], ['lomo', -1, 1.16, 1, 2.6]],
  'lomo-platano': [['platano', -1, 0.2, 1, 1.26], ['lomo', -1, 1.3, 1, 2.6]],
  'cecina-platano': [['platano', -1, 0.2, 1, 1.26], ['cecina', -1, 1.3, 1, 2.6]],
  lomo: [['lomo', -1, 0.2, 1, 1.3], ['lomo', -1, 1.34, 1, 2.6]],
  'ebi-queso-palta': [['palta', -1, 0.2, 0.02, 1.2], ['queso', 0.06, 0.2, 1, 1.2], ['ebi', -1, 1.24, 1, 2.6]],
  'trucha-palta-queso': [['palta', -1, 0.2, 0.02, 1.2], ['queso', 0.06, 0.2, 1, 1.2], ['trucha', -1, 1.24, 1, 2.6]],
  'ebi-trucha-queso-palta': [['palta', -1, 0.2, 0.02, 1.2], ['queso', 0.06, 0.2, 1, 1.2], ['ebi', -1, 1.24, 0.14, 2.6], ['trucha', 0.18, 1.24, 1, 2.6]],
};
const COVER: Record<string, string> = {
  fish: '#f6c9bb', salmon: '#ff8240', trucha: '#f56a35', palta: '#8fbb33', mango: '#ffb02e',
  carne: '#8a4331', pulpo: '#efdcd6', mozzarella: '#ffe3a1', concha: '#ffdf9c',
};
const TOP_COLOR: Record<string, string> = {
  negi: '#4f9a2b', culantro: '#3a8a2c', camote: '#f08a1e', wantan: '#f7d57c', pota: '#e6a03c', calamar: '#e6a03c',
  chalaquita: '#d8402a', parmesano: '#e8a94b', oregano: '#5c6f2a', kani: '#ff9a62', jalapeno: '#8db83a',
  tartar: '#f2744b', togarashi: '#cf3a1c', sesame: '#2a1c12', 'sesame-coat': '#2a1c12',
};

const BIG = new Set(['camote', 'wantan', 'pota', 'calamar', 'chalaquita', 'kani', 'jalapeno', 'tartar']);
type Dot = [x: number, y: number, r: number];
const HEAP: Dot[] = [[-0.34, 0.02, 0.17], [0.3, 0.03, 0.18], [0, -0.1, 0.22], [-0.16, -0.24, 0.13], [0.17, -0.25, 0.13]];
/** Dos repartos sobre el lomo: el segundo topping suelto cae entre los puntos del primero. */
const SPRINKLE: Dot[][] = [
  [[-0.42, 0.12, 0.055], [-0.14, -0.03, 0.06], [0.16, -0.01, 0.055], [0.44, 0.13, 0.06]],
  [[-0.57, 0.24, 0.05], [-0.28, 0.03, 0.055], [0.01, -0.04, 0.055], [0.3, 0.04, 0.05], [0.58, 0.25, 0.05]],
];
const COAT = [[-0.62, 0.42], [-0.2, 0.09], [0.28, 0.12], [0.68, 0.5], [0.84, 1.2], [-0.8, 1.1], [0.88, 1.9], [-0.9, 1.85], [-0.3, 2.53], [0.35, 2.52]];

/** Lámina que abraza el lomo: `depth` es cuánto baja por los costados. */
function cap(depth: number, thick: number, color: string, wave = 0, dy = 0) {
  const r = RT + thick / 2;
  const y = TOP - YT;
  const a = Math.min(Math.PI / 2 - PHI, depth);
  const x = Math.sin(a) * r;
  const yy = y - Math.cos(a) * r;
  const drop = depth > Math.PI / 2 - PHI ? depth - (Math.PI / 2 - PHI) : 0;
  const t = drop ? `l${n(drop * 0.12)} ${n(drop * 0.8 + wave)}` : '';
  const t0 = drop ? `M${n(-x - drop * 0.12)} ${n(yy + drop * 0.8)}L${n(-x)} ${n(yy)}` : `M${n(-x)} ${n(yy)}`;
  const move = dy ? ` transform="translate(0 ${n(dy)})"` : '';
  return `<path${move} d="${t0}A${n(r)} ${n(r)} 0 0 1 ${n(x)} ${n(yy)}${t}" fill="none" stroke="${color}" stroke-width="${n(thick)}" stroke-linecap="round"/>`;
}

export const CUT_VIEWBOX = '-1.12 -.56 2.24 3.24';
export const CUT_SIZE = '0 0 2.24 3.24';

/** Dibujo del corte, sin envoltura: sirve para el sprite y para el favicon. */
export function cutArt(m: Maki) {
  const id = `h-${m.id}`;
  const parts: string[] = [];
  for (const [kind, x0, y0, x1, y1] of BOX[m.fill] ?? []) {
    const [shell, core] = HEART[kind];
    const cx = (Math.max(x0, -0.6) + Math.min(x1, 0.6)) / 2;
    const top = Math.max(y0, 0.32);
    const bot = Math.min(y1, 2.32);
    parts.push(`<rect x="${n(x0)}" y="${n(y0)}" width="${n(x1 - x0)}" height="${n(y1 - y0)}" fill="${shell ?? core}"/>`);
    if (shell) {
      const rx = (Math.min(x1, 0.68) - Math.max(x0, -0.68)) * 0.35;
      parts.push(`<ellipse cx="${n(cx)}" cy="${n((top + bot) / 2)}" rx="${n(rx)}" ry="${n((bot - top) * 0.33)}" fill="${core}"/>`);
    }
    if (kind === 'palta') parts.push(`<ellipse cx="${n(cx)}" cy="${n((top + bot) / 2 + 0.06)}" rx=".26" ry=".28" fill="#e7e28a"/>`);
  }
  const over: string[] = [];
  let up = 0;
  if (m.cover) {
    over.push(cap(1.5, 0.19, COVER[m.cover]));
    up = 0.14;
  }
  if (m.sauce) {
    const { shape, color, second } = m.sauce;
    const depth = shape === 'cap' ? 1.62 : shape === 'ribbon' ? 0.62 : 1.1;
    over.push(cap(depth, shape === 'drizzle' ? 0.09 : 0.17, color, 0.1, -up));
    if (second) over.push(cap(0.7, 0.08, second, 0, -up - 0.08));
    up += 0.12;
  }
  let loose = 0;
  for (const t of m.toppers) {
    const c = TOP_COLOR[t];
    if (t === 'sesame-coat') {
      for (const [x, y] of COAT) over.push(`<circle cx="${x}" cy="${y}" r=".055" fill="${c}"/>`);
      continue;
    }
    for (const [x, y, r] of BIG.has(t) ? HEAP : SPRINKLE[loose++ % 2]) over.push(`<circle cx="${n(x)}" cy="${n(y - up)}" r="${n(r)}" fill="${c}"/>`);
  }
  const rice = m.skin ? '#e3a043' : '#fffaf0';
  const inner = m.skin ? `<path d="${arch(0.1)}" fill="#fffaf0"/>` : '';
  return `<clipPath id="${id}"><path d="${IN}"/></clipPath><path d="${OUT}" fill="${rice}"/>${inner}` +
    `<path d="${NORI}" fill="#15180f"/><g clip-path="url(#${id})">${parts.join('')}</g>${over.join('')}`;
}
