import { barraScore, dayPrices, soles, type Dish } from '../lib/barra';
import { firstDay, locales } from '../lib/hours';
import { addDays, dayName, limaNow } from '../lib/lima';
import { seguirFoco } from './tira';

const SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/** Tira de precios de la semana y la cuenta «¿Le ganas a la barra?». */
export function barraLibre(reservar: (iso: string) => void) {
  const strip = document.querySelector<HTMLElement>('[data-dias]')!;
  const buttons = [...strip.querySelectorAll<HTMLButtonElement>('button')];
  const form = document.querySelector<HTMLFormElement>('[data-cuenta]')!;
  const link = document.querySelector<HTMLAnchorElement>('[data-reserva-dia]')!;
  const range = form.querySelector<HTMLInputElement>('input[type=range]')!;
  const cuts = [...form.querySelectorAll<HTMLElement>('[data-corte]')];
  const text = (k: string) => form.querySelector<HTMLElement>(`[data-t=${k}]`)!;
  const num = (k: string) => form.querySelector<HTMLOutputElement>(`[data-n=${k}]`)!;

  const today = limaNow().iso;
  dayPrices(firstDay(locales)).forEach((d, i) => {
    const b = buttons[i];
    b.dataset.dia = d.iso;
    b.dataset.precio = String(d.price);
    b.disabled = d.closed;
    b.querySelector('.d')!.innerHTML = `${d.iso === today ? 'hoy' : SHORT[d.dow]} <b class="num">${Number(d.iso.slice(8))}</b>`;
    b.querySelector('strong')!.textContent = d.closed ? 'Cerrado' : soles(d.price);
    b.querySelector('.f')?.remove();
    if (d.holiday && !d.closed) b.insertAdjacentHTML('beforeend', '<span class="f">Feriado</span>');
  });
  const scope = strip.getAttributeNames().find((a) => a.startsWith('data-astro-cid'));
  if (scope) for (const el of strip.querySelectorAll('.d b, .f')) el.setAttribute(scope, '');

  let day = buttons.find((b) => !b.disabled) ?? buttons[0];
  const plate: Record<Dish, number> = { cortes: Number(range.value), alitas: 0, gyozas: 0, sandwich: 0 };
  for (const k of ['alitas', 'gyozas', 'sandwich'] as const) plate[k] = Number(num(k).textContent);

  const paint = () => {
    const price = Number(day.dataset.precio);
    const s = barraScore(plate, price);
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === day));
    range.setAttribute('aria-valuetext', `${plate.cortes} cortes`);
    range.style.setProperty('--v', `${(plate.cortes / Number(range.max)) * 100}%`);
    cuts.forEach((c, i) => c.classList.toggle('on', i < plate.cortes));
    for (const k of Object.keys(plate) as Dish[]) num(k).textContent = String(plate[k]);
    text('carta').textContent = soles(s.carta);
    text('precio').textContent = soles(price);
    text('veredicto').textContent = s.wins
      ? s.diff === 0 ? 'Quedan a mano' : `Ganas ${soles(s.diff)}`
      : `Te ${s.missing === 1 ? 'falta 1 corte' : `faltan ${s.missing} cortes`}`;
    const iso = day.dataset.dia!;
    link.textContent = `Reservar para ${iso === today ? 'hoy' : iso === addDays(today, 1) ? 'mañana' : `el ${dayName(iso)}`}`;
  };

  seguirFoco(strip);
  strip.addEventListener('click', (e) => {
    const b = (e.target as Element).closest('button');
    if (!b) return;
    day = b;
    paint();
  });
  range.addEventListener('input', () => {
    plate.cortes = Number(range.value);
    paint();
  });
  form.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-suma]');
    if (!b) return;
    const k = b.dataset.de as Dish;
    const max = Number(form.querySelector<HTMLElement>(`[data-de=${k}][data-max]`)!.dataset.max);
    plate[k] = Math.max(0, Math.min(max, plate[k] + Number(b.dataset.suma)));
    paint();
  });
  form.addEventListener('submit', (e) => e.preventDefault());
  link.addEventListener('click', () => reservar(day.dataset.dia!));
  paint();
}
