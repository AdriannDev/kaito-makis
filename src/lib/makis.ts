import data from '../data/makis.json';

export type Family = 'cevichero' | 'criollo' | 'gratinado' | 'picante' | 'fresco';

export interface Maki {
  id: string;
  name: string;
  family: Family;
  /** Frase corta de la carta. */
  note: string;
  inside: string[];
  outside: string[];
  /** Campo de color sobre el que se presenta. */
  field: string;
  fill: string;
  cover: string | null;
  sauce: { shape: 'cap' | 'ribbon' | 'drizzle'; color: string; second?: string; seeds?: boolean } | null;
  toppers: string[];
  skin?: 'crunch';
  isNew?: boolean;
}

export const makis = data as Maki[];

/** `pasa` es el maki que la representa cuando el visor avanza con el scroll. */
export const families: { id: Family; name: string; text: string; pasa: string }[] = [
  { id: 'cevichero', name: 'Cevicheros', text: 'Leche de tigre, pesca del día y pulpo.', pasa: 'acevichado' },
  { id: 'criollo', name: 'Criollos y parrilleros', text: 'Lomo, cecina, plátano y brasa.', pasa: 'a-lo-pobre' },
  { id: 'gratinado', name: 'Gratinados', text: 'Queso y soplete, directo en la barra.', pasa: 'pizza' },
  { id: 'picante', name: 'Picantes', text: 'Spicy, rocoto, togarashi y jalapeño.', pasa: 'imperial' },
  { id: 'fresco', name: 'Frescos y crocantes', text: 'Palta, mango, maracuyá y crocante.', pasa: 'oriental' },
];

const DECENAS = ['treinta', 'cuarenta', 'cincuenta'];
const UNIDADES = ['', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
const VEINTI = ['veinte', 'veintiún', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];

/** Cantidad en letras, como va delante de «makis». Fuera de 20 a 59 devuelve la cifra. */
export function enLetras(n: number) {
  if (n < 20 || n > 59) return String(n);
  if (n < 30) return VEINTI[n - 20];
  const u = n % 10;
  return DECENAS[Math.floor(n / 10) - 3] + (u ? ` y ${UNIDADES[u]}` : '');
}
