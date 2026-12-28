import { soles } from '../lib/barra';
import { locales } from '../lib/hours';
import { cambiar, guardar, leer, MAX, pedidoMessage, piezas, total, type Item, type Linea, type Pedido } from '../lib/pedido';
import { waLink } from '../lib/whatsapp';

const CLAVE = 'kaito-pedido';

/** Cada precio de la carta suma al pedido, el panel lo junta y WhatsApp lo envía. */
export function pedido() {
  const panel = document.querySelector<HTMLDialogElement>('[data-pedido]')!;
  const form = panel.querySelector('form')!;
  const el = <T extends HTMLElement>(s: string) => panel.querySelector<T>(s)!;
  const molde = (s: string) => document.querySelector<HTMLTemplateElement>(`template[${s}]`)!.content;
  const aviso = document.querySelector<HTMLElement>('[data-aviso]')!;
  const lista = el('[data-lineas]');
  const error = el('[data-error]');

  const carta = new Map<string, { name: string; price: number }>();
  for (const { dataset: d } of document.querySelectorAll<HTMLElement>('.mas[data-item]')) carta.set(d.item!, { name: d.name!, price: Number(d.price) });

  let lineas: Linea[] = [];
  try {
    lineas = leer(localStorage.getItem(CLAVE), carta);
  } catch {
    // sin almacenamiento (navegación privada estricta) el pedido dura lo que dura la página
  }

  /** Pone el botón de precio en modo contador, o lo regresa a precio. */
  const pintarMas = (m: HTMLElement) => {
    const n = lineas.find((l) => l.id === m.dataset.item)?.n;
    if (!n) return m.removeAttribute('data-n');
    if (!m.querySelector('.n')) {
      m.append(molde('data-contador').cloneNode(true));
      const [menos, mas] = m.querySelectorAll('.otro');
      menos.setAttribute('aria-label', `Quitar uno: ${m.dataset.name}`);
      mas.setAttribute('aria-label', `Agregar otro: ${m.dataset.name}`);
    }
    m.dataset.n = String(n);
    m.querySelector('.n')!.textContent = String(n);
    m.querySelector<HTMLButtonElement>('[data-suma="1"].otro')!.disabled = n >= MAX;
  };

  const linea = (l: Linea) => {
    const li = molde('data-linea').cloneNode(true) as DocumentFragment;
    li.querySelector('strong')!.textContent = l.name;
    const m = li.querySelector<HTMLElement>('.mas')!;
    Object.assign(m.dataset, { item: l.id, name: l.name, price: l.price });
    li.querySelector('.num:last-child')!.textContent = soles(total([l]));
    pintarMas(m);
    return li;
  };

  const pintar = () => {
    const n = piezas(lineas);
    lista.replaceChildren(...lineas.map(linea));
    for (const m of document.querySelectorAll<HTMLElement>('.mas[data-item]')) if (!lista.contains(m)) pintarMas(m);
    el('[data-total]').textContent = soles(total(lineas));
    el('[data-vacio]').hidden = n > 0;
    el('[data-lleno]').hidden = !n;
    for (const c of document.querySelectorAll('[data-cuenta]')) c.textContent = n ? `Tu pedido, ${soles(total(lineas))}` : 'Pedir';
  };

  const poner = (nuevas: Linea[]) => {
    lineas = nuevas;
    try {
      localStorage.setItem(CLAVE, guardar(lineas));
    } catch {
      // ver arriba
    }
    pintar();
  };

  const abrir = () => {
    error.hidden = true;
    if (!panel.open) panel.showModal();
  };

  document.addEventListener('click', (e) => {
    const t = e.target as Element;
    const boton = t.closest<HTMLElement>('[data-suma]');
    if (boton) {
      const m = boton.closest<HTMLElement>('.mas')!;
      const item: Item = { id: m.dataset.item!, name: m.dataset.name!, price: Number(m.dataset.price) };
      const delta = Number(boton.dataset.suma);
      const enPanel = lista.contains(m);
      poner(cambiar(lineas, item, delta));
      const quedan = lineas.find((l) => l.id === item.id)?.n ?? 0;
      aviso.textContent = `${item.name}: ${quedan || 'ninguno'} en tu pedido. Total ${soles(total(lineas))}.`;
      // el botón tocado pudo desaparecer: el foco pasa al que quedó en su lugar
      const vivo = enPanel ? lista.querySelector<HTMLElement>(`[data-item="${item.id}"]`) : m;
      const busca = (s: string) => vivo?.querySelector<HTMLElement>(s);
      const foco = (quedan ? (busca(`.otro[data-suma="${delta}"]:enabled`) ?? busca('.otro')) : busca('.uno')) ?? el('[data-cierra]');
      if (!foco.contains(document.activeElement)) foco.focus({ preventScroll: true });
      return;
    }
    if (t.closest('[data-abre]')) {
      e.preventDefault();
      abrir();
    }
  });

  panel.addEventListener('click', (e) => {
    const t = e.target as Element;
    // el fondo oscuro es el propio <dialog>: tocarlo fuera del formulario cierra
    if (t === panel || t.closest('[data-cierra], [data-directo]')) panel.close();
    if (t.closest('[data-vaciar]')) {
      poner([]);
      aviso.textContent = 'Vaciaste tu pedido.';
      el('[data-cierra]').focus();
    }
  });

  form.addEventListener('change', () => (error.hidden = true));
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const datos = new FormData(form);
    const local = locales.find((l) => l.id === datos.get('local'));
    if (!lineas.length) return;
    error.hidden = !!local;
    if (!local) return form.querySelector<HTMLInputElement>('[name=local]')!.focus();
    const texto = pedidoMessage({ local, lineas, modo: datos.get('modo') as Pedido['modo'], nota: String(datos.get('nota')) });
    // en el celular la misma pestaña abre la app; una nueva quedaría en blanco
    const target = matchMedia('(hover: hover)').matches ? '_blank' : '_self';
    Object.assign(document.createElement('a'), { href: waLink(local.phone, texto), target, rel: 'noopener' }).click();
  });

  pintar();
  return { pintar };
}
