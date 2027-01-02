import { describe, expect, it } from 'vitest';
import { avanzar, avance, fijar, quieto, type Tramo } from '../src/lib/tramos';

const paso = 400;
const total = 5;
const inicio: Tramo = { desde: 0, parada: 0 };
const baja = (t: Tramo, ...ys: number[]) => ys.reduce((x, y) => avanzar(x, y, paso, total), t);

describe('tramos del visor', () => {
  it('reparte la pausa en partes iguales, una familia en cada una', () => {
    const vistas = [0, 399, 400, 799, 800, 1200, 1600, 1999].map((y) => baja(inicio, y).parada);
    expect(vistas).toEqual([0, 0, 1, 1, 2, 3, 4, 4]);
  });

  it('al subir muestra las mismas familias en el mismo sitio', () => {
    const fin = baja(inicio, 1999);
    expect([1600, 1599, 800, 399, 0].map((y) => baja(fin, y).parada)).toEqual([4, 3, 2, 0, 0]);
  });

  it('un salto largo llega al mismo punto que el scroll de a pocos', () => {
    const poco = baja(inicio, ...Array.from({ length: 180 }, (_, i) => i * 10));
    expect(baja(inicio, 1790)).toEqual(poco);
  });

  it('elegir un maki deja medio tramo libre hacia abajo y hacia arriba', () => {
    const t = fijar(3, 1000, paso);
    expect(baja(t, 1199).parada).toBe(3);
    expect(baja(t, 800).parada).toBe(3);
    expect(baja(t, 1200).parada).toBe(4);
    expect(baja(t, 799).parada).toBe(2);
  });

  it('elegir apenas llega el visor no adelanta el cambio', () => {
    const t = fijar(2, 50, paso);
    expect(baja(t, 0).parada).toBe(2);
    expect(baja(t, 399).parada).toBe(2);
    expect(baja(t, 400).parada).toBe(3);
  });

  it('después de la última familia sigue la primera, y al revés', () => {
    expect(baja(fijar(4, 300, paso), 500).parada).toBe(0);
    expect(baja(fijar(0, 900, paso), 600).parada).toBe(4);
  });

  it('no empieza otra familia si le queda menos de medio tramo antes de irse', () => {
    // desarmar el cuarto a los 1390 corre los tramos: el quinto termina a los 1990 de 2000
    const t = fijar(3, 1390, paso);
    expect(baja(t, 1590).parada).toBe(4);
    expect(baja(t, 1590, 1990).parada).toBe(4);
    expect(baja(t, 1999).parada).toBe(4);
    expect(baja(t, 1999, 1589).parada).toBe(3);
    // con medio tramo o más sí alcanza a verse
    expect(baja(fijar(3, 1200, paso), 1800).parada).toBe(0);
  });

  it('tampoco al volver arriba, justo antes de salir', () => {
    const t = fijar(1, 320, paso);
    expect(baja(t, 119).parada).toBe(1);
    expect(baja(t, 0).parada).toBe(1);
    expect(baja(fijar(1, 500, paso), 0).parada).toBe(0);
  });

  it('con medidas que no son enteras, volver arriba no se pasa de la primera', () => {
    for (const medida of [401.6, 429.0625, 318.9, 1 / 3 + 300]) {
      let t = inicio;
      for (let y = 0; y < medida * 5; y += 37) t = avanzar(t, y, medida, total);
      for (let y = medida * 5 - 1; y > 0; y -= 41) t = avanzar(t, y, medida, total);
      expect(avanzar(t, 0, medida, total).parada).toBe(0);
    }
  });

  it('dice cuánto falta para la siguiente', () => {
    expect(avance(inicio, 100, paso)).toBe(0.25);
    expect(avance(fijar(3, 1000, paso), 1000, paso)).toBe(0.5);
    expect(avance(inicio, -80, paso)).toBe(0);
    expect(avance(inicio, 900, paso)).toBe(1);
  });

  it('sin pausa, como cuando no hay JavaScript, no se mueve de sitio', () => {
    expect(avanzar(inicio, 300, 0, total)).toEqual(inicio);
    expect(avance(inicio, 300, 0)).toBe(0);
  });

  it('está quieto mientras ocupa la pantalla, con un poco de aire a cada lado', () => {
    expect([-101, -100, 0, 2000, 2100, 2101].map((y) => quieto(y, 2000, 100))).toEqual([false, true, true, true, true, false]);
  });
});
