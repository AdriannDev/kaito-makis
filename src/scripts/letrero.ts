import { encajar, partir } from '../lib/letrero';

/** Ancho de un renglón por cada píxel de letra, al 50, 100 y 150 %. Se mide una vez por texto. */
const medidas = new Map<string, [number, number, number]>();
function medir(texto: string) {
  let m = medidas.get(texto);
  if (!m) {
    const vara = document.createElement('span');
    vara.className = 'wide';
    vara.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;font-size:100px';
    vara.textContent = texto;
    document.body.append(vara);
    m = [50, 100, 150].map((w) => {
      vara.style.fontStretch = `${w}%`;
      return vara.getBoundingClientRect().width / 100;
    }) as [number, number, number];
    vara.remove();
    medidas.set(texto, m);
  }
  return m;
}

/**
 * Escribe un nombre en uno o dos renglones que llenan el ancho: la letra se enrolla o se desenrolla hasta calzar.
 * `alto` es el tope de cada renglón, en partes del ancho. El tamaño queda en cqi y sigue al contenedor.
 */
export function rotular(caja: HTMLElement, nombre: string, alto: { uno: number; dos: number }, anima = false) {
  const lineas = partir(nombre);
  const renglones = lineas.map((texto, i) => {
    const r = document.createElement('span');
    r.textContent = i < lineas.length - 1 ? `${texto} ` : texto;
    const { size, stretch } = encajar(medir(texto), 100, 100 * (lineas.length > 1 ? alto.dos : alto.uno));
    r.style.fontSize = `${size.toFixed(2)}cqi`;
    r.style.fontStretch = anima ? '50%' : `${stretch.toFixed(1)}%`;
    return { r, stretch };
  });
  caja.replaceChildren(...renglones.map(({ r }) => r));
  if (!anima) return;
  // sale enrollado y se desenrolla hasta llenar el renglón
  caja.getBoundingClientRect();
  for (const { r, stretch } of renglones) r.style.fontStretch = `${stretch.toFixed(1)}%`;
}
