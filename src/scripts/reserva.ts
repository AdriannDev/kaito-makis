import { barra, barraMinutes, barraPrice, lasts, soles } from '../lib/barra';
import { dayHours, firstDay, holidays, locales, slots } from '../lib/hours';
import { addDays, limaNow, longDate, time12 } from '../lib/lima';
import { reservaMessage, waLink, type Reserva } from '../lib/whatsapp';

/** Con cuántos días de anticipación se puede pedir mesa. */
const AHEAD = 90;

/** La comanda: valida, arma el mensaje y abre WhatsApp. Nada se guarda en la web. */
export function reserva() {
  const form = document.querySelector<HTMLFormElement>('[data-reserva]')!;
  const el = <T extends HTMLElement>(s: string) => form.querySelector<T>(s)!;
  const date = el<HTMLInputElement>('[name=fecha]');
  const people = el<HTMLInputElement>('[name=personas]');
  const name = el<HTMLInputElement>('[name=nombre]');
  const note = el<HTMLInputElement>('[name=nota]');
  const hours = el('[data-horas]');
  const price = el('[data-precio]');
  const bubble = document.querySelector<HTMLElement>('[data-previa]')!;
  const message = document.querySelector<HTMLElement>('[data-mensaje]')!;

  const pick = (n: string) => el<HTMLInputElement>(`[name=${n}]:checked`)?.value ?? '';
  const local = () => locales.find((l) => l.id === pick('local'))!;
  const time = () => pick('hora');
  const count = () => Math.max(1, Math.min(40, Math.round(Number(people.value)) || 0));

  const fail = (field: string, text = '') => {
    const box = el(`[data-error=${field}]`);
    box.textContent = text;
    box.hidden = !text;
    const input = field === 'fecha' ? date : field === 'nombre' ? name : null;
    if (input) input.setAttribute('aria-invalid', String(!!text));
    return !!text;
  };

  const dateError = () => {
    if (!date.value) return 'Elige el día de tu visita.';
    if (date.value < limaNow().iso) return 'Ese día ya pasó. Elige otro.';
    if (date.value > date.max) return `Por ahora recibimos reservas hasta el ${longDate(date.max)}.`;
    if (!dayHours(local(), date.value)) return `Ese día no abrimos${holidays[date.value] ? ` (${holidays[date.value].label})` : ''}. Elige otro.`;
    if (!slots(local(), date.value).length) return 'Ya no quedan horarios para ese día. Elige otro.';
    return '';
  };

  const paintHours = () => {
    const keep = time();
    hours.replaceChildren(
      ...slots(local(), date.value).map((t) => {
        const label = document.createElement('label');
        const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'hora', value: t, checked: t === keep });
        const span = document.createElement('span');
        span.className = 'num';
        span.textContent = time12(t).replace(/\. m\.$/, 'm').replace(/ ([ap])m$/, ' $1m');
        label.append(input, span);
        return label;
      }),
    );
    (hours.closest('fieldset') as HTMLElement).hidden = !hours.childElementCount;
  };

  const values = (): Reserva => ({
    local: local(), date: date.value, time: time(), people: count(), name: name.value, plan: pick('plan') as Reserva['plan'], note: note.value,
  });

  const paint = () => {
    const v = values();
    if (v.date) {
      const each = barraPrice(v.date);
      const min = v.time ? barraMinutes(v.local, v.date, v.time) : barra.hours * 60;
      const early = min < barra.hours * 60 ? ` A las ${time12(v.time)} alcanzas ${lasts(min)} de barra, hasta el cierre.` : '';
      price.textContent = v.plan === 'barra'
        ? `Barra libre el ${longDate(v.date)}: ${soles(each)} por persona, ${soles(each * v.people)} en total.${early}`
        : 'Pides de la carta y pagas en el local.';
      message.textContent = reservaMessage(v);
      bubble.hidden = false;
    }
  };

  const today = limaNow().iso;
  date.min = today;
  date.max = addDays(today, AHEAD);
  date.value = firstDay([local()]);
  paintHours();
  paint();

  form.addEventListener('input', (e) => {
    const n = (e.target as HTMLInputElement).name;
    if (n === 'fecha' || n === 'local') {
      paintHours();
      fail('fecha', dateError());
      fail('hora');
    }
    if (n === 'hora') fail('hora');
    if (n === 'nombre' && name.value.trim()) fail('nombre');
    paint();
  });
  people.addEventListener('blur', () => {
    people.value = String(count());
    paint();
  });
  form.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('[data-gente]');
    if (!b) return;
    people.value = String(Math.max(1, Math.min(40, count() + Number(b.dataset.gente))));
    paint();
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    // la página pudo quedar abierta un buen rato: se ofrecen solo las horas que siguen libres
    const chosen = time();
    paintHours();
    const badDate = fail('fecha', dateError());
    const badHour = !badDate && fail('hora', time() ? '' : chosen ? 'Esa hora ya pasó. Elige otra.' : 'Elige una hora.');
    const badName = fail('nombre', name.value.trim() ? '' : 'Escribe tu nombre para la reserva.');
    if (badDate || badHour || badName) {
      (badDate ? date : badHour ? hours.querySelector('input')! : name).focus();
      return;
    }
    const v = values();
    // en el celular la misma pestaña abre la app; una nueva quedaría en blanco
    const target = matchMedia('(hover: hover)').matches ? '_blank' : '_self';
    Object.assign(document.createElement('a'), { href: waLink(v.local.phone, reservaMessage(v)), target, rel: 'noopener' }).click();
  });

  return (iso: string) => {
    el<HTMLInputElement>('[name=plan][value=barra]').checked = true;
    date.value = iso;
    date.dispatchEvent(new Event('input', { bubbles: true }));
  };
}
