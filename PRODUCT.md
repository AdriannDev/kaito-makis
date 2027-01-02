<!-- impeccable:product-schema 1 -->
# KAI‑TO | Barra Fusión

## Platform

web

## Stack

Delegado al desarrollo. Sitio estático con Astro 7 + TypeScript y una escena 3D propia en three.js. Sin backend: las reservas, los pedidos y las consultas por barcos salen por el WhatsApp de cada local, y el delivery también por Rappi.

## Users

- **Quien organiza el plan** (18 a 35 años, Lima, llega desde Instagram o TikTok, casi siempre con el celular en la mano). Quiere saber en segundos qué se come, cuánto cuesta la barra libre, si hay sitio y dónde queda.
- **Quien se antoja en casa.** Vio un maki en un reel y quiere pedirlo.
- **Quien celebra** (cumpleaños, oficina, evento). Busca un barco de makis o catering.

(Los tres perfiles se infieren de sus redes y de su carta. El restaurante no ha compartido datos de clientes.)

## Product Purpose

Mostrar lo que se come en Kaito de una forma que abra el apetito y convertir esas ganas en una reserva de barra libre o en un pedido por WhatsApp o Rappi. La web no vende directamente por ahora.

## Positioning

Barra de sushi japo‑peruana en Lima con dos locales (Miraflores y Surco). Cada maki parte de técnica japonesa y termina en sabor peruano: acevichado, carretillero, a lo pobre, parrillero, huancaíno. Todos salen en 12 cortes, y la barra libre deja probarlos sin elegir uno solo.

## Operating Context

- Tráfico principal: navegador interno de Instagram en Android de gama media.
- Contenido que cambia a menudo: precios, promociones, horarios de fiestas y makis nuevos. Por eso vive en archivos de datos (`src/data`) y no en el código de las páginas.

## Capabilities and Constraints

- Debe mostrar todas las categorías: makis (lo principal), alitas (otro de sus fuertes), gyozas, sándwich furai, ebi furai, geishas, ramen, poke, handrolls, onigiri, menú kids, postres, tragos, refrescos y barcos.
- Cada plato se ve completo y grande, con foto del restaurante. Nada de recortes circulares ni redondeados.
- Debe incluir los detalles para reservar barra libre y dos salidas para el delivery: el WhatsApp de cada local y Rappi.
- La carta completa vive en su propia página, `/carta/`, con una foto por producto siempre que exista una real.
- Sin compra directa en la web, al menos por ahora. En la carta se arma un pedido que sale como mensaje de WhatsApp al local elegido; Kaito confirma el total.
- El 3D acompaña y no bloquea: la carta, los precios y los botones funcionan sin WebGL y con `prefers-reduced-motion`.

## Brand Commitments

- Nombre: **KAI‑TO**, con guion. Barra Fusión / Fusion Sushi Bar. Kana: かいと. Lema en el logo: 食べ放題 (come todo lo que quieras).
- Logo oficial: el círculo crema con el kanji 海 (mar), las montañas, tres olas y el nombre en azul y coral. Es el que Kaito usa siempre; la geisha de noviembre de 2026 no se usa. En la página va solo su nombre, porque el círculo desproporciona la cabecera (1 de enero de 2027).
- Colores: azul marino #303D71, rojo coral #E35956, crema #F1F1E7 y negro.
- Voz: cercana, juguetona, de tú, con humor de redes. Nunca solemne.
- Los locales tienen un muro negro con neones de colores. Es la esencia de Kaito y le da color al local: por eso es la portada de la web.

## Evidence on Hand

- Instagram [@kaitosushipe](https://www.instagram.com/kaitosushipe/): identidad nueva, precios de barra libre 2026, fotos de producto, horarios de fiestas.
- Carta impresa de septiembre de 2026, leída en [un reel de la cuenta](https://www.instagram.com/reel/DdDKG9cxZgB/): de ahí salen las reglas de la barra libre, las nueve salsas de alitas y los precios de niños.
- Cartas publicadas en Rappi: [Miraflores](https://www.rappi.com.pe/restaurantes/55753-kai-to-barra-fusion) y [Surco](https://www.rappi.com.pe/restaurantes/27445-kai-to-barra-fusion).
- No hay testimonios, premios ni cifras autorizadas por el restaurante: no se inventan.

### Por confirmar con el restaurante

- Uso de las fotos, el video y el logo en la web, y los originales. El video del barco se armó con los tramos que no tienen texto encima.
- Horario de Surco (solo aparece en un directorio).
- Reglas de la barra libre: precio, niños, qué va sin límite, bebida, cobro por sobras y última hora de ingreso.
- Precios y tamaños de los barcos: la web solo invita a preguntar.
- Los 30 sabores de la barra libre: la carta impresa de setiembre de 2026 suma 21 de la carta y 9 que solo salen ahí.
- El nombre de cinco makis de la barra libre en su foto: Ceviche roll, Tartar fry, Crispy onions roll, Avocado imperial y Seiji se reconocieron por sus ingredientes.
- Precio de geishas, onigiri, ramen, poke, handrolls, postres, menú kids y cócteles, y si se piden por delivery.
- Fotos de tres salsas de alitas, cuatro makis de la barra libre y dos postres ([lista](src/assets/carta/FUENTES.md)).
- Tamaño de la advertencia «Tomar bebidas alcohólicas en exceso es dañino»: la Ley 28681 pide 10 % del área en los anuncios escritos.
- Nombres de las salsas: «salsa de anguila» y «salsa oriental».
- Si se muestran la promoción de almuerzo y las tiendas de PedidosYa y DiDi Food.

## Product Principles

1. **El producto primero.** Lo más grande y colorido de cada pantalla es comida.
2. **Japón por fuera, Perú por dentro.** Los colores son los cuatro de Kaito; el resto lo pone la comida.
3. **Todo a un toque.** Reservar y pedir siempre están a la vista.
4. **Verdad de carta.** Nombres, ingredientes y precios salen de la carta publicada.

## Accessibility

WCAG 2.2 AA. Texto en HTML, controles con teclado, objetivos táctiles de 44 px, contraste 4.5:1 en texto, alternativa quieta para quien reduce el movimiento.
