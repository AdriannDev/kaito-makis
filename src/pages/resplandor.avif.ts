import sharp from 'sharp';
import { AURA, RESPLANDOR } from '../brand/muro';
import { LETREROS, type Tono } from '../brand/neon';

/** Luz que cada color deja en la pared. */
const LUZ: Record<Tono, string> = {
  blanco: '#bfe4ff', celeste: '#12b4ff', azul: '#3350ff', amarillo: '#ffd91a', ambar: '#ff9d12',
  naranja: '#ff5a12', rojo: '#ff2a22', magenta: '#ff35c4', violeta: '#9130ff', verde: '#12d968',
};
/** Está todo desenfocado: con un quinto del tamaño alcanza, y pesa muy poco. */
const ESCALA = 0.2;

const { w, h, piezas } = RESPLANDOR;

/** El tubo borroso dos veces: un halo ancho sobre la pared y uno pegado al tubo. */
async function halo(radio: number, fuerza: number) {
  const tubos = [...piezas.values()].map(({ id, tono, x, y, w, h }) => {
    const trazos = LETREROS[id].t.map(([c, d]) => `<path d="${d}" stroke="${LUZ[tono && c === 'blanco' ? tono : c]}"/>`).join('');
    return `<g transform="translate(${x + w / 2} ${y + h / 2})">${trazos}</g>`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w * ESCALA}" height="${h * ESCALA}" viewBox="0 0 ${w} ${h}">
    <g fill="none" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="${fuerza}">${tubos.join('')}</g></svg>`;
  return sharp(new TextEncoder().encode(svg)).blur(radio * ESCALA).png().toBuffer();
}

/** Los resplandores de todos los letreros en una lámina: la imagen sale de los mismos trazos que el dibujo. */
export async function GET() {
  const [ancho, corto] = await Promise.all([halo(AURA / 2.2, 0.6), halo(9, 0.62)]);
  const foto = await sharp(ancho).composite([{ input: corto }]).avif({ quality: 42, effort: 5 }).toBuffer();
  return new Response(new Uint8Array(foto), { headers: { 'Content-Type': 'image/avif' } });
}
