import { rotular } from './letrero';

/** La pared: pasar por un plato escribe su nombre en el letrero, y pasar por una categoría voltea las demás piezas. */
export function muro() {
  if (!matchMedia('(hover: hover)').matches) return;
  const pared = document.querySelector<HTMLElement>('[data-muro]')!;
  const letrero = pared.querySelector<HTMLElement>('[data-letrero]')!;
  const nombre = letrero.querySelector<HTMLElement>('[data-nombre]')!;
  const dato = letrero.querySelector<HTMLElement>('[data-dato]')!;
  const piezas = [...pared.querySelectorAll<HTMLElement>('.pieza')];

  const escribir = (texto: string, abajo: string) => {
    if (letrero.dataset.on === texto) return;
    letrero.dataset.on = texto;
    const { clientWidth: w, clientHeight: h } = nombre.parentElement!;
    rotular(nombre, texto, { uno: (h / w) * 0.5, dos: (h / w) * 0.36 }, true);
    dato.textContent = abajo;
  };
  const callar = () => letrero.removeAttribute('data-on');

  pared.addEventListener('pointerover', (e) => {
    const p = (e.target as Element).closest<HTMLElement>('.pieza');
    clearTimeout(espera);
    if (p) escribir(p.dataset.name!, p.dataset.dato!);
    else callar();
  });
  pared.addEventListener('pointerleave', callar);

  const riel = document.querySelector<HTMLElement>('[data-riel]')!;
  let espera = 0;
  const voltear = (a: HTMLElement | null) => {
    if (a) pared.style.setProperty('--dorso', `var(--${a.dataset.color})`);
    for (const p of piezas) p.toggleAttribute('data-off', !!a && p.dataset.cat !== a.dataset.cat);
    if (a) escribir(a.textContent!, a.dataset.dato!);
    else callar();
  };
  const entra = (e: Event) => {
    const a = (e.target as Element).closest<HTMLElement>('[data-cat]');
    // solo mientras la pared está a la vista
    if (!a || pared.getBoundingClientRect().bottom < innerHeight * 0.55) return;
    clearTimeout(espera);
    voltear(a);
  };
  const sale = () => {
    clearTimeout(espera);
    espera = window.setTimeout(() => voltear(null), 140);
  };
  riel.addEventListener('pointerover', entra);
  riel.addEventListener('pointerout', sale);
  riel.addEventListener('focusin', (e) => {
    if ((e.target as Element).matches(':focus-visible')) entra(e);
  });
  riel.addEventListener('focusout', sale);
}
