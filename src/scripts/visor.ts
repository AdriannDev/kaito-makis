import type { Maki } from '../lib/makis';
import { ruta } from '../lib/ruta';
import { centrar, seguirFoco } from './tira';

export interface MakiVista extends Maki {
  ink: boolean;
  fit: { d: [number, number]; m: [number, number] };
}
export interface Cambio { maki: MakiVista; dir: number }

/** Estado del visor. La escena 3D escucha `maki` y `desarmar` sobre la sección. */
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
  let at = 0;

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

  rail.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLElement>('[data-maki]');
    if (b) show(b.dataset.maki!);
  });
  for (const b of root.querySelectorAll<HTMLElement>('[data-paso]')) {
    const d = Number(b.dataset.paso);
    b.addEventListener('click', () => show(order[(at + d + order.length) % order.length], d));
  }
  apart.addEventListener('click', () => setApart(!root.hasAttribute('data-abierto')));
  document.addEventListener('click', (e) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-ver]');
    if (a) show(a.dataset.ver!);
  });
  seguirFoco(rail);
  // la carta sube y tapa el visor: al llegar con el teclado se muestra entero, después del scroll propio del foco
  root.addEventListener('focusin', (e) => {
    if ((e.target as Element).matches(':focus-visible')) requestAnimationFrame(() => root.scrollIntoView({ behavior: 'instant' }));
  });
  const linked = /^#maki-([\w-]+)$/.exec(location.hash)?.[1];
  if (linked && chips.has(linked)) {
    show(linked);
    root.scrollIntoView();
  }
  return { root, list, current: () => list.find((m) => m.id === order[at])! };
}
