import { expect, test } from 'vitest';
import { ruta, seccion } from '../src/lib/ruta';

test('un enlace a una sección no recarga la portada y desde otra página vuelve a ella', () => {
  expect(ruta('logo.svg')).toBe('/logo.svg');
  expect(seccion('reserva', '/')).toBe('#reserva');
  expect(seccion('reserva', '/carta/')).toBe('/#reserva');
});
