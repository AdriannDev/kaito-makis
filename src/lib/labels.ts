import type { Maki } from './makis';
import type { Layer } from '../stage/maki';

/** Palabras de la carta que nombran cada pieza 3D. Solo se rotula lo que la carta menciona. */
const WORDS: Record<string, string[]> = {
  ebi: ['langostino'], palta: ['palta'], queso: ['queso crema'], trucha: ['trucha'], lomo: ['lomo'],
  platano: ['plátano'], cecina: ['cecina'], sakana: ['sakana'],
  negi: ['cebolla china', 'negui'], togarashi: ['togarashi'], culantro: ['hojas de culantro'], camote: ['camote'],
  pota: ['pota'], calamar: ['calamar'], sesame: ['ajonjolí'], 'sesame-coat': ['ajonjolí'], chalaquita: ['chalaquito'],
  parmesano: ['parmesano'], oregano: ['orégano'], kani: ['cangrejo'], jalapeno: ['jalapeño'], tartar: ['tartar'],
  wantan: ['wantán', 'hilos crocantes'], second: ['anguila'], skin: ['cubierta'],
};
const COVER: Record<string, string[]> = {
  fish: ['pesca'], salmon: ['salmón'], trucha: ['trucha'], palta: ['palta'], mango: ['mango'], carne: ['carne'],
  pulpo: ['pulpo'], mozzarella: ['mozzarella'], concha: ['concha'],
};
const SAUCE = ['leche de tigre', 'mayo', 'chimichurri', 'coulis', 'spicy', 'salsa parrillera', 'salsa tiradito', 'salsa oriental', 'salsa de anguila'];

export function labelLayers<L extends Pick<Layer, 'role' | 'part'>>(m: Maki, layers: L[]) {
  const used = new Set<string>();
  const find = (list: string[], words: string[]) => {
    for (const w of words) {
      const hit = list.find((t) => !used.has(t) && t.toLowerCase().includes(w));
      if (hit) {
        used.add(hit);
        return hit;
      }
    }
    return null;
  };
  const out: { layer: L; name: string }[] = [];
  for (const layer of layers) {
    const words = layer.role === 'cover' ? COVER[m.cover ?? ''] : layer.part === 'sauce' ? SAUCE : WORDS[layer.part];
    const name = find(layer.role === 'fill' ? m.inside : m.outside, words ?? []);
    if (name) out.push({ layer, name });
  }
  return out;
}
