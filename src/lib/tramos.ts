/**
 * La pausa del visor: se queda en pantalla y cada tramo de scroll muestra una familia.
 * `y` son los píxeles bajados desde que el visor llenó la pantalla.
 */
export interface Tramo {
  /** Dónde empieza el tramo actual. */
  desde: number;
  /** Índice de la familia que se ve. */
  parada: number;
}

/**
 * El tramo que toca en `y`. Al pasar de la última familia sigue la primera.
 * En los bordes de la pausa no empieza uno al que le quede menos de la mitad: aparecería justo al irse.
 */
export function avanzar(t: Tramo, y: number, paso: number, total: number): Tramo {
  if (paso <= 0) return t;
  // el pequeño margen absorbe el redondeo de sumar y restar pasos con decimales
  const van = t.desde / paso;
  const saltos = Math.min(
    Math.floor(total - 0.5 - van + 1e-6),
    Math.max(Math.ceil(-0.5 - van - 1e-6), Math.floor(y / paso - van + 1e-6)),
  );
  if (!saltos) return t;
  return { desde: t.desde + saltos * paso, parada: (((t.parada + saltos) % total) + total) % total };
}

/** Lo que alguien elige se queda medio tramo hacia cada lado. */
export const fijar = (parada: number, y: number, paso: number): Tramo => ({ desde: Math.max(0, y - paso / 2), parada });

/** De 0 a 1, cuánto del tramo ya pasó. */
export const avance = (t: Tramo, y: number, paso: number) => (paso <= 0 ? 0 : Math.min(1, Math.max(0, (y - t.desde) / paso)));

/** El visor ocupa la pantalla. `aire` perdona unos píxeles antes y después. */
export const quieto = (y: number, espera: number, aire: number) => y >= -aire && y <= espera + aire;
