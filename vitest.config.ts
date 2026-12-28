import { defineConfig } from 'vitest/config';

// css: las pruebas leen los colores de global.css, que vitest vacía por defecto
export default defineConfig({ test: { css: true } });
