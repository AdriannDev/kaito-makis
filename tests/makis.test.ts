import { expect, test } from 'vitest';
import combos from '../src/data/combos.json';
import letras from '../src/data/letras.json';
import platos from '../src/data/platos.json';
import { barra, soles } from '../src/lib/barra';
import { cutArt } from '../src/lib/cut';
import { enLetras, families, makis } from '../src/lib/makis';
import { recipe } from '../src/stage/maki';
import css from '../src/styles/global.css?raw';

const nombres = (files: Record<string, unknown>) => new Set(Object.keys(files).map((f) => f.split('/').pop()));
const piezas = nombres(import.meta.glob('../public/cocina/*.glb'));
const quietos = nombres(import.meta.glob('../public/quietos/*.webp'));
const minis = nombres(import.meta.glob('../public/quietos/mini/*.webp'));
const fotos = nombres(import.meta.glob('../src/assets/fotos/*.jpg'));

test('escribe la cantidad de makis como se lee', () => {
  expect([20, 21, 22, 23, 26, 30, 31, 45].map(enLetras)).toEqual([
    'veinte', 'veintiún', 'veintidós', 'veintitrés', 'veintiséis', 'treinta', 'treinta y un', 'cuarenta y cinco',
  ]);
  expect(enLetras(12)).toBe('12');
});

test('no hay dos makis con el mismo id', () => {
  expect(new Set(makis.map((m) => m.id)).size).toBe(makis.length);
});

test('cada maki va sobre un color de Kaito, y dos seguidos no comparten color', () => {
  const campos = makis.map((m) => m.field);
  expect(['coral', 'marino', 'nori']).toEqual(expect.arrayContaining([...new Set(campos)]));
  expect(campos.filter((c, i) => c === campos[(i + 1) % campos.length])).toEqual([]);
});

test.each(makis.map((m) => [m.name, m] as const))('%s tiene familia, color, letra, imágenes, icono y piezas 3D', (_, m) => {
  expect(families.map((f) => f.id)).toContain(m.family);
  expect(css).toContain(`--${m.field}:`);
  expect(Object.keys(letras)).toContain(m.id);
  expect(quietos).toContain(`${m.id}.webp`);
  expect(minis).toContain(`${m.id}.webp`);
  expect(cutArt(m)).toMatch(/<rect/);
  expect(cutArt(m)).not.toContain('undefined');
  for (const file of [`fill-${m.fill}`, ...recipe(m).map((l) => l.file)]) expect(piezas).toContain(`${file}.glb`);
});

test.each(platos.map((p) => [p.name, p] as const))('%s tiene su foto', (_, p) => {
  expect(fotos).toContain(`${p.id}.jpg`);
});

test('la calculadora de la barra libre usa los mismos precios que la carta', () => {
  const { cortes, alitas, gyozas, sandwich } = barra.carta;
  expect([cortes.per, cortes.price]).toEqual([combos[0].cortes, combos[0].price]);
  for (const [id, plato] of [['alitas', alitas], ['gyozas', gyozas], ['sandwich-furai', sandwich]] as const) {
    expect(platos.find((p) => p.id === id)!.price).toContain(soles(plato.price));
  }
});
