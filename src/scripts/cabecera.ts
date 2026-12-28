/** Marca la sección actual, cierra el menú al elegir y esconde la barra móvil donde estorba. */
export function cabecera() {
  // solo los enlaces a secciones de esta misma página
  const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-top] nav a')].filter((a) => a.hash && a.pathname === location.pathname);
  const menu = document.querySelector<HTMLDetailsElement>('[data-menu]')!;
  const dock = document.querySelector<HTMLElement>('[data-dock]')!;

  const line = new IntersectionObserver(
    (all) => {
      const now = all.find((e) => e.isIntersecting)?.target.id;
      if (!now) return;
      for (const a of links) {
        const on = a.hash === `#${now}` || (now === 'carta' && a.hash === '#makis');
        if (on) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      }
    },
    { rootMargin: '-40% 0px -59% 0px' },
  );
  for (const s of document.querySelectorAll('main > section')) line.observe(s);

  const portada = document.getElementById('inicio');
  if (portada) {
    const cinta = document.querySelector('[data-top]')!;
    new IntersectionObserver(([e]) => cinta.toggleAttribute('data-suelta', e.isIntersecting), { rootMargin: '-9% 0px -90% 0px' }).observe(portada);
  }

  menu.addEventListener('click', (e) => {
    if ((e.target as Element).closest('a')) menu.open = false;
  });
  document.addEventListener('click', (e) => {
    if (menu.open && !menu.contains(e.target as Node)) menu.open = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')!.focus();
    }
  });

  const over = new Set<Element>();
  const cover = new IntersectionObserver(
    (all) => {
      for (const e of all) over[e.isIntersecting ? 'add' : 'delete'](e.target);
      dock.toggleAttribute('data-hide', over.size > 0);
    },
    { rootMargin: '-35% 0px -25% 0px' },
  );
  for (const id of ['inicio', 'rollo', 'reserva']) {
    const s = document.getElementById(id);
    if (s) cover.observe(s);
  }
}
