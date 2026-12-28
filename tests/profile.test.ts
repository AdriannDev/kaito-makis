import { describe, expect, it } from 'vitest';
import { Bend, LENGTH, MID, RICE, TOP } from '../src/stage/profile';

describe('Bend', () => {
  it('cierra el arco: los dos bordes de la hoja se encuentran en la base', () => {
    const b = new Bend(1);
    const end = b.x.length - 1;
    expect(Math.hypot(b.x[0] - b.x[end], b.y[0] - b.y[end])).toBeLessThan(0.02);
    expect(b.a[0]).toBeCloseTo(-2 * Math.PI, 3);
  });

  it('cerrado mide lo mismo que el corte real', () => {
    const b = new Bend(1);
    const top = Math.max(...b.y) + MID;
    const wide = (Math.max(...b.x) - Math.min(...b.x)) / 2 + MID;
    expect(top).toBeCloseTo(TOP, 1);
    expect(wide).toBeCloseTo(1, 1);
  });

  it('abierto es una hoja plana apoyada en el arroz', () => {
    const b = new Bend(0);
    expect(b.x[0]).toBeCloseTo(-LENGTH, 4);
    for (const y of b.y) expect(y).toBeCloseTo(RICE, 5);
  });

  it('nunca atraviesa la mesa mientras rueda', () => {
    const b = new Bend();
    const p = { x: 0, y: 0, c: 0, s: 0 };
    for (let c = 0; c <= 1; c += 0.05) {
      b.set(c);
      for (let s = 0; s <= LENGTH; s += 0.1) expect(b.at(s, RICE, p).y).toBeGreaterThan(-0.02);
    }
  });
});
