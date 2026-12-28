import { ruta } from '../lib/ruta';
import { medir, rotular } from './letrero';

/** Los platos en grande, uno tras otro en una cinta. Se arma con lo que ya dice cada plato de la página. */
export function vitrina(pintar: () => void) {
  const caja = document.querySelector<HTMLDialogElement>('[data-vitrina]')!;
  const cinta = caja.querySelector<HTMLElement>('[data-cinta]')!;
  const actual = caja.querySelector<HTMLElement>('[data-actual]')!;
  const pasa = [...caja.querySelectorAll<HTMLButtonElement>('[data-pasa]')];
  const molde = document.querySelector<HTMLTemplateElement>('template[data-lamina]')!.content;
  const platos = [...document.querySelectorAll<HTMLElement>('[data-plato]')];
  const ids = platos.map((p) => p.id);
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  let laminas: HTMLElement[] = [];
  let en = 0;
  let origen: HTMLElement | null = null;
  let transicion: HTMLElement | undefined;
  // si se recargó con la vitrina abierta, esa entrada del historial ya es una página normal
  if (history.state?.vitrina) history.replaceState(null, '');

  const armar = () => {
    const nombres = platos.map((p) => (p.dataset.name ?? p.querySelector('h2, h3, h4')!.firstChild!.textContent!).trim());
    medir(nombres);
    laminas = platos.map((p, i) => {
      const l = (molde.cloneNode(true) as DocumentFragment).firstElementChild as HTMLElement;
      const di = (s: string, texto?: string | null) => (l.querySelector(s)!.textContent = texto?.trim() ?? '');
      const foto = p.querySelector('img')!.cloneNode() as HTMLImageElement;
      foto.sizes = '(max-width: 60rem) 100vw, 60vw';
      foto.loading = 'lazy';
      foto.style.objectPosition = '';
      l.style.setProperty('--w', p.dataset.w!);
      l.querySelector('.marco')!.append(foto);
      rotular(l.querySelector('h2')!, nombres[i], { uno: 0.27, dos: 0.23 });
      di('.nota', p.dataset.nota);
      di('.texto', p.dataset.texto ?? p.querySelector('.texto')?.textContent);
      di('.donde', p.dataset.donde ?? p.querySelector('.donde')?.textContent);
      const precios = [...p.querySelectorAll<HTMLElement>('.mas')];
      l.querySelector('.precios')!.append(
        ...precios.map((m) => {
          const fila = document.createElement('div');
          if (precios.length > 1) fila.append(`${m.closest<HTMLElement>('[data-n]')!.dataset.n} alitas`);
          else if (p.dataset.cat === 'makis') fila.append('12 cortes');
          fila.append(m.cloneNode(true));
          return fila;
        }),
      );
      if (p.dataset['3d'] !== undefined) {
        const a = l.querySelector<HTMLAnchorElement>('.en3d')!;
        a.href = ruta(`#maki-${p.id}`);
        a.hidden = false;
      }
      return l;
    });
    cinta.append(...laminas);
    pintar();

    const vista = new IntersectionObserver(
      (all) => {
        const visto = all.find((e) => e.isIntersecting);
        if (!visto) return;
        en = laminas.indexOf(visto.target as HTMLElement);
        actual.textContent = visto.target.querySelector('h2')!.textContent;
        laminas.forEach((l, i) => (l.inert = i !== en));
        pasa[0].disabled = en === 0;
        pasa[1].disabled = en === laminas.length - 1;
      },
      { root: cinta, threshold: 0.6 },
    );
    for (const l of laminas) vista.observe(l);
  };

  const ir = (i: number, suave = true) => {
    const l = laminas[Math.max(0, Math.min(laminas.length - 1, i))];
    cinta.scrollTo({ left: l.offsetLeft, behavior: suave && !calma.matches ? 'smooth' : 'instant' });
  };

  /** La foto tocada crece hasta la vitrina, donde el navegador lo permite. */
  const crecer = (desde: HTMLImageElement, cambio: () => HTMLImageElement) => {
    if (!document.startViewTransition || calma.matches) return void cambio();
    const nombre = 'view-transition-name';
    desde.style.setProperty(nombre, 'plato');
    document.startViewTransition(async () => {
      desde.style.removeProperty(nombre);
      const hasta = cambio();
      hasta.style.setProperty(nombre, 'plato');
      transicion = hasta;
      // no espera más de lo que tarda en notarse
      await Promise.race([hasta.decode().catch(() => {}), new Promise((listo) => setTimeout(listo, 350))]);
    }).finished.finally(() => transicion?.style.removeProperty(nombre));
  };

  const abrir = (id: string, toque: HTMLElement) => {
    const i = ids.indexOf(id);
    if (i < 0) return false;
    if (!laminas.length) armar();
    origen = toque;
    crecer(toque.querySelector('img')!, () => {
      caja.showModal();
      ir(i, false);
      history.pushState({ vitrina: true }, '');
      const foto = laminas[i].querySelector('img')!;
      foto.loading = 'eager';
      return foto;
    });
    return true;
  };

  const cerrar = () => {
    const plato = platos[en];
    crecer(laminas[en].querySelector('img')!, () => {
      caja.close();
      // vuelve al plato que se estaba mirando, no al que se tocó primero
      const vuelta = ids[en] === origen?.dataset.ver ? origen : plato.querySelector<HTMLElement>('[data-ver]')!;
      vuelta.focus({ preventScroll: true });
      const r = vuelta.getBoundingClientRect();
      if (r.bottom < 80 || r.top > innerHeight - 80) vuelta.scrollIntoView({ block: 'center', behavior: 'instant' });
      return vuelta.querySelector('img')!;
    });
  };

  document.addEventListener('click', (e) => {
    const t = (e.target as Element).closest<HTMLElement>('[data-ver]');
    if (!t || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (abrir(t.dataset.ver!, t)) e.preventDefault();
  });
  caja.addEventListener('click', (e) => {
    const t = e.target as Element;
    if (t.closest('[data-cierra]')) history.back();
    const b = t.closest<HTMLElement>('[data-pasa]');
    if (b) ir(en + Number(b.dataset.pasa));
  });
  caja.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      ir(en + (e.key === 'ArrowRight' ? 1 : -1));
    }
  });
  // Escape y el botón atrás del celular cierran igual
  caja.addEventListener('cancel', (e) => {
    e.preventDefault();
    history.back();
  });
  // si el navegador la cierra por su cuenta, el historial se pone al día
  caja.addEventListener('close', () => {
    if (history.state?.vitrina) history.back();
  });
  // «Escribir sin elegir», con el pedido abierto encima de un plato: los botones están en la página
  document.addEventListener('click', (e) => {
    if (!caja.open || !(e.target as Element).closest('[data-directo]')) return;
    history.replaceState(null, '');
    caja.close();
  });
  addEventListener('popstate', () => {
    if (caja.open) cerrar();
  });
}
