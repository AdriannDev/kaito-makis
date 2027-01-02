# Plan: segunda revisión

**Meta:** los seis ajustes de la [segunda revisión](../specs/2027-01-01-segunda-revision-design.md), sin romper enlaces ni las versiones sin 3D.

**Reglas que valen para todo:** los colores son los cuatro de Kaito; texto con contraste de 4.5 o más; nada de scroll interceptado; clases de `<html>` dentro de `:global()`; anclas y alto de cabecera intactos.

## Qué podría fallar

1. Saltar con el menú o con Inicio/Fin mientras hay un maki desarmado: la portada debe salir armada.
2. Elegir un maki y mover apenas la rueda: no debe cambiar.
3. Pasar muy rápido por el visor: no debe pedir todos los makis ni quedar en uno distinto al que indica la ficha.
4. Recorrer el visor con Tab: la página no debe saltar ni cambiar el maki elegido.
5. Pantalla de 1024 de ancho, laptop de 580 de alto y celular de 320: ningún texto de la portada tapado por el maki ni fuera de la pantalla.

## Tareas

### 1. Tramos del visor (lógica sola)
- Crear `src/lib/tramos.ts` y `tests/tramos.test.ts`.
- `interface Tramo { desde: number; parada: number }`
- `avanzar(t: Tramo, y: number, paso: number, total: number): Tramo`: baja o sube de parada al cruzar cada `paso`; después de la última vuelve a la primera.
- `fijar(parada: number, y: number, paso: number): Tramo`: deja medio paso libre a cada lado.
- `quieto(y: number, espera: number, aire: number): boolean`: el visor está entero en pantalla.
- Pruebas primero: paradas 0 a 4 con pasos iguales, subir, salto largo, elección a mitad de tramo, límites.

### 2. Visor: pausa, paradas y armar al salir
- `src/components/Makis.astro`: alto `200svh + --espera`, ancla `#sabor` al final de la pausa, línea de avance por familia.
- `src/scripts/visor.ts`: usar `tramos.ts`; `setApart(false)` cuando no está quieto; el foco no mueve la página si el visor ya está quieto.
- `src/components/Carta.astro`: los enlaces de la lista van a `#sabor`.

### 3. Escena: separar capas solo dentro del visor
- `src/stage/director.ts`: `solo.pose(apart × presencia del visor)`, el encuadre igual, y capas armadas mientras el visor está tapado.
- Comprobar con la reproducción del error: desarmar, subir a la portada, volver, bajar a la lista.

### 4. Rollo
- `src/stage/log.ts`: la pesca más cerca de la hoja.
- `src/stage/director.ts`: encuadre centrado entre cabecera y borde, y lugar de cada nombre.
- `src/components/Rollo.astro`: sin origen, con la variante debajo de cada nombre.
- `public/quietos/rollo.webp` de nuevo, con `tools/lab/fijas.mjs rollo`.

### 5. Cabecera
- `src/components/Header.astro` con `Wordmark`; quitar `--logo` de `global.css`, `Makis.astro` y `carta/Riel.astro`; borrar `Logo.astro`.

### 6. Portada
- `src/brand/muro.ts`: lugares nuevos para pantalla echada y parada.
- `src/components/Hero.astro`: texto a la izquierda sobre el mural en penumbra; letrero y maki a la derecha; en celular, apilado.
- `public/og.jpg` de nuevo.

### 7. Cierre
- `DESIGN.md`, `.impeccable/design.json` y README al día.
- Pruebas, tipos, compilación; tamaños de 320 a 1920; teclado; contraste; sin 3D; movimiento reducido; `/carta/`.
