import { expect, test } from 'vitest';
import { locales } from '../src/lib/hours';
import { cambiar, leer, MAX, pedidoMessage, piezas, total, type Linea } from '../src/lib/pedido';

const acevichado = { id: 'acevichado', name: 'Acevichado, 12 cortes', price: 28 };
const alitas = { id: 'alitas-12-bbq', name: '12 alitas BBQ', price: 30.9 };

test('agregar dos veces lo mismo suma, no repite la línea', () => {
  let p: Linea[] = [];
  p = cambiar(p, acevichado, 1);
  p = cambiar(p, alitas, 1);
  p = cambiar(p, acevichado, 1);
  expect(p.map((l) => [l.id, l.n])).toEqual([['acevichado', 2], ['alitas-12-bbq', 1]]);
  expect(piezas(p)).toBe(3);
  expect(total(p)).toBe(86.9);
});

test('al llegar a cero la línea desaparece, y nunca pasa del máximo', () => {
  expect(cambiar(cambiar([], acevichado, 1), acevichado, -1)).toEqual([]);
  expect(cambiar([], acevichado, -1)).toEqual([]);
  expect(cambiar([], acevichado, MAX + 5)[0].n).toBe(MAX);
});

test('el total no arrastra decimales', () => {
  let p: Linea[] = [];
  for (let i = 0; i < 3; i++) p = cambiar(p, { id: `x${i}`, name: 'x', price: 20.9 }, 1);
  expect(total(p)).toBe(62.7);
});

test('lo guardado vuelve con el precio de hoy, y lo que ya no está en la carta se va', () => {
  const carta = new Map([['acevichado', { name: 'Acevichado, 12 cortes', price: 30 }]]);
  expect(leer(JSON.stringify([['acevichado', 2], ['retirado', 1]]), carta)).toEqual([{ id: 'acevichado', name: 'Acevichado, 12 cortes', price: 30, n: 2 }]);
});

test('un pedido guardado roto no rompe la página', () => {
  const carta = new Map([['acevichado', { name: 'Acevichado', price: 28 }]]);
  for (const malo of [null, '', '{', '{"a":1}', '[1,null,["acevichado"],["acevichado","2"],["acevichado",-1],["acevichado",1.5]]']) expect(leer(malo, carta)).toEqual([]);
  expect(leer(JSON.stringify([['acevichado', 999]]), carta)[0].n).toBe(MAX);
});

test('el mensaje de WhatsApp dice qué, cuánto y dónde', () => {
  const lineas = [{ ...acevichado, n: 2 }, { ...alitas, n: 1 }];
  expect(pedidoMessage({ local: locales[0], modo: 'delivery', lineas, nota: ' Sin cebolla china ' })).toBe(
    ['Hola, Kaito Miraflores. Quiero pedir para delivery:', '- 2 × Acevichado, 12 cortes: S/ 56', '- 1 × 12 alitas BBQ: S/ 30.90', 'Total según la web: S/ 86.90', 'Nota: Sin cebolla china', '¿Me confirman el total y en cuánto llega, por favor?'].join('\n'),
  );
  expect(pedidoMessage({ local: locales[1], modo: 'recojo', lineas: [{ ...acevichado, n: 1 }], nota: '' })).toBe(
    ['Hola, Kaito Surco. Quiero pedir para recoger:', '- 1 × Acevichado, 12 cortes: S/ 28', 'Total según la web: S/ 28', '¿Me confirman el total y desde qué hora paso, por favor?'].join('\n'),
  );
});
