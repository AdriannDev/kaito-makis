/**
 * El corte de Kaito: un arco alto de base plana.
 * Es la envolvente de tres círculos, igual que en tools/kitchen/sculpt.py.
 * Medio ancho = 1, base en y = 0, el eje del rollo es Z.
 */
export const T = 0.98;
export const XB = 0.5;
export const YB = 0.5;
export const RB = 0.5;
export const YT = 1.84;
export const RT = 0.8;
export const TOP = YT + RT;
export const RICE = 0.25;
export const NORI = 0.028;
/** Línea central del alga, referencia de todo el enrollado. */
export const MID = RICE + NORI / 2;

const D = Math.hypot(XB, YT - YB);
export const PHI = Math.atan2(YB - YT, XB) + Math.acos((RT - RB) / D);
const SIDE = Math.sqrt(D * D - (RT - RB) ** 2);

/** Tramos del contorno desde el centro de la base, en sentido antihorario: [largo, giro]. */
function spans(inset: number): [number, number][] {
  const corner = PHI + Math.PI / 2;
  const top = Math.PI - 2 * PHI;
  return [
    [XB, 0],
    [(RB - inset) * corner, corner],
    [SIDE, 0],
    [(RT - inset) * top, top],
    [SIDE, 0],
    [(RB - inset) * corner, corner],
    [XB, 0],
  ];
}

export const LENGTH = spans(MID).reduce((n, [l]) => n + l, 0);

const N = 384;
const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

/**
 * Hoja que se enrolla. `s` recorre la hoja (0..LENGTH), `h` se aleja del alga:
 * positivo hacia afuera (arroz), negativo hacia el relleno.
 */
export class Bend {
  readonly x = new Float32Array(N + 1);
  readonly y = new Float32Array(N + 1);
  readonly a = new Float32Array(N + 1);
  /** Giro y posición del cuerpo que rueda, para llevar el relleno con él. */
  roll = 0;
  bodyX = 0;
  bodyY = 0;
  private readonly arch = new Float32Array(N + 1);

  constructor(curl = 1) {
    // curvatura del arco, integrada por celda para no perder giro en los empalmes
    const ds = LENGTH / N;
    let at = 0;
    for (const [len, turn] of spans(MID)) {
      if (turn) {
        const k = turn / len;
        for (let i = 0; i < N; i++) {
          const over = Math.min(at + len, (i + 1) * ds) - Math.max(at, i * ds);
          if (over > 0) this.arch[i] += (k * over) / ds;
        }
      }
      at += len;
    }
    this.set(curl);
  }

  /** 0 = hoja plana, 1 = arco cerrado. El rollo rueda redondo y se prensa al final. */
  set(curl: number) {
    const { x, y, a, arch } = this;
    const ds = LENGTH / N;
    const press = smooth(0.8, 1, curl);
    const round = (2 * Math.PI) / LENGTH;
    const soft = 0.9 * (1 - press) + 0.001;
    const front = Math.min(1, curl / 0.86) * (LENGTH + soft);
    x[N] = 0;
    y[N] = 0;
    a[N] = 0;
    for (let i = N - 1; i >= 0; i--) {
      const s = (i + 0.5) * ds;
      const w = smooth(0, 1, (front - s) / soft);
      const k = (round + (arch[i] - round) * press) * w;
      const mid = a[i + 1] - (k * ds) / 2;
      a[i] = a[i + 1] - k * ds;
      x[i] = x[i + 1] - Math.cos(mid) * ds;
      y[i] = y[i + 1] - Math.sin(mid) * ds;
    }
    // La hoja nunca atraviesa la mesa: se apoya en su punto más bajo.
    let low = Infinity;
    for (let i = 0; i <= N; i++) low = Math.min(low, y[i] - Math.cos(a[i]) * RICE);
    const lift = -low;
    for (let i = 0; i <= N; i++) y[i] += lift;

    // Cuerpo: el centro de la parte enrollada
    this.roll = a[0] + 2 * Math.PI;
    const inner = 1.18 - RICE;
    this.bodyX = x[0] - Math.sin(a[0]) * inner;
    this.bodyY = y[0] + Math.cos(a[0]) * inner;
    return this;
  }

  /** Escribe en `out` la posición y el ángulo del marco en (s, h). */
  at(s: number, h: number, out: { x: number; y: number; c: number; s: number }) {
    const f = Math.min(N - 1e-4, Math.max(0, (s / LENGTH) * N));
    const i = f | 0;
    const t = f - i;
    const ang = this.a[i] + (this.a[i + 1] - this.a[i]) * t;
    const c = Math.cos(ang);
    const n = Math.sin(ang);
    out.c = c;
    out.s = n;
    out.x = this.x[i] + (this.x[i + 1] - this.x[i]) * t + n * h;
    out.y = this.y[i] + (this.y[i + 1] - this.y[i]) * t - c * h;
    return out;
  }
}

/** Punto del lomo a `t` de arco desde arriba (positivo a la derecha), con normal hacia afuera. */
export function lomo(t: number, off = 0): { x: number; y: number; nx: number; ny: number } {
  const side = t < 0 ? -1 : 1;
  const a = Math.abs(t);
  const l1 = RT * (Math.PI / 2 - PHI);
  let x: number, y: number, nx: number, ny: number;
  if (a <= l1) {
    const p = Math.PI / 2 - a / RT;
    nx = Math.cos(p);
    ny = Math.sin(p);
    x = RT * nx;
    y = YT + RT * ny;
  } else {
    nx = Math.cos(PHI);
    ny = Math.sin(PHI);
    const u = Math.min(a - l1, SIDE);
    x = RT * nx + ny * u;
    y = YT + RT * ny - nx * u;
  }
  return { x: side * (x + nx * off), y: y + ny * off, nx: side * nx, ny };
}
