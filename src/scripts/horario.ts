import { locales, openState } from '../lib/hours';

/** «Abierto ahora» en hora de Lima, refrescado cada minuto. */
export function horario() {
  const paint = () => {
    for (const el of document.querySelectorAll<HTMLElement>('[data-open]')) {
      const s = openState(locales.find((l) => l.id === el.dataset.open)!);
      if (el.textContent !== s.label) el.textContent = s.label;
      el.dataset.state = s.open ? 'open' : 'closed';
    }
  };
  paint();
  setInterval(paint, 60_000);
}
