const ENLACES = new Set(['a', 'al', 'de', 'del', 'en', 'la', 'las', 'lo', 'los', 'con', 'y', 'e']);

/** Parte un nombre en una o dos líneas parejas. Ninguna línea termina en «a la». */
export function partir(nombre: string): string[] {
  const p = nombre.split(' ');
  const cortes = p.length > 1 && nombre.length > 9 ? p.slice(1).map((_, i) => i + 1).filter((i) => !ENLACES.has(p[i - 1].toLowerCase())) : [];
  if (!cortes.length) return [nombre];
  const lineas = cortes.map((i) => [p.slice(0, i).join(' '), p.slice(i).join(' ')]);
  const largo = (l: string[]) => Math.max(...l.map((t) => t.length));
  return lineas.reduce((mejor, l) => (largo(l) < largo(mejor) ? l : mejor));
}

/**
 * Tamaño y ancho de letra para que una línea llene `ancho` sin pasar de `alto`.
 * `w` es lo que mide la línea por cada píxel de tamaño, al 50, 100 y 150 % de ancho de letra.
 */
export function encajar(w: [number, number, number], ancho: number, alto: number) {
  const size = Math.min(alto, ancho / w[0]);
  const meta = ancho / size;
  const [desde, i] = meta <= w[1] ? [50, 0] : [100, 1];
  return { size, stretch: Math.min(150, desde + (50 * (meta - w[i])) / (w[i + 1] - w[i])) };
}
