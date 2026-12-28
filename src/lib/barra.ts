import data from '../data/barra.json';
import { addDays, dayOfWeek, isHoliday } from './lima';

export type Dish = 'cortes' | 'alitas' | 'gyozas' | 'sandwich';
export const barra = data;

export const soles = (n: number) => `S/ ${Number.isInteger(n) ? n : n.toFixed(2)}`;

export function barraPrice(iso: string) {
  const d = dayOfWeek(iso);
  return isHoliday(iso) || d === 0 || d >= 5 ? barra.price.weekend : barra.price.weekday;
}

/** Los próximos siete días con su precio. */
export function dayPrices(from: string) {
  return Array.from({ length: 7 }, (_, i) => {
    const iso = addDays(from, i);
    return { iso, dow: dayOfWeek(iso), price: barraPrice(iso), holiday: isHoliday(iso) };
  });
}

const round = (n: number) => Math.round(n * 100) / 100;

/** Cuánto costaría lo mismo a la carta y cuántos cortes faltan para ganarle a la barra. */
export function barraScore(plate: Partial<Record<Dish, number>>, price: number) {
  let carta = 0;
  for (const [k, n] of Object.entries(plate) as [Dish, number][]) carta += (n / barra.carta[k].per) * barra.carta[k].price;
  const cut = barra.carta.cortes.price / barra.carta.cortes.per;
  carta = round(carta);
  const wins = carta >= price;
  return { carta, diff: round(carta - price), wins, missing: wins ? 0 : Math.ceil((price - carta) / cut) };
}
