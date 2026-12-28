import type { Local } from './hours';
import { longDate, time12 } from './lima';

export interface Reserva {
  local: Local;
  date: string;
  /** Vacía mientras la persona no elige. */
  time: string;
  people: number;
  name: string;
  plan: 'barra' | 'carta';
  note?: string;
}

export function reservaMessage({ local, date, time, people, name, plan, note }: Reserva) {
  return [
    `Hola, Kaito. Quiero reservar ${plan === 'barra' ? 'barra libre' : 'una mesa'} en ${local.name}.`,
    `Nombre: ${name.trim() || '…'}`,
    `Fecha: ${longDate(date)}`,
    `Hora: ${time ? time12(time) : '…'}`,
    `Personas: ${people}`,
    ...(note?.trim() ? [`Nota: ${note.trim()}`] : []),
    '¿Me confirman, por favor?',
  ].join('\n');
}

export const waLink = (phone: string, text: string) => `https://wa.me/${phone.replace(/\D/g, '')}?text=${encodeURIComponent(text)}`;
