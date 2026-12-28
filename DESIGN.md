---
name: KAI-TO Barra Fusión
description: Una página que es un maki. Negro y crema por fuera; ají, rocoto y palta por dentro.
colors:
  nori: "#0b0a09"
  nori-2: "#1d1916"
  arroz: "#fbf1e0"
  arroz-2: "#eddfc6"
  rocoto: "#ee4f33"
  aji: "#ffa51f"
  maracuya: "#f9cb1f"
  palta: "#bcd84b"
  trucha: "#ff8d60"
  morado: "#43103a"
  mar: "#0b5e73"
  culantro: "#1c683a"
typography:
  angosta:
    fontFamily: "'Anybody Variable', 'Arial Narrow', sans-serif"
    fontSize: "clamp(3.25rem, 10.4vw, 11rem)"
    fontWeight: 900
    lineHeight: 0.88
    letterSpacing: "0.014em"
    fontVariation: "'wdth' 50"
  ancha:
    fontFamily: "'Anybody Variable', 'Arial Narrow', sans-serif"
    fontSize: "clamp(1.9rem, 4.3vw, 4.4rem)"
    fontWeight: 900
    lineHeight: 0.94
    letterSpacing: "-0.012em"
    fontVariation: "'wdth' 150"
  boton:
    fontFamily: "'Anybody Variable', 'Arial Narrow', sans-serif"
    fontSize: "1rem"
    fontWeight: 800
    lineHeight: 1
    fontVariation: "'wdth' 118"
  entrada:
    fontFamily: "'Onest Variable', system-ui, sans-serif"
    fontSize: "clamp(1.125rem, 1.5vw, 1.375rem)"
    fontWeight: 400
    lineHeight: 1.45
  cuerpo:
    fontFamily: "'Onest Variable', system-ui, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.55
rounded:
  pastilla: "999px"
  campo: "0.9rem"
  mini: "1.1rem"
  fila: "1.25rem"
  cinta: "1.75rem"
  tarjeta: "clamp(1.5rem, 3vw, 2.5rem)"
  arco: "50% 50% 14% 14% / 34% 34% 9% 9%"
spacing:
  pad: "clamp(1.25rem, 4vw, 4rem)"
  gap: "clamp(5rem, 11vw, 10rem)"
components:
  boton-aji:
    backgroundColor: "{colors.aji}"
    textColor: "{colors.nori}"
    typography: "{typography.boton}"
    rounded: "{rounded.pastilla}"
    padding: "0.75rem 1.5rem"
    height: "3.25rem"
  boton-aji-hover:
    backgroundColor: "transparent"
    textColor: "{colors.aji}"
  boton-crema:
    backgroundColor: "{colors.arroz}"
    textColor: "{colors.nori}"
    typography: "{typography.boton}"
    rounded: "{rounded.pastilla}"
    padding: "0.75rem 1.5rem"
    height: "3.25rem"
  boton-linea:
    backgroundColor: "transparent"
    textColor: "{colors.arroz}"
    typography: "{typography.boton}"
    rounded: "{rounded.pastilla}"
    padding: "0.75rem 1.5rem"
    height: "3.25rem"
  boton-oscuro:
    backgroundColor: "{colors.nori}"
    textColor: "{colors.arroz}"
    typography: "{typography.boton}"
    rounded: "{rounded.pastilla}"
    padding: "0.75rem 1.5rem"
    height: "3.25rem"
  boton-redondo:
    backgroundColor: "transparent"
    textColor: "{colors.nori}"
    rounded: "50%"
    size: "3.25rem"
  cabecera:
    backgroundColor: "{colors.nori}"
    textColor: "{colors.arroz}"
    rounded: "0 0 1.75rem 1.75rem"
    padding: "0.6rem"
  opcion:
    backgroundColor: "transparent"
    textColor: "{colors.nori}"
    rounded: "{rounded.campo}"
    padding: "0.5rem 0.75rem"
    height: "3.25rem"
  opcion-elegida:
    backgroundColor: "{colors.nori}"
    textColor: "{colors.arroz}"
  campo:
    backgroundColor: "#fffaf0"
    textColor: "{colors.nori}"
    rounded: "{rounded.campo}"
    padding: "0 1rem"
    height: "3.25rem"
  etiqueta-peru:
    backgroundColor: "{colors.rocoto}"
    textColor: "{colors.nori}"
    rounded: "{rounded.pastilla}"
    padding: "0.28rem 0.7rem"
  etiqueta-japon:
    backgroundColor: "{colors.arroz}"
    textColor: "{colors.nori}"
    rounded: "{rounded.pastilla}"
    padding: "0.28rem 0.7rem"
  rotulo:
    backgroundColor: "{colors.nori}"
    textColor: "{colors.arroz}"
    rounded: "{rounded.pastilla}"
    padding: "0.4rem 0.8rem"
---

# Design System: KAI-TO Barra Fusión

## Overview

**Creative North Star: "El rollo"**

La página es un maki. Cerrada es Japón: negro nori, crema arroz y la geisha del logo en trazo grueso. Al abrirse es Perú: ají, rocoto, palta, maracuyá y maíz morado, cada uno a pantalla completa. El restaurante ya vive así, con neones de colores sobre una pared negra y una identidad en dos tintas.

La comida es lo único que tiene volumen. El maki 3D, sus sombras y las fotos llevan toda la textura; lo demás es plano, de bordes gruesos, como una xilografía. La letra también se enrolla y se desenrolla: la misma familia pasa de muy angosta a muy ancha, y ese contraste hace de título, de pausa y de respuesta al dedo.

Rechaza el sitio de sushi oscuro y elegante, el carrusel de fotos con la carta en PDF y cualquier rayo de sol naciente.

**Key Characteristics:**

- Campos de color de ingrediente que ocupan secciones enteras, siempre enmarcados por negro y crema.
- Un titular partido en dos anchos: una línea al 50 % y otra al 150 %.
- El arco del corte de Kaito (lomo redondo, base plana) como ventana de foto, borde de sección e icono.
- Comida con volumen, interfaz sin sombras.
- Un solo maki que acompaña el recorrido, desde los palitos de la geisha hasta el visor.

## Colors

Dos tintas de imprenta y una despensa peruana: los nombres son los ingredientes que dieron el color.

### Primary

- **Nori** (#0b0a09): fondo de la marca, cabecera, barra de platos, locales y texto sobre cualquier campo claro.
- **Arroz** (#fbf1e0): el blanco del sistema. Texto sobre nori, fondo de la carta y de la comanda.

### Secondary

- **Ají** (#ffa51f): la acción principal. Botón «Reservar», control de la calculadora y precios sobre negro.
- **Rocoto** (#ee4f33): campo del maki de la portada y de la reserva; marca lo que viene de Perú y lo nuevo.

### Tertiary

- **Maracuyá** (#f9cb1f): campo de la barra libre.
- **Palta** (#bcd84b): campo de Rappi y combos; estado «abierto ahora».
- **Mar** (#0b5e73): campo de barcos y eventos.
- **Trucha** (#ff8d60), **Morado** (#43103a), **Culantro** (#1c683a): campos de sabor en el visor y en las miniaturas de la carta.

### Neutral

- **Nori 2** (#1d1916): tarjetas y separadores sobre nori.
- **Arroz 2** (#eddfc6): estado de paso del mouse y fondo de foto sobre arroz.

### Named Rules

**Regla del campo.** Un color de ingrediente llena un campo entero: una sección, la pantalla del visor o la miniatura de un maki. Nunca es degradado, borde decorativo ni fondo de tarjeta con texto.

**Regla de la tinta.** Sobre arroz, ají, rocoto, maracuyá, palta y trucha se escribe en nori. Sobre nori, morado, mar y culantro se escribe en arroz. No hay textos grises: el único tono intermedio es el ejemplo dentro de un campo vacío (#6a5c4b).

## Typography

**Display Font:** Anybody Variable, ejes de peso y ancho (con Arial Narrow de respaldo)
**Body Font:** Onest Variable (con system-ui de respaldo)

**Character:** Anybody es la voz del cartel: ultra negra, y capaz de ir de 50 % a 150 % de ancho sin cambiar de familia. Onest explica: redonda, clara y con tildes bien puestas para leer ingredientes en un celular.

### Hierarchy

- **Angosta** (900, clamp(3.25rem, 10.4vw, 11rem), 0.88, ancho 50 %): primera línea de los titulares, precios y totales. Siempre en mayúsculas.
- **Ancha** (900, clamp(1.9rem, 4.3vw, 4.4rem), 0.94, ancho 150 %): segunda línea de los titulares y nombres de familia. Siempre en mayúsculas.
- **Nombre del maki** (900, 13 % a 25 % del ancho de la pantalla, ancho 50 % a 150 %): cada nombre se estira hasta llenar la pantalla. Los valores salen de `tools/type/fit.py` y viven en `src/data/letras.json`.
- **Entrada** (400, clamp(1.125rem, 1.5vw, 1.375rem), 1.45, máximo 34 caracteres por línea): el párrafo que acompaña a cada titular.
- **Cuerpo** (400, 1.0625rem, 1.55): textos de apoyo. Los ingredientes bajan a 0.9375rem.
- **Botón** (800, 1rem, 1, ancho 118 %): acciones, menú y etiquetas.

### Named Rules

**Regla del rollo.** El énfasis se hace con el ancho de la letra, no con el color ni con la inclinación. Un elemento activo se ensancha; uno en reposo se queda angosto.

## Layout

Página única de secciones a sangre. El contenido respira con `pad` a los lados y `gap` arriba y abajo; no hay un ancho máximo global, los titulares y las fotos crecen con la pantalla y los párrafos se limitan por caracteres.

- **Rejillas:** dos columnas 4/7 en la carta, 7/4 en la barra libre, 6/5 en la reserva; doce columnas en la barra de platos.
- **Cortes:** 60rem (la navegación pasa a menú), 52rem (una columna y barra fija de acciones), proporción vertical (portada y visor apilados) y alto menor a 34rem (celular echado).
- **Capas en 3D:** campo de color 0, nombre 1, maki 2, texto y botones 3, secciones opacas 4, cabecera 20, barra fija 21.
- **Muesca:** `pad` crece con `env(safe-area-inset-*)` cuando el celular está echado.

## Elevation & Depth

La interfaz es plana. No hay sombras de tarjeta: la profundidad sale del cambio de campo, de los bordes gruesos y de lo que tapa a qué. La única luz es la de la escena 3D, que proyecta la sombra del maki sobre el color.

### Shadow Vocabulary

- **Halo de lectura** (`text-shadow: 0 0 0.6em rgb(11 10 9 / 0.75), 0 0 0.12em rgb(11 10 9 / 0.65)`): solo en los nombres que se escriben encima del rollo abierto.
- **Telón del menú** (`box-shadow: 0 0 0 100vmax rgb(11 10 9 / 0.72)`): oscurece la página cuando el menú está abierto.
- **Anillo del control** (`box-shadow: 0 0 0 3px #ffa51f`): rodea el botón deslizante de la calculadora. Es un aro, no una sombra.

### Named Rules

**Regla del volumen.** Si no se come, no tiene sombra.

## Shapes

El corte de Kaito manda: lomo redondo y base plana. Aparece como ventana de foto (`50% 50% 14% 14% / 34% 34% 9% 9%`), como plato que asoma tras la barra (la misma curva sin esquinas abajo), como borde superior de la carta y como icono de cada maki.

- **Botones y etiquetas:** pastilla completa.
- **Campos y opciones:** 0.9rem, con borde de 2px en nori.
- **Tarjetas (comanda, calculadora):** de 1.5rem a 2.5rem según la pantalla.
- **Líneas:** gruesas y a la vista. 10px y 12px para la barra y los cierres de sección, 4px y 2px dentro de una tabla.

## Components

### Buttons

Sólidos y de dedo grande: 3.25rem de alto, pastilla, borde de 2px del mismo color.

- **Ají:** la acción principal. Siempre lleva a reservar.
- **Crema, oscuro y línea:** acciones de apoyo, según el campo donde estén.
- **Redondo:** 3.25rem, para pasar de un maki a otro.
- **Hover:** se invierte (relleno por línea) en 0.25s. **Active:** baja 1px. **Focus:** contorno de 3px del color del texto, a 4px.

### Navigation

- **Cabecera:** una cinta de nori que cuelga del borde superior, con esquinas de 1.75rem abajo. En escritorio el enlace activo se subraya con 3px; en celular el menú continúa la misma cinta hacia abajo y oscurece el resto.
- **Barra fija:** en celular, «Reservar» y «Pedir por Rappi» siempre al alcance del pulgar. Se esconde en la portada, en el rollo y en la reserva.

### Selector de cortes

Los 22 makis como iconos del corte, agrupados por familia y dibujados desde los mismos datos que el 3D. El elegido va sobre nori, o sobre arroz si el campo es oscuro. En celular la fila se desliza y se centra sola.

### Visor

El nombre gigante detrás, el maki 3D en medio y la ficha delante. Al desarmarlo, el nombre baja a 12 % de opacidad y cada capa recibe un rótulo con su línea. Rótulos, botón y flechas llevan la tinta del campo: nori sobre los claros, arroz sobre los oscuros. «Desarmar» va lleno y «Armar» en línea. Los rótulos nunca tapan la pieza, la cabecera ni los botones.

### Fila de la carta

Miniatura del maki sobre su campo, nombre angosto e ingredientes por dentro y por fuera. Al pasar o enfocar, el fondo pasa a arroz 2, el nombre se ensancha de 75 % a 100 % y el maki crece 12 %. Al tocarla, abre ese maki en el visor.

### Barra de platos

Una línea crema de 10px de borde a borde. Los platos asoman detrás con el arco del corte y suben con el scroll, donde el navegador lo permite.

### Inputs / Fields

Fondo #fffaf0, borde de 2px en nori, 3.25rem de alto. **Focus:** contorno rocoto de 3px. **Error:** borde #b3200c y mensaje debajo en #a81d0b, con el foco en el primer campo que falta. Las opciones de local, plan y hora son botones de radio que se llenan de nori al elegirlas.

### Etiqueta de origen

Pastilla chica que dice «Japón» (crema) o «Perú» (rocoto). Solo donde la historia es de dónde viene cada capa.

## Do's and Don'ts

### Do:

- **Do** mostrar el producto en cada sección: maki 3D, foto del restaurante o icono del corte.
- **Do** partir los titulares en una línea angosta (50 %) y una ancha (150 %), en mayúsculas.
- **Do** usar un solo campo de ingrediente por sección y volver a nori o arroz entre dos campos fuertes.
- **Do** dejar que el 3D acompañe: la carta, los precios y los botones funcionan sin él.
- **Do** respetar `prefers-reduced-motion` con imágenes fijas del mismo maki.
- **Do** mantener los objetivos táctiles en 44px o más.
- **Do** dejar siempre a la vista lo que recibe el foco: ni la cabecera, ni la barra fija del celular, ni la carta lo tapan.

### Don't:

- **Don't** poner sombras, degradados ni vidrio esmerilado en la interfaz.
- **Don't** usar rayos de sol naciente, dragones ni letras que imitan pinceladas asiáticas.
- **Don't** escribir en gris ni bajar la opacidad de un texto que se tiene que leer.
- **Don't** agregar una tercera familia tipográfica: el contraste sale del ancho de Anybody.
- **Don't** usar emojis como iconos.
- **Don't** inventar reseñas, premios ni cifras.
