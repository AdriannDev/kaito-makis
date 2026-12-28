const FRAMES = 31;
/** Un cuadro más lento que esto se nota (unos 42 por segundo). */
const SLOW = 24;
/** Más que esto es una pausa, no un cuadro lento. */
const PAUSE = 250;
const FLOOR = 0.6;

/** Baja la resolución del lienzo cuando el equipo no alcanza, antes que la fluidez. */
export class Pace {
  scale = 1;
  private seen: number[] = [];
  private before = 0;
  private settled = false;

  /** Recibe los ms desde el cuadro anterior; devuelve true si cambió la escala. */
  tick(ms: number) {
    if (this.settled || ms > PAUSE) return false;
    this.seen.push(ms);
    if (this.seen.length < FRAMES) return false;
    // la mediana no se asusta con tirones sueltos
    const mid = this.seen.sort((a, b) => a - b)[FRAMES >> 1];
    this.seen = [];
    if (mid <= SLOW) return false;
    if (this.before && mid > this.before * 0.93) {
      // el freno es otro (batería, procesador): mejor nítido
      this.settled = true;
      this.scale = 1;
      return true;
    }
    this.before = mid;
    if (this.scale === FLOOR) {
      this.settled = true;
      return false;
    }
    this.scale = Math.max(FLOOR, this.scale * 0.82);
    return true;
  }
}
