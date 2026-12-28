import combos from '../data/combos.json';
import data from '../data/carta.json';

export interface Plato {
  id: string;
  name: string;
  text?: string;
  /** Precio de delivery. Si está, el plato se puede agregar al pedido. */
  price?: number;
  /** Dónde se pide lo que todavía no tiene precio publicado. */
  donde?: string;
  isNew?: boolean;
}
export interface Salsa { id: string; name: string; hot: number }
export interface MakiBarra { id: string; name: string; inside: string[]; outside: string[]; isNew?: boolean }

export interface Carta {
  alitas: { tamanos: { n: number; price: number }[]; salsas: Salsa[] };
  piqueos: Plato[];
  tazones: Plato[];
  extras: Required<Pick<Plato, 'id' | 'name' | 'price'>>[];
  bebidas: { delivery: Required<Pick<Plato, 'id' | 'name' | 'price'>>; local: { name: string; items: [string, number][] }[] };
  postres: Plato[];
  kids: Plato;
  /** Makis que solo se sirven en la barra libre. */
  barraLibre: MakiBarra[];
}
export const carta = data as unknown as Carta;

/** Precio de los 12 cortes de un sabor. */
export const precioMaki = combos[0].price;

const minuscula = (s: string) => s[0].toLowerCase() + s.slice(1);
export const mayuscula = (s: string) => s[0].toUpperCase() + s.slice(1);

/** «queso crema y palta», «mayo e hilos de camote». */
export function lista(cosas: string[]) {
  const c = cosas.map(minuscula);
  const fin = c.pop()!;
  if (!c.length) return fin;
  return `${c.join(', ')} ${/^h?i(?!e)/.test(fin) ? 'e' : 'y'} ${fin}`;
}

export function frase({ inside, outside }: { inside: string[]; outside: string[] }) {
  return `${mayuscula(lista(inside))}. Encima, ${lista(outside)}.`;
}

/** «alitas acevichadas», «alitas BBQ», «alitas en salsa de piña». */
export const conSalsa = (salsa: string) => `alitas ${/^salsa /i.test(salsa) ? 'en ' : ''}${/^[A-Z]{2}/.test(salsa) ? salsa : minuscula(salsa)}`;

const POCOS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce'];
/** Cantidad en letras hasta doce, en femenino: «nueve salsas», «tres horas». */
export const pocos = (n: number) => POCOS[n] ?? String(n);

/** Los combos de dos sabores a más, con lo que se ahorra frente a pedir los mismos cortes de 12 en 12. */
export const mesa = combos.slice(1).map((c) => {
  const n = c.cortes / combos[0].cortes;
  return { ...c, id: `combo-${c.cortes}`, sabores: `${pocos(n)} sabores`, ahorro: Math.round((n * precioMaki - c.price) * 100) / 100 };
});
