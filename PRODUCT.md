<!-- impeccable:product-schema 1 -->
# KAI‑TO | Barra Fusión

## Platform

web

## Stack

Delegado al desarrollo. Sitio estático con Astro 7 + TypeScript y una escena 3D propia en three.js. Sin backend: las reservas salen por WhatsApp y los pedidos por Rappi.

## Users

- **Quien organiza el plan** (18 a 35 años, Lima, llega desde Instagram o TikTok, casi siempre con el celular en la mano). Quiere saber en segundos qué se come, cuánto cuesta la barra libre, si hay sitio y dónde queda.
- **Quien se antoja en casa.** Vio un maki en un reel y quiere pedirlo.
- **Quien celebra** (cumpleaños, oficina, evento). Busca un barco de makis o catering.

(Los tres perfiles se infieren de sus redes y de su carta. El restaurante no ha compartido datos de clientes.)

## Product Purpose

Mostrar lo que se come en Kaito de una forma que abra el apetito y convertir esas ganas en una reserva de barra libre o en un pedido por Rappi. La web no vende directamente por ahora.

## Positioning

Barra de sushi japo‑peruana en Lima con dos locales (Miraflores y Surco). Cada maki parte de técnica japonesa y termina en sabor peruano: acevichado, carretillero, a lo pobre, parrillero, huancaíno. Todos salen en 12 cortes, y la barra libre deja probarlos sin elegir uno solo.

## Operating Context

- Tráfico principal: navegador interno de Instagram en Android de gama media.
- Contenido que cambia a menudo: precios, promociones, horarios de fiestas y makis nuevos. Por eso vive en archivos de datos (`src/data`) y no en el código de las páginas.

## Capabilities and Constraints

- Debe mostrar todas las categorías: makis (lo principal), alitas, gyozas, sándwich furai, ebi furai, geishas, ramen, poke, handroll, onigiri, postres, tragos, barcos.
- Debe incluir los detalles para reservar barra libre y la salida hacia Rappi.
- Sin compra directa en la web, al menos por ahora.
- El 3D acompaña y no bloquea: la carta, los precios y los botones funcionan sin WebGL y con `prefers-reduced-motion`.

## Brand Commitments

- Nombre: **KAI‑TO**, con guion. Barra Fusión / Fusion Sushi Bar. Kana: かいと. Lema en el logo: 食べ放題 (come todo lo que quieras).
- Identidad renovada en noviembre de 2026: negro y crema, geisha en xilografía que sostiene un maki con palitos, logotipo ultra pesado.
- Voz: cercana, juguetona, de tú, con humor de redes. Nunca solemne.
- Los locales tienen un muro negro con neones de colores: el color vive sobre negro.

## Evidence on Hand

- Instagram [@kaitosushipe](https://www.instagram.com/kaitosushipe/): identidad nueva, precios de barra libre 2026, fotos de producto, horarios de fiestas.
- Cartas publicadas en Rappi: [Miraflores](https://www.rappi.com.pe/restaurantes/55753-kai-to-barra-fusion) y [Surco](https://www.rappi.com.pe/restaurantes/27445-kai-to-barra-fusion).
- No hay testimonios, premios ni cifras autorizadas por el restaurante: no se inventan.

### Por confirmar con el restaurante

- Uso de las fotos y del logo, y los archivos originales de ambos.
- Horario de Surco (solo aparece en un directorio).
- Precio de la barra libre, cobro por sobras y última hora de ingreso.
- Los 30 sabores que anuncia la barra libre: la carta publicada trae 22.
- Nombres de las salsas: «salsa de anguila» y «salsa oriental».
- Si se muestran la promoción de almuerzo y las tiendas de PedidosYa y DiDi Food.

## Product Principles

1. **El producto primero.** Lo más grande y colorido de cada pantalla es comida.
2. **Japón por fuera, Perú por dentro.** Lo exterior es negro y crema; el color aparece cuando algo se abre.
3. **Todo a un toque.** Reservar y pedir siempre están a la vista.
4. **Verdad de carta.** Nombres, ingredientes y precios salen de la carta publicada.

## Accessibility

WCAG 2.2 AA. Texto en HTML, controles con teclado, objetivos táctiles de 44 px, contraste 4.5:1 en texto, alternativa quieta para quien reduce el movimiento.
