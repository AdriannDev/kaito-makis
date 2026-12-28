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

export const families: { id: Family; name: string; text: string }[] = [
  { id: 'cevichero', name: 'Cevicheros', text: 'Leche de tigre, pesca del día y pulpo.' },
  { id: 'criollo', name: 'Criollos y parrilleros', text: 'Lomo, cecina, plátano y brasa.' },
  { id: 'gratinado', name: 'Gratinados', text: 'Queso y soplete, directo en la barra.' },
  { id: 'picante', name: 'Picantes', text: 'Spicy, rocoto, togarashi y jalapeño.' },
  { id: 'fresco', name: 'Frescos y crocantes', text: 'Palta, mango, maracuyá y crocante.' },
];
