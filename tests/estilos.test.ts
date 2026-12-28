import { expect, test } from 'vitest';

const componentes = import.meta.glob<string>('../src/{components,pages}/**/*.astro', { query: '?raw', import: 'default', eager: true });

// Astro marca cada selector de un componente con un atributo propio que <html> no tiene:
// sin :global(), una regla como «.js-3d .quieto» nunca se aplica. Los bloques is:global no llevan esa marca.
test('las clases de <html> van dentro de :global() en los estilos de los componentes', () => {
  const sueltas = Object.entries(componentes).flatMap(([file, text]) =>
    [...text.matchAll(/<style(?![^>]*is:global)[^>]*>([\s\S]*?)<\/style>/g)]
      .map(([, css]) => css)
      .join('\n')
      .split('\n')
      .filter((line) => /\.js(-3d)?\b/.test(line.replace(/:global\((?:[^()]|\([^()]*\))*\)/g, '')))
      .map((line) => `${file}: ${line.trim()}`),
  );
  expect(Object.keys(componentes).length).toBeGreaterThan(10);
  expect(sueltas).toEqual([]);
});
