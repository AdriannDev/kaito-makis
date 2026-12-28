import { encajar, partir } from '../lib/letrero';

const ANCHOS = [50, 100, 150];
/** Lo que mide cada renglón por píxel de letra, al 50, 100 y 150 %. */
const medidas = new Map<string, [number, number, number]>();

/** Mide de una sola vez los renglones que falten. De a uno, un celular lento se detiene más de un segundo al abrir la vitrina. */
export function medir(nombres: string[]) {
  const faltan = [...new Set(nombres.flatMap(partir))].filter((texto) => !medidas.has(texto));
  if (!faltan.length) return;
  const mesa = document.createElement('div');
  mesa.style.cssText = 'position:absolute;visibility:hidden;font-size:100px';
  for (const texto of faltan) {
    for (const w of ANCHOS) {
      const vara = document.createElement('span');
      vara.className = 'wide';
      vara.style.cssText = `position:absolute;white-space:nowrap;font-stretch:${w}%`;
      vara.textContent = texto;
      mesa.append(vara);
    }
  }
  document.body.append(mesa);
  const w = Array.from(mesa.children, (vara) => vara.getBoundingClientRect().width / 100);
  mesa.remove();
  faltan.forEach((texto, i) => medidas.set(texto, [w[i * 3], w[i * 3 + 1], w[i * 3 + 2]]));
}

/**
 * Escribe un nombre en uno o dos renglones que llenan el ancho: la letra se enrolla o se desenrolla hasta calzar.
 * `alto` es el tope de cada renglón, en partes del ancho. El tamaño queda en cqi y sigue al contenedor.
 */
export function rotular(caja: HTMLElement, nombre: string, alto: { uno: number; dos: number }, anima = false) {
  medir([nombre]);
  const lineas = partir(nombre);
  const renglones = lineas.map((texto, i) => {
    const r = document.createElement('span');
    // la misma clase con la que se midió: el espacio entre letras depende del tamaño de cada renglón
    r.className = 'wide';
    r.textContent = i < lineas.length - 1 ? `${texto} ` : texto;
    const { size, stretch } = encajar(medidas.get(texto)!, 100, 100 * (lineas.length > 1 ? alto.dos : alto.uno));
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
