---
name: KAI-TO Barra Fusión
description: La pared de neón de Kaito, un maki que se abre con el scroll y platos enteros, en sus cuatro colores (negro, crema, rojo coral y azul marino).
colors:
  nori: "#0b0a09"
  nori-2: "#1d1b19"
  arroz: "#f1f1e7"
  arroz-2: "#e1e1d2"
  coral: "#e35956"
  marino: "#303d71"
  neon-blanco: "#c4e6ff"
  neon-celeste: "#12b4ff"
  neon-azul: "#3f5cff"
  neon-amarillo: "#ffd91a"
  neon-ambar: "#ff9d12"
  neon-naranja: "#ff5a12"
  neon-rojo: "#ff2a22"
  neon-magenta: "#ff35c4"
  neon-violeta: "#9a3bff"
  neon-verde: "#12d968"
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
  foto: "0"
  campo: "0.9rem"
  cinta: "1.75rem"
  tarjeta: "clamp(1.5rem, 2.5vw, 2.25rem)"
spacing:
  pad: "clamp(1.25rem, 4vw, 4rem)"
  gap: "clamp(5rem, 11vw, 10rem)"
components:
  boton-coral:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.nori}"
    typography: "{typography.boton}"
    rounded: "{rounded.pastilla}"
    padding: "0.75rem 1.5rem"
    height: "3.25rem"
  boton-coral-hover:
    backgroundColor: "transparent"
    textColor: "{colors.coral}"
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
  tabla-portada:
    backgroundColor: "{colors.arroz}"
    textColor: "{colors.nori}"
    height: "clamp(3.75rem, 8.5svh, 5rem)"
  foto:
    backgroundColor: "{colors.nori-2}"
    rounded: "{rounded.foto}"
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
    backgroundColor: "#fbfbf6"
    textColor: "{colors.nori}"
    rounded: "{rounded.campo}"
    padding: "0 1rem"
    height: "3.25rem"
  rotulo:
    backgroundColor: "{colors.nori}"
    textColor: "{colors.arroz}"
    rounded: "{rounded.pastilla}"
    padding: "0.4rem 0.8rem"
---

# Design System: KAI-TO Barra Fusión

## Overview

**Creative North Star: "Una noche en la barra de Kaito"**

La página empieza sentada en el local: al frente, la pared negra con sus letreros de neón; sobre la tabla, un maki de verdad. Al bajar, ese maki se vuelve rollo, se abre capa por capa y se corta en doce. Después vienen los platos, uno tras otro, enteros y del tamaño del apetito.

Los colores de la interfaz son los cuatro de Kaito: el negro de sus paredes, y la crema, el rojo coral y el azul marino de su logo. Los demás los ponen la comida y los neones. La letra se enrolla y se desenrolla: la misma familia pasa de muy angosta a muy ancha, y ese contraste hace de título, de pausa y de respuesta al dedo.

Rechaza el sitio de sushi oscuro y elegante, la comida recortada en círculos, el carrusel de fotos con la carta en PDF y cualquier rayo de sol naciente.

**Key Characteristics:**

- La pared de neón de los locales como portada: 29 letreros redibujados a partir de la pared real.
- Fotos enteras, a sangre y de esquinas rectas. Lo redondo es solo lo que se toca.
- Campos planos de coral y marino que ocupan secciones enteras, siempre separados por negro o crema.
- Un titular partido en dos anchos: una línea al 50 % y otra al 150 %.
- Un solo maki 3D que acompaña el recorrido, desde la tabla de la portada hasta el visor.

## Colors

Los colores que Kaito usa siempre: los tres del logo y el negro de sus paredes. A la interfaz no se le agrega ninguno; el resto lo ponen la comida y la pared de neón.

### Primary

- **Nori** (#0b0a09): el negro. La pared de la portada, la cabecera, los platos, la reserva, los locales y el texto sobre crema o coral.
- **Arroz** (#f1f1e7): la crema del logo. La tabla de la portada, el texto sobre negro y marino, y el fondo de los makis, del delivery, de la comanda y del pie.

### Secondary

- **Coral** (#e35956): la acción principal y la barra libre. Botón «Reservar», precios sobre negro y lo nuevo.
- **Marino** (#303d71): el mar del logo. Sección de barcos y campo de los makis.

### Tertiary

- **Neones** (`neon-*`): los tubos de la pared, en diez colores tomados de las fotos del local. Cada tubo son tres trazos: el color, uno más claro encima y un núcleo casi blanco.

### Neutral

- **Nori 2** (#1d1b19): etiquetas sobre negro y fondo de una foto mientras carga.
- **Arroz 2** (#e1e1d2): paso del mouse y fondo de foto sobre crema.

### Named Rules

**Regla del campo.** Coral y marino llenan un campo entero: una sección, la pantalla del visor o la miniatura de un maki. Nunca son degradado ni borde decorativo. En el visor, dos makis seguidos no comparten campo.

**Regla del neón.** Los colores de neón viven en la pared de la portada y en la luz que deja sobre el maki y la tabla. No pintan botones, textos ni fondos de otra sección. Si hacen falta en otra parte, se muestra una foto del local.

**Regla de la tinta.** Sobre crema y coral se escribe en negro. Sobre negro y marino se escribe en crema. El coral solo es letra sobre negro (5.5:1); sobre crema queda para la marca y sobre marino no se usa. No hay textos grises: el único tono intermedio es el ejemplo dentro de un campo vacío (#5f5e55).

## Typography

**Display Font:** Anybody Variable, ejes de peso y ancho (con Arial Narrow de respaldo)
**Body Font:** Onest Variable (con system-ui de respaldo)

**Character:** Anybody es la voz del cartel: ultra negra, y capaz de ir de 50 % a 150 % de ancho sin cambiar de familia. Onest explica: redonda, clara y con tildes bien puestas para leer ingredientes en un celular.

### Hierarchy

- **Angosta** (900, clamp(3.25rem, 10.4vw, 11rem), 0.88, ancho 50 %): primera línea de los titulares, precios y nombre de cada plato (al 62 %). Siempre en mayúsculas.
- **Ancha** (900, clamp(1.9rem, 4.3vw, 4.4rem), 0.94, ancho 150 %): segunda línea de los titulares y nombres de familia. Siempre en mayúsculas.
- **Nombre del maki** (900, 13 % a 25 % del ancho de la pantalla, ancho 50 % a 150 %): cada nombre se estira hasta llenar la pantalla. Los valores salen de `tools/type/fit.py` y viven en `src/data/letras.json`.
- **Entrada** (400, clamp(1.125rem, 1.5vw, 1.375rem), 1.45, máximo 34 caracteres por línea): el párrafo que acompaña a cada titular.
- **Cuerpo** (400, 1.0625rem, 1.55): textos de apoyo. Los ingredientes bajan a 0.9375rem.
- **Botón** (800, 1rem, 1, ancho 118 %): acciones, menú y etiquetas.

### Named Rules

**Regla del rollo.** El énfasis se hace con el ancho de la letra, no con el color ni con la inclinación. Un elemento activo se ensancha; uno en reposo se queda angosto.

## Layout

Página única de secciones a sangre. El contenido respira con `pad` a los lados y `gap` arriba y abajo; no hay un ancho máximo global, los titulares y las fotos crecen con la pantalla y los párrafos se limitan por caracteres.

- **Portada:** el texto va encima del mural, a la izquierda y grande: el titular mide hasta un quinto del alto de la pantalla y la descripción nunca baja de 1.125rem. A la derecha, en el eje (`--eje`, 73 % del ancho), el letrero KAI-TO y el maki parado sobre la tabla. En celular todo se apila al centro y el letrero KAI-TO se guarda, porque el nombre ya está en la cabecera.
- **Muro:** se dibuja en su propia unidad (`--u`), que sale del alto y del ancho de la pantalla, y se cuelga del eje. Cada letrero tiene un lugar para pantalla echada y otro para celular, en `src/brand/muro.ts`: los encendidos rodean el texto y el maki; los de atrás quedan a media luz.
- **Filas de fotos:** todas las fotos de una fila comparten alto y cada una ocupa el ancho que pide su proporción, con 6px entre una y otra. Nada se recorta. En celular la fila pasa a ser una cinta que se desliza con el dedo y deja ver el borde de la siguiente; su foto más ancha decide el alto, para que entre completa.
- **Rejillas:** dos columnas 4/7 en los makis, 44vw y el resto en el delivery, 6/5 en la reserva. En los barcos, el video toma el alto de la pantalla en 9:16 y el texto se queda con el resto.
- **Tabletas:** si el texto obligaría a estirar una foto o un video, el título cruza las dos columnas (barcos, desde 60rem) o los locales bajan a su propia fila (delivery, desde 76rem).
- **Cortes:** 60rem (la navegación pasa a menú), 52rem (una columna y barra fija de acciones), proporción vertical (portada y visor apilados), alto menor a 46rem (laptop baja) y alto menor a 34rem (celular echado).
- **Capas en 3D:** campo de color 0, pared de neón y nombre 1, maki 2, texto y botones 3, secciones opacas 4, cabecera 20, barra fija 21.
- **Muesca:** `pad` crece con `env(safe-area-inset-*)` cuando el celular está echado.

## Elevation & Depth

La interfaz es plana. No hay sombras de tarjeta: la profundidad sale del cambio de campo, de los bordes gruesos y de lo que tapa a qué. Solo hay dos luces: la de la escena 3D, que proyecta la sombra del maki, y la de los neones, que brillan sobre la pared, tiñen el arroz y se reflejan en la tabla.

### Shadow Vocabulary

- **Halo de lectura** (`text-shadow: 0 0 1.4rem rgb(11 10 9 / 0.75), 0 0 0.3rem rgb(11 10 9 / 0.65)`): solo en lo que se escribe encima del rollo abierto.
- **Penumbra de la portada** (nori al 86 %, desenfocado 1.35rem): baja la luz de la pared detrás del titular y de la descripción. Los letreros siguen ahí, pero el texto mantiene 4.5:1 o más sobre el trazo más brillante.
- **Telón del menú** (`box-shadow: 0 0 0 100vmax rgb(11 10 9 / 0.72)`): oscurece la página cuando el menú está abierto.
- **Resplandor de neón** (una lámina AVIF, `resplandor.avif`): el halo de todos los letreros en una sola imagen, que se genera al compilar con los mismos trazos del dibujo.

### Named Rules

**Regla del volumen.** Si no se come, no tiene sombra. Y si no es un neón, no brilla.

## Shapes

Lo que se mira es recto y lo que se toca es redondo. Las fotos van de borde a borde, sin esquinas curvas ni recortes con forma; los botones, las opciones y las etiquetas son redondos. Así un plato nunca se confunde con un botón y siempre se ve completo.

- **Fotos y video:** sin radio y en su proporción original.
- **Botones y etiquetas:** pastilla completa.
- **Campos y opciones:** 0.9rem, con borde de 2px en nori.
- **Comanda:** de 1.5rem a 2.25rem según la pantalla.
- **Borde superior de los makis:** la hoja crema entra con las esquinas redondeadas, como un mantel que sube.
- **Olas:** las tres del logo, en crema sobre marino. Solo en la sección de barcos.
- **Líneas:** gruesas y a la vista. 10px para abrir cada local, 4px y 2px dentro de una tabla.

## Components

### Buttons

Sólidos y de dedo grande: 3.25rem de alto, pastilla, borde de 2px del mismo color.

- **Coral:** la acción principal. Siempre lleva a reservar.
- **Crema, oscuro y línea:** acciones de apoyo, según el campo donde estén.
- **Redondo:** 3.25rem, para pasar de un maki a otro.
- **Hover:** se invierte (relleno por línea) en 0.25s. **Active:** baja 1px. **Focus:** contorno de 3px del color del texto, a 4px.

### Navigation

- **Cabecera:** una cinta de nori que cuelga del borde superior, con esquinas de 1.75rem abajo. Sobre la portada no se nota, porque la pared también es negra; en celular se vuelve transparente ahí para no tapar los letreros. A la izquierda va solo el nombre en las letras del logo (7.75rem de ancho), alineado con el texto de la página; la cinta mide 4.15rem y el riel de la carta cuenta con ese alto. En escritorio el enlace activo se subraya con 3px; en celular el menú continúa la misma cinta hacia abajo y oscurece el resto.
- **Barra fija:** en celular, «Reservar» y «Pedir delivery» siempre al alcance del pulgar. Se esconde en la portada, en el rollo y en la reserva.

### Letrero de neón

Un componente (`Neon.astro`) dibuja cualquier letrero a partir de sus trazos en `src/brand/neon.ts`: color, tono claro y núcleo, sobre su resplandor. Al entrar se prende el nombre letra por letra y luego la pared, letrero por letrero. Unos pocos juegan un momento, como los de la calle, y antes de cinco segundos todo queda fijo. Con el mouse encima, el letrero vuelve a jugar. Tres de ellos son atajos y repiten enlaces del menú: «ALL you can EAT» lleva a la barra libre, «MAKIS» a los makis y «POKES» a los demás platos.

### Fila de fotos

El componente `Tira.astro`: fotos enteras a sangre, con el nombre angosto debajo y, si es un plato, su texto y su precio. Al bajar, cada foto empieza cerca de la comida (132 %) y se aleja hasta mostrar el plato completo. Sin soporte del navegador o con movimiento reducido, se ve completo desde el inicio.

### Video

Mudo, corto y en bucle, con su imagen fija mientras carga. Se descarga solo cuando está por verse y se detiene al salir de la pantalla. Un botón redondo lo pausa. Con movimiento reducido o ahorro de datos espera a que alguien toque ese botón.

### Selector de cortes

Los 22 makis como iconos del corte, agrupados por familia y dibujados desde los mismos datos que el 3D. El elegido va sobre nori, o sobre arroz si el campo es oscuro. En celular la fila se desliza y se centra sola.

### Visor

El nombre gigante detrás, el maki 3D en medio y la ficha delante. Al desarmarlo, el nombre baja a 12 % de opacidad y cada capa recibe un rótulo con su línea. Rótulos, botón y flechas llevan la tinta del campo: nori sobre los claros, arroz sobre los oscuros. «Desarmar» va lleno y «Armar» en línea. Los rótulos nunca tapan la pieza, la cabecera ni los botones.

Se queda en pantalla durante cinco tramos de scroll de 55 % de alto y en cada uno muestra un maki de otra familia (`pasa` en `src/lib/makis.ts`); el fondo cambia cada vez. Una línea bajo el nombre de la familia se va llenando hasta la siguiente. Es scroll normal, nunca se intercepta. Elegir un maki o desarmarlo le devuelve medio tramo, para que no se vaya enseguida. Cerca de los bordes no empieza otra familia si no alcanza a verse al menos medio tramo. Al salir de la sección, hacia arriba o hacia abajo, el maki se arma solo.

### Fila de la carta

Miniatura recta del maki sobre su campo, nombre angosto e ingredientes por dentro y por fuera. Cada familia abre con una foto entera; si muestra un maki de la carta, lleva su nombre. Al pasar o enfocar, el fondo pasa a arroz 2, el nombre se ensancha de 75 % a 100 % y el maki crece 12 %. Al tocarla, abre ese maki en el visor.

### Inputs / Fields

Fondo #fbfbf6, borde de 2px en nori, 3.25rem de alto. **Focus:** contorno coral de 3px. **Error:** borde #b3200c y mensaje debajo en #a81d0b, con el foco en el primer campo que falta. Las opciones de local, plan y hora son botones de radio que se llenan de nori al elegirlas.

### Rollo abierto

Cada nombre va sobre el alga, justo debajo de su ingrediente, angosto al 95 %, con su variante al lado en Onest: «Pesca del día *o pulpo, carne, mango u otra cubierta*». El rollo es un acevichado, pero la carta cambia de cubierta y de relleno, y eso se dice ahí mismo. Si un nombre no deja sitio, se ocultan los ejemplos y queda «u otro relleno». Sin etiquetas de país.

### La carta (`/carta/`)

Es la pared negra de los locales cubierta de platos: primero se elige con los ojos y después se lee. Sus cortes son 46rem (una columna, fotos de borde a borde) y 70rem (tablet: el plato grande toma la fila entera).

- **Pared:** 36 piezas en una cuadrícula de 12 por 5, o 10 en el celular, sin huecos y con 4px entre ellas. Cada pieza tiene dos caras: la foto y un color plano. Al abrir se voltean en ola desde el letrero; al pasar por una categoría, las demás muestran su dorso. El letrero del centro escribe el nombre del plato y lo estira hasta llenar la línea.
- **Riel:** las categorías cuelgan de la cabecera y la acompañan. La sección a la vista se ensancha de 62 % a 132 %.
- **Plato:** foto recta, sin esquinas redondas ni marco, con el nombre angosto debajo. Al pasar, el nombre se ensancha y la foto crece 6 %. Cada familia tiene un plato grande: el de la mejor foto. La comida se ve entera: si el recorte la corta, se mueve el encuadre.
- **Plato sin foto:** su nombre en letra angosta llena el cuadro negro. Nunca se usa la foto de otro.
- **Precio:** pastilla de línea con un signo más. Al tocarla se llena de coral y pasa a contador.
- **Vitrina:** los platos a pantalla completa, uno tras otro, como en una barra giratoria: entran de canto y se ponen de frente. En computadora la foto va entera; en el celular, de borde a borde.
- **Tu pedido:** hoja crema que entra por la derecha. Reúne lo elegido y termina en un solo botón, el de WhatsApp.

## Do's and Don'ts

### Do:

- **Do** mostrar el producto en cada sección: maki 3D, foto entera del restaurante o icono del corte.
- **Do** dejar que el plato se vea completo, con su borde y su mesa. Si una foto no alcanza para el tamaño, se pide el original.
- **Do** partir los titulares en una línea angosta (50 %) y una ancha (150 %), en mayúsculas.
- **Do** usar un solo campo por sección y volver a negro o crema entre coral y marino.
- **Do** dejar que el 3D acompañe: la carta, los precios y los botones funcionan sin él.
- **Do** respetar `prefers-reduced-motion` con imágenes fijas del mismo maki.
- **Do** mantener los objetivos táctiles en 44px o más.
- **Do** dejar siempre a la vista lo que recibe el foco: ni la cabecera, ni la barra fija del celular, ni la carta lo tapan.

### Don't:

- **Don't** redibujar, recolorear ni inclinar el logo. En la página va solo su nombre: crema y coral sobre negro, marino y coral sobre crema. El círculo completo queda para el ícono de la pestaña y las fichas de los buscadores. El KAI-TO celeste de la portada es el letrero de la pared, no el logo.
- **Don't** recortar un plato en círculo, en arco ni con esquinas redondeadas, y no taparlo con textos.
- **Don't** usar los colores ni el brillo del neón fuera de la portada.
- **Don't** poner sombras, degradados ni vidrio esmerilado en la interfaz. El único degradado es el reflejo de la pared en la tabla de la portada.
- **Don't** usar rayos de sol naciente, dragones ni letras que imitan pinceladas asiáticas.
- **Don't** escribir en gris ni bajar la opacidad de un texto que se tiene que leer.
- **Don't** agregar una tercera familia tipográfica: el contraste sale del ancho de Anybody.
- **Don't** usar emojis como iconos.
- **Don't** inventar reseñas, premios ni cifras.
