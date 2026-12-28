import { describe, expect, it } from 'vitest';
import { Pace } from '../src/stage/pace';

/** Simula cuadros; `ms(escala)` es lo que tarda cada uno a esa escala. */
const run = (pace: Pace, frames: number, ms: (scale: number) => number) => {
  for (let i = 0; i < frames; i++) pace.tick(ms(pace.scale));
  return pace.scale;
};

describe('resolución según el equipo', () => {
  it('no toca nada si va fluido', () => {
    expect(run(new Pace(), 400, () => 16.7)).toBe(1);
  });
  it('baja por pasos hasta que alcanza, y ahí se queda', () => {
    const pace = new Pace();
    const s = run(pace, 400, (k) => 42 * k * k);
    expect(s).toBeLessThan(1);
    expect(42 * s * s).toBeLessThanOrEqual(24);
    expect(run(pace, 400, (k) => 42 * k * k)).toBe(s);
  });
  it('tiene un piso', () => {
    expect(run(new Pace(), 2000, (k) => 400 * k * k * 0.5)).toBeGreaterThanOrEqual(0.6);
  });
  it('si bajar no ayuda, recupera la nitidez y no insiste', () => {
    // pantalla limitada a 30 cuadros por ahorro de batería
    const pace = new Pace();
    run(pace, 60, () => 33.3);
    expect(run(pace, 600, () => 33.3)).toBe(1);
  });
  it('ignora pausas y tirones sueltos', () => {
    const pace = new Pace();
    let i = 0;
    expect(run(pace, 600, () => (++i % 9 === 0 ? 180 : i % 50 === 0 ? 4000 : 16.7))).toBe(1);
  });
  it('avisa solo cuando cambia', () => {
    const pace = new Pace();
    const turns = Array.from({ length: 31 }, () => pace.tick(40));
    expect(turns.filter(Boolean)).toHaveLength(1);
  });
});
