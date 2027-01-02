import type { Maki } from '../lib/makis';
import { ruta } from '../lib/ruta';
import { avanzar, avance, fijar, quieto, type Tramo } from '../lib/tramos';
import { centrar, seguirFoco } from './tira';

export interface MakiVista extends Maki {
  ink: boolean;
  fit: { d: [number, number]; m: [number, number] };
}
export interface Cambio { maki: MakiVista; dir: number }

/** Entre un cambio y otro por scroll, para no pasar por todos cuando alguien baja de golpe. */
const RITMO = 450;

/**
 * Estado del visor. La escena 3D escucha `maki` y `desarmar` sobre la sección.
 * Mientras está quieto en pantalla, bajar o subir muestra un maki de cada familia (lib/tramos).
 */
export function visor() {
  const root = document.querySelector<HTMLElement>('[data-visor]')!;
  const list = JSON.parse(root.querySelector('[data-carta]')!.textContent!) as MakiVista[];
  const rail = root.querySelector<HTMLElement>('[data-cortes]')!;
  const chips = new Map([...rail.querySelectorAll<HTMLButtonElement>('[data-maki]')].map((b) => [b.dataset.maki!, b]));
  const order = [...chips.keys()];
  const still = root.querySelector<HTMLImageElement>('[data-quieto]')!;
  const big = root.querySelector<HTMLElement>('[data-nombre]')!;
  const apart = root.querySelector<HTMLButtonElement>('[data-desarmar]')!;
  const field = (k: string) => root.querySelector<HTMLElement>(`[data-f=${k}]`)!;
  const pin = root.querySelector<HTMLElement>('[data-frente]')!;
  const card = root.querySelector<HTMLElement>('[data-ficha]')!;
  const fams = [...rail.querySelectorAll<HTMLElement>('[data-familia]')].map((el) => ({ el, star: el.dataset.familia! }));
  const famOf = (id: string) => fams.findIndex((f) => f.el.contains(chips.get(id)!));
  let at = 0;

  // la pausa: lo que mide la sección menos el visor y la carta que después lo tapa
  const size = () => {
    const h = pin.offsetHeight;
    const wait = Math.max(0, root.offsetHeight - 2 * h);
    return { h, wait, step: wait / fams.length, y: -root.getBoundingClientRect().top };
  };
  const within = (y: number, wait: number) => Math.min(Math.max(0, wait - 1), Math.max(0, y));
  let stop: Tramo = { desde: 0, parada: 0 };
  /** Elegir o desarmar a mano le devuelve su tiempo a lo que se está mirando. */
  const stay = () => {
    const { wait, step, y } = size();
    stop = fijar(famOf(order[at]), within(y, wait), step);
    follow();
  };

  const setApart = (on: boolean) => {
    apart.querySelector('span')!.textContent = on ? 'Armar' : 'Desarmar';
    apart.classList.toggle('line', on);
    root.toggleAttribute('data-abierto', on);
    root.dispatchEvent(new CustomEvent('desarmar', { detail: on }));
  };

  const show = (id: string, dir?: number) => {
    const next = order.indexOf(id);
    if (next < 0 || next === at) return;
    dir ??= next > at ? 1 : -1;
    at = next;
    const m = list.find((x) => x.id === id)!;
    for (const [k, b] of chips) b.setAttribute('aria-pressed', String(k === id));
    centrar(rail, chips.get(id)!);
    root.dataset.tone = m.ink ? 'ink' : 'rice';
    const s = root.style;
    s.setProperty('--c', `var(--${m.field})`);
    s.setProperty('--fd', String(m.fit.d[0]));
    s.setProperty('--wd', `${m.fit.d[1]}%`);
    s.setProperty('--fm', String(m.fit.m[0]));
    s.setProperty('--wm', `${m.fit.m[1]}%`);
    big.textContent = m.name;
    big.toggleAttribute('data-tilde', /[áéíóúñ]/i.test(m.name));
    field('name').textContent = m.name;
    field('note').textContent = m.note;
    field('inside').textContent = m.inside.join(', ');
    field('outside').textContent = m.outside.join(', ');
    still.src = ruta(`quietos/${id}.webp`);
    if (root.hasAttribute('data-abierto')) setApart(false);
    root.dispatchEvent(new CustomEvent<Cambio>('maki', { detail: { maki: m, dir } }));
  };
  /** Un maki elegido a mano. */
  const pick = (id: string, dir?: number) => {
    card.setAttribute('aria-live', 'polite');
    show(id, dir);
    stay();
  };

  // --- Con el scroll ----------------------------------------------------
  let turn = 0;
  let changed = 0;
  let down = 1;
  let lastY = 0;
  let lastStep = 0;
  const follow = () => {
    const { h, wait, step, y } = size();
    if (y !== lastY) down = y > lastY ? 1 : -1;
    lastY = y;
    // un maki desarmado no sale de su sección
    if (!quieto(y, wait, h * 0.12) && root.hasAttribute('data-abierto')) setApart(false);
    const here = within(y, wait);
    // al girar el celular cambian las medidas: se queda con el que estaba
    if (lastStep && Math.abs(step - lastStep) > 1) stop = fijar(famOf(order[at]), here, step);
    lastStep = step;
    stop = avanzar(stop, here, step, fams.length);
    fams.forEach((f, i) => f.el.style.setProperty('--av', i === stop.parada ? avance(stop, here, step).toFixed(3) : '0'));
    if (turn || famOf(order[at]) === stop.parada) return;
    turn = window.setTimeout(() => {
      turn = 0;
      if (famOf(order[at]) === stop.parada) return;
      changed = performance.now();
      // quien usa lector de pantalla no escucha cada maki que pasa: solo los que elige
      card.setAttribute('aria-live', 'off');
      show(fams[stop.parada].star, down);
    }, Math.max(0, changed + RITMO - performance.now()));
  };
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', follow, { passive: true });

  rail.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-maki]');
    if (b) pick(b.dataset.maki!);
  });
  for (const b of root.querySelectorAll<HTMLElement>('[data-paso]')) {
    const d = Number(b.dataset.paso);
    b.addEventListener('click', () => pick(order[(at + d + order.length) % order.length], d));
  }
  apart.addEventListener('click', () => {
    setApart(!root.hasAttribute('data-abierto'));
    stay();
  });
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-ver]');
    if (a) pick(a.dataset.ver!);
  });
  seguirFoco(rail);
  // la carta sube y tapa el visor: al llegar con el teclado se muestra entero, después del scroll propio del foco
  root.addEventListener('focusin', (e) => {
    if (!(e.target as Element).matches(':focus-visible')) return;
    requestAnimationFrame(() => {
      const { wait, y } = size();
      if (!quieto(y, wait, 0)) scrollBy({ top: Math.min(wait, Math.max(0, y)) - y, behavior: 'instant' });
    });
  });
  const linked = /^#maki-([\w-]+)$/.exec(location.hash)?.[1];
  if (linked && chips.has(linked)) {
    root.scrollIntoView();
    pick(linked);
  }
  follow();
  return { root, list, current: () => list.find((m) => m.id === order[at])! };
}
