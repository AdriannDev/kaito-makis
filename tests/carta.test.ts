import { expect, test } from 'vitest';
import alitas from '../src/data/alitas.json';
import combos from '../src/data/combos.json';
import fotos from '../src/data/carta-fotos.json';
import platos from '../src/data/platos.json';
import { carta, conSalsa, frase, lista, mayuscula, mesa, pocos, precioMaki } from '../src/lib/carta';
import { soles } from '../src/lib/barra';
import { makis } from '../src/lib/makis';

const archivos = Object.keys(import.meta.glob('../src/assets/carta/*.webp')).map((f) => f.split('/').pop()!.replace('.webp', ''));

test('una lista se lee como se habla', () => {
  expect(lista(['Palta'])).toBe('palta');
  expect(lista(['Queso crema', 'Palta'])).toBe('queso crema y palta');
  expect(lista(['Carne', 'Mayo de culantro', 'Hilos de camote'])).toBe('carne, mayo de culantro e hilos de camote');
  expect(lista(['Limón', 'Hielo'])).toBe('limón y hielo');
});

test('los ingredientes de un maki caben en una frase', () => {
  expect(frase({ inside: ['Langostino empanizado', 'Palta'], outside: ['Pesca del día', 'Togarashi'] })).toBe(
    'Langostino empanizado y palta. Encima, pesca del día y togarashi.',
  );
});

test('las cantidades chicas se escriben con letra', () => {
  expect([1, 3, 9, 12].map(pocos)).toEqual(['una', 'tres', 'nueve', 'doce']);
  expect(pocos(13)).toBe('13');
});

test('una frase empieza con mayúscula, tildes incluidas', () => {
  expect(mayuscula('tres horas')).toBe('Tres horas');
  expect(mayuscula('ñoquis')).toBe('Ñoquis');
});

test('cada combo dice cuántos sabores entran y cuánto se ahorra', () => {
  expect(mesa.map((c) => [c.cortes, c.sabores, c.ahorro])).toEqual([
    [24, 'dos sabores', 0], [36, 'tres sabores', 0], [48, 'cuatro sabores', 2.1], [72, 'seis sabores', 33.1],
  ]);
});

test('las alitas se nombran con su salsa', () => {
  expect(['Acevichadas', 'BBQ', 'Honey mustard', 'Salsa de piña'].map(conSalsa)).toEqual([
    'alitas acevichadas', 'alitas BBQ', 'alitas honey mustard', 'alitas en salsa de piña',
  ]);
});

test('todos los makis y platos de la carta tienen nombre propio', () => {
  const ids = [
    ...makis.map((m) => m.id), ...carta.barraLibre.map((m) => m.id), ...carta.piqueos.map((p) => p.id),
    ...carta.tazones.map((p) => p.id), ...carta.extras.map((p) => p.id), ...carta.postres.map((p) => p.id), carta.kids.id,
  ];
  expect(new Set(ids).size).toBe(ids.length);
});

test('los 22 makis, los piqueos, los tazones y el menú kids tienen foto', () => {
  const sin = [...makis, ...carta.piqueos, ...carta.tazones, carta.kids].filter((p) => !archivos.includes(p.id));
  expect(sin.map((p) => p.id)).toEqual([]);
  for (const c of combos.slice(1)) expect(archivos).toContain(`combo-${c.cortes}`);
});

test('cada foto está descrita y no sobra ninguna descripción', () => {
  expect(Object.keys(fotos).sort()).toEqual([...archivos].sort());
  for (const [id, f] of Object.entries(fotos)) expect(f.alt.length, id).toBeGreaterThan(20);
});

test('la carta impresa cierra: 21 makis de la carta y 9 propios suman los 30 sabores de la barra libre', () => {
  expect(carta.barraLibre).toHaveLength(9);
  expect(makis.filter((m) => !m.isNew).length + carta.barraLibre.length).toBe(30);
  expect(carta.alitas.salsas).toHaveLength(9);
});

// Los mismos precios aparecen en la página principal: si uno cambia, el otro también
test('los precios coinciden con los de la página principal', () => {
  const texto = (id: string) => platos.flat().find((p) => p.id === id)?.price ?? '';
  expect(carta.alitas.tamanos.map((t) => ({ units: t.n, price: t.price }))).toEqual(alitas.prices);
  for (const id of ['gyozas', 'ebi-furai', 'sandwich-furai']) expect(texto(id)).toContain(soles(carta.piqueos.find((p) => p.id === id)!.price!));
  expect(precioMaki).toBe(combos[0].price);
});

test('lo que no tiene precio dice dónde se pide', () => {
  for (const p of [...carta.piqueos, ...carta.tazones, ...carta.postres, carta.kids]) expect(Boolean(p.price) !== Boolean(p.donde), p.id).toBe(true);
});
