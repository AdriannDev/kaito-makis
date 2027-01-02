import { expect, test } from 'vitest';
import alitas from '../src/data/alitas.json';
import letras from '../src/data/letras.json';
import platos from '../src/data/platos.json';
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

test('al bajar por el visor pasa un maki de cada familia y el fondo cambia cada vez', () => {
  const pasan = families.map((f) => makis.find((m) => m.id === f.pasa)!);
  expect(pasan.map((m) => m?.family)).toEqual(families.map((f) => f.id));
  expect(pasan[0]).toBe(makis[0]);
  expect(pasan.filter((m, i) => m.field === pasan[i + 1]?.field)).toEqual([]);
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

test('no hay dos platos con el mismo id', () => {
  const ids = platos.flat().map((p) => p.id);
  expect(new Set(ids).size).toBe(ids.length);
});

const conFoto = [...platos.flat(), ...alitas.sauces.filter((a) => 'photo' in a)];
test.each(conFoto.map((p) => [p.name, p] as const))('%s tiene su foto, con una descripción', (_, p) => {
  expect(fotos).toContain(`${p.photo}.jpg`);
  expect(p.alt!.length).toBeGreaterThan(15);
});
