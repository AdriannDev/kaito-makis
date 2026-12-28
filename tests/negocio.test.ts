import { describe, expect, it } from 'vitest';
import { addDays, isHoliday, limaNow, longDate, time12, toMin } from '../src/lib/lima';
import { dayHours, firstDay, locales, openState, slots } from '../src/lib/hours';
import { barra, barraMinutes, barraPrice, dayPrices, lasts } from '../src/lib/barra';
import { barcoMessage, pedidoMessage, reservaMessage, waLink } from '../src/lib/whatsapp';

const [miraflores, surco] = locales;
/** Lima es UTC-5 todo el año. */
const lima = (s: string) => new Date(`${s}:00-05:00`);

describe('hora de Lima', () => {
  it('no depende de la zona del visitante', () => {
    // 21:15 del sábado en Lima ya es domingo en Tokio
    expect(limaNow(new Date('2027-01-10T02:15:00Z'))).toEqual({ iso: '2027-01-09', dow: 6, min: 21 * 60 + 15 });
  });
  it('conoce feriados fijos y Semana Santa', () => {
    for (const d of ['2027-01-01', '2027-03-25', '2027-03-26', '2027-05-01', '2027-06-07', '2027-06-29', '2027-07-23', '2027-07-28', '2027-07-29', '2027-08-06', '2027-08-30', '2027-10-08', '2027-11-01', '2027-12-08', '2027-12-09', '2027-12-25']) {
      expect(isHoliday(d), d).toBe(true);
    }
    expect(isHoliday('2027-03-28')).toBe(false);
    expect(isHoliday('2027-02-10')).toBe(false);
  });
  it('suma días sin saltarse el fin de mes', () => {
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
  });
  it('escribe la fecha y la hora como se dicen en Lima', () => {
    expect(longDate('2027-01-08')).toBe('viernes 8 de enero');
    expect(time12('12:30')).toBe('12:30 p. m.');
    expect(time12('22:30')).toBe('10:30 p. m.');
  });
});

describe('horarios', () => {
  it('cierra más temprano el domingo', () => {
    expect(dayHours(miraflores, '2027-01-10')).toEqual({ open: '12:30', close: '21:30' });
    expect(dayHours(surco, '2027-01-11')).toEqual({ open: '12:30', close: '22:00' });
  });
  it('respeta las fiestas', () => {
    expect(dayHours(miraflores, '2026-12-24')).toEqual({ open: '12:30', close: '18:30' });
    expect(dayHours(miraflores, '2026-12-25')).toBeNull();
    expect(dayHours(surco, '2026-12-31')?.close).toBe('19:30');
    expect(dayHours(surco, '2027-01-01')).toBeNull();
  });
  it('dice si está abierto y hasta cuándo', () => {
    expect(openState(miraflores, lima('2027-01-08T20:00'))).toEqual({ open: true, label: 'Abierto hasta las 10:30 p. m.' });
    expect(openState(miraflores, lima('2027-01-08T10:00'))).toEqual({ open: false, label: 'Abre hoy a las 12:30 p. m.' });
    expect(openState(miraflores, lima('2027-01-08T23:00'))).toEqual({ open: false, label: 'Abre mañana a las 12:30 p. m.' });
  });
  it('salta los días cerrados al decir cuándo abre', () => {
    expect(openState(surco, lima('2026-12-24T19:00'))).toEqual({ open: false, label: 'Abre el sábado a las 12:30 p. m.' });
  });
  it('ofrece horas solo dentro del turno y después de ahora', () => {
    expect(slots(miraflores, '2027-01-10', lima('2027-01-08T12:00'))).toEqual(expect.arrayContaining(['12:30', '20:00']));
    expect(slots(miraflores, '2027-01-10', lima('2027-01-08T12:00')).at(-1)).toBe('20:00');
    expect(slots(miraflores, '2027-01-08', lima('2027-01-08T19:10'))[0]).toBe('20:00');
    expect(slots(miraflores, '2027-01-08', lima('2027-01-08T23:00'))).toEqual([]);
    expect(slots(miraflores, '2026-12-25', lima('2026-12-20T12:00'))).toEqual([]);
  });
});

describe('primer día para reservar', () => {
  it('es hoy mientras queden horarios', () => {
    expect(firstDay(locales, lima('2026-12-27T15:00'))).toBe('2026-12-27');
  });
  it('pasa a mañana cuando ya cerró la última hora', () => {
    expect(firstDay(locales, lima('2026-12-27T23:50'))).toBe('2026-12-28');
  });
  it('se salta los días cerrados', () => {
    expect(firstDay(locales, lima('2026-12-25T10:00'))).toBe('2026-12-26');
    expect(firstDay([surco], lima('2026-12-31T21:00'))).toBe('2027-01-02');
  });
});

describe('barra libre', () => {
  it('cobra 65 de lunes a jueves y 69 de viernes a domingo', () => {
    expect(barraPrice('2027-01-07')).toBe(65);
    expect(barraPrice('2027-01-08')).toBe(69);
    expect(barraPrice('2027-01-10')).toBe(69);
  });
  it('cobra 69 en feriado aunque caiga entre semana', () => {
    expect(barraPrice('2027-07-28')).toBe(69);
    expect(barraPrice('2027-12-08')).toBe(69);
  });
  it('deja entrar por última vez antes de que cierre cualquier local', () => {
    for (const l of locales) {
      expect(toMin(barra.lastEntry.weekdays), l.name).toBeLessThan(toMin(l.hours.weekdays[1]));
      expect(toMin(barra.lastEntry.sunday), l.name).toBeLessThan(toMin(l.hours.sunday[1]));
    }
  });
  it('arma la semana con el precio de cada día', () => {
    const w = dayPrices('2027-01-06');
    expect(w).toHaveLength(7);
    expect(w[0]).toMatchObject({ iso: '2027-01-06', price: 65 });
    expect(w[2]).toMatchObject({ iso: '2027-01-08', price: 69 });
  });
  it('no la ofrece los días que el local cierra', () => {
    expect(dayPrices('2026-12-30').map((d) => d.closed)).toEqual([false, false, true, false, false, false, false]);
  });
  it('dura tres horas o hasta el cierre', () => {
    expect(barraMinutes(miraflores, '2027-01-08', '19:00')).toBe(180);
    expect(barraMinutes(miraflores, '2027-01-08', '21:00')).toBe(90);
    expect(barraMinutes(miraflores, '2026-12-31', '17:30')).toBe(120);
  });
  it('dice cuánto dura como se habla', () => {
    expect([180, 150, 120, 90, 60, 30].map(lasts)).toEqual(['3 horas', '2 horas y media', '2 horas', 'una hora y media', 'una hora', 'media hora']);
  });
});

describe('reserva por WhatsApp', () => {
  const base = { local: miraflores, date: '2027-01-08', time: '20:00', people: 4, name: '  Ana  ', plan: 'barra' as const, note: '' };
  it('escribe un mensaje claro', () => {
    expect(reservaMessage(base)).toBe(
      'Hola, Kaito. Quiero reservar barra libre en Miraflores.\nNombre: Ana\nFecha: viernes 8 de enero\nHora: 8:00 p. m.\nPersonas: 4\n¿Me confirman, por favor?');
  });
  it('suma la nota y cambia el plan', () => {
    const t = reservaMessage({ ...base, plan: 'carta', note: 'Es un cumpleaños' });
    expect(t).toContain('Quiero reservar una mesa en Miraflores.');
    expect(t).toContain('Nota: Es un cumpleaños');
  });
  it('marca lo que falta mientras se llena', () => {
    const t = reservaMessage({ ...base, name: ' ', time: '' });
    expect(t).toContain('Nombre: …');
    expect(t).toContain('Hora: …');
  });
  it('arma el enlace con el teléfono limpio y el texto escapado', () => {
    expect(waLink(miraflores.phone, 'Hola & chau')).toBe('https://wa.me/51971198719?text=Hola%20%26%20chau');
  });
});

describe('pedidos y barcos por WhatsApp', () => {
  it('nombra el local y deja los datos listos para completar', () => {
    expect(pedidoMessage(surco)).toBe('Hola, Kaito Surco. Quiero pedir delivery.\nPedido: \nDirección: \nNombre: ');
    expect(barcoMessage(miraflores)).toBe('Hola, Kaito Miraflores. Quiero un barco de makis.\nFecha: \nCuántos somos: \n¿Qué tamaños y precios tienen?');
  });
});
