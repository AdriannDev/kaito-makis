import { expect, test } from 'vitest';
import { encajar, partir } from '../src/lib/letrero';

test('un nombre corto va en una línea y uno largo se parte sin dejar «a la» colgando', () => {
  expect(partir('Kani')).toEqual(['Kani']);
  expect(partir('Acevichado')).toEqual(['Acevichado']);
  expect(partir('Tartar fry')).toEqual(['Tartar', 'fry']);
  expect(partir('Pulpo al olivo')).toEqual(['Pulpo', 'al olivo']);
  expect(partir('A lo pobre')).toEqual(['A lo pobre']);
  expect(partir('Conchita a la parmesana')).toEqual(['Conchita', 'a la parmesana']);
  expect(partir('Crispy onions roll')).toEqual(['Crispy', 'onions roll']);
  expect(partir('Alitas acevichadas')).toEqual(['Alitas', 'acevichadas']);
});

// Ancho de la línea por cada píxel de alto de letra, medido al 50, 100 y 150 %
const kani: [number, number, number] = [1.8, 2.8, 3.8];
const largo: [number, number, number] = [6, 10, 14];

test('una línea larga se achica y se queda angosta', () => {
  expect(encajar(largo, 600, 200)).toEqual({ size: 100, stretch: 50 });
});

test('una línea corta llega al alto máximo y se estira hasta llenar el ancho', () => {
  const { size, stretch } = encajar(kani, 660, 200);
  expect(size).toBe(200);
  expect(stretch).toBeCloseTo(125, 5);
});

test('entre 50 y 100 % también llena', () => {
  expect(encajar(kani, 460, 200)).toEqual({ size: 200, stretch: 75 });
});

test('nunca pasa del 150 %, aunque sobre sitio', () => {
  expect(encajar(kani, 5000, 200)).toEqual({ size: 200, stretch: 150 });
});
