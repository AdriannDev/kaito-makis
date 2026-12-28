/** Fechas en hora de Lima (UTC-5 todo el año), sin importar dónde esté el visitante. */

const DAY = 86_400_000;
const LIMA = -5 * 3_600_000;

const DAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

const HOLIDAYS = new Set([
  '01-01', '05-01', '06-07', '06-29', '07-23', '07-28', '07-29', '08-06',
  '08-30', '10-08', '11-01', '12-08', '12-09', '12-25',
]);

const utc = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};
const toIso = (ms: number) => new Date(ms).toISOString().slice(0, 10);

export interface LimaTime {
  iso: string;
  /** 0 = domingo */
  dow: number;
  /** Minutos desde medianoche */
  min: number;
}

export function limaNow(d: Date = new Date()): LimaTime {
  const l = new Date(d.getTime() + LIMA);
  return { iso: l.toISOString().slice(0, 10), dow: l.getUTCDay(), min: l.getUTCHours() * 60 + l.getUTCMinutes() };
}

export const dayOfWeek = (iso: string) => new Date(utc(iso)).getUTCDay();
export const addDays = (iso: string, n: number) => toIso(utc(iso) + n * DAY);
export const dayName = (iso: string) => DAYS[dayOfWeek(iso)];

/** Domingo de Resurrección (algoritmo gregoriano anónimo). */
function easter(y: number) {
  const a = y % 19;
  const b = Math.floor(y / 100);
  const c = y % 100;
  const h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const n = h + l - 7 * m + 114;
  return Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1);
}

export function isHoliday(iso: string) {
  if (HOLIDAYS.has(iso.slice(5))) return true;
  const e = easter(Number(iso.slice(0, 4)));
  return iso === toIso(e - 3 * DAY) || iso === toIso(e - 2 * DAY);
}

export function longDate(iso: string) {
  const [, m, d] = iso.split('-').map(Number);
  return `${dayName(iso)} ${d} de ${MONTHS[m - 1]}`;
}

export const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};
export const fromMin = (n: number) => `${String(Math.floor(n / 60)).padStart(2, '0')}:${String(n % 60).padStart(2, '0')}`;

export function time12(hhmm: string) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a' : 'p'}. m.`;
}
