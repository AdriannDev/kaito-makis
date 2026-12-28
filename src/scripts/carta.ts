import { cabecera } from './cabecera';
import { horario } from './horario';
import { muro } from './muro';
import { pedido } from './pedido';
import { centrar, seguirFoco } from './tira';
import { vitrina } from './vitrina';

cabecera();
horario();
muro();
vitrina(pedido().pintar);

/** El riel marca la sección que tienes delante y la lleva al centro. */
const tira = document.querySelector<HTMLElement>('[data-riel] nav')!;
const enlaces = new Map([...tira.querySelectorAll<HTMLAnchorElement>('a')].map((a) => [a.hash.slice(1), a]));
const linea = new IntersectionObserver(
  (all) => {
    for (const { target, isIntersecting } of all) {
      const a = enlaces.get(target.id);
      if (!isIntersecting) a?.removeAttribute('aria-current');
      else if (a) {
        a.setAttribute('aria-current', 'true');
        centrar(tira, a);
      }
    }
  },
  { rootMargin: '-40% 0px -59% 0px' },
);
for (const s of document.querySelectorAll('main > section')) linea.observe(s);
// al desenrollarse, el nombre crece: se vuelve a centrar cuando termina
tira.addEventListener('transitionend', (e) => {
  if ((e.target as Element).hasAttribute('aria-current')) centrar(tira, e.target as Element);
});
seguirFoco(tira);

/** La barra del celular se guarda mientras la pared o los botones de pedir ya están a la vista. */
const barra = document.querySelector<HTMLElement>('[data-barra]')!;
const encima = new Set<Element>();
const tapa = new IntersectionObserver((all) => {
  for (const e of all) encima[e.isIntersecting ? 'add' : 'delete'](e.target);
  barra.toggleAttribute('data-hide', encima.size > 0);
}, { rootMargin: '-20% 0px -20% 0px' });
for (const id of ['inicio', 'pedir']) tapa.observe(document.getElementById(id)!);
