import data from '../data/locales.json';
import fiestas from '../data/fiestas.json';
import { addDays, dayName, dayOfWeek, fromMin, limaNow, time12, toMin } from './lima';

export interface Local {
  id: string;
  name: string;
  address: string;
  phone: string;
  phoneText: string;
  rappi: string;
  maps: string;
  geo: { street: string; district: string };
  hours: { weekdays: [string, string]; sunday: [string, string] };
}

export const locales = data as Local[];
type Fiesta = { close?: string; closed?: boolean; label: string };
export const holidays = fiestas as Record<string, Fiesta>;

/** Última hora que se ofrece para reservar, contada desde el cierre. */
const LAST_SEAT = 90;
/** Margen mínimo entre ahora y la reserva. */
const LEAD = 30;
const STEP = 30;

export function dayHours(local: Local, iso: string) {
  const special = holidays[iso];
  if (special?.closed) return null;
  const [open, close] = dayOfWeek(iso) === 0 ? local.hours.sunday : local.hours.weekdays;
  return { open, close: special?.close ?? close };
}

export function openState(local: Local, now: Date = new Date()) {
  const { iso, min } = limaNow(now);
  const today = dayHours(local, iso);
  if (today && min >= toMin(today.open) && min < toMin(today.close)) {
    return { open: true, label: `Abierto hasta las ${time12(today.close)}` };
  }
  if (today && min < toMin(today.open)) return { open: false, label: `Abre hoy a las ${time12(today.open)}` };
  for (let i = 1; i <= 7; i++) {
    const day = addDays(iso, i);
    const h = dayHours(local, day);
    if (h) return { open: false, label: `Abre ${i === 1 ? 'mañana' : `el ${dayName(day)}`} a las ${time12(h.open)}` };
  }
  return { open: false, label: 'Cerrado' };
}

export function slots(local: Local, iso: string, now: Date = new Date()) {
  const h = dayHours(local, iso);
  const today = limaNow(now);
  if (!h || iso < today.iso) return [];
  const from = iso === today.iso ? today.min + LEAD : 0;
  const out: string[] = [];
  for (let t = toMin(h.open); t <= toMin(h.close) - LAST_SEAT; t += STEP) if (t >= from) out.push(fromMin(t));
  return out;
}

/** Primer día con horarios libres en alguno de esos locales. */
export function firstDay(from: Local[], now: Date = new Date()) {
  const { iso } = limaNow(now);
  for (let i = 0; i < 14; i++) {
    const day = addDays(iso, i);
    if (from.some((l) => slots(l, day, now).length)) return day;
  }
  return iso;
}
