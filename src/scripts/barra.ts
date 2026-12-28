import { dayPrices, soles } from '../lib/barra';
import { firstDay, locales } from '../lib/hours';
import { addDays, dayName, limaNow } from '../lib/lima';
import { seguirFoco } from './tira';

const SHORT = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];

/** Precios de los próximos siete días: al tocar uno, el botón reserva para ese día. */
export function barraLibre(reservar: (iso: string) => void) {
  const strip = document.querySelector<HTMLElement>('[data-dias]')!;
  const buttons = [...strip.querySelectorAll<HTMLButtonElement>('button')];
  const link = document.querySelector<HTMLAnchorElement>('[data-reserva-dia]')!;

  // la página pudo generarse otro día: las fechas se escriben de nuevo con la de hoy
  const today = limaNow().iso;
  dayPrices(firstDay(locales)).forEach((d, i) => {
    const b = buttons[i];
    b.dataset.dia = d.iso;
    b.disabled = d.closed;
    b.querySelector('.d')!.innerHTML = `${d.iso === today ? 'hoy' : SHORT[d.dow]} <b class="num">${Number(d.iso.slice(8))}</b>`;
    b.querySelector('strong')!.textContent = d.closed ? 'Cerrado' : soles(d.price);
    b.querySelector('.f')?.remove();
    if (d.holiday && !d.closed) b.insertAdjacentHTML('beforeend', '<span class="f">Feriado</span>');
  });
  const scope = strip.getAttributeNames().find((a) => a.startsWith('data-astro-cid'));
  if (scope) for (const el of strip.querySelectorAll('.d b, .f')) el.setAttribute(scope, '');

  let day = buttons.find((b) => !b.disabled) ?? buttons[0];
  const paint = () => {
    for (const b of buttons) b.setAttribute('aria-pressed', String(b === day));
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
  link.addEventListener('click', () => reservar(day.dataset.dia!));
  paint();
}
