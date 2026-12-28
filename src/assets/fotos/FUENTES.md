# De dónde sale cada imagen

## Fotos

Todas son del propio restaurante: se tomaron de su cuenta de Instagram [@kaitosushipe](https://www.instagram.com/kaitosushipe/) el 27 de diciembre de 2026 y se recortaron para la web. No hay fotos de banco ni imágenes generadas.

**Pendiente:** que el restaurante confirme el permiso de uso y comparta los originales. Las que miden menos de 700 px de ancho son las que más ganan con el original.

| Archivo | Medida | Publicación | Dónde se usa |
|---|---|---|---|
| `alitas.jpg` | 1080 × 750 | [Cz1lNqCx-FJ](https://www.instagram.com/p/Cz1lNqCx-FJ/) | La barra |
| `gyozas.jpg` | 1040 × 662 | [C2SqWsJRe2L](https://www.instagram.com/p/C2SqWsJRe2L/) | La barra |
| `ebi-furai.jpg` | 920 × 750 | [C2NcmK6L1t4](https://www.instagram.com/p/C2NcmK6L1t4/) | La barra |
| `geishas.jpg` | 540 × 670 | [DW70XylkqZH](https://www.instagram.com/reel/DW70XylkqZH/) (reel) | La barra |
| `sandwich-furai.jpg` | 1080 × 790 | [DSJZFbvjgeJ](https://www.instagram.com/p/DSJZFbvjgeJ/) | La barra |
| `ramen.jpg` | 500 × 690 | Reel de la cuenta, sin código anotado | La barra |
| `poke.jpg` | 1080 × 750 | [C20GfjnRK5Y](https://www.instagram.com/p/C20GfjnRK5Y/) | La barra |
| `handroll.jpg` | 420 × 455 | [DgqBQdblo3N](https://www.instagram.com/p/DgqBQdblo3N/) | La barra |
| `postres.jpg` | 720 × 530 | Reel de la cuenta, sin código anotado | La barra |
| `tragos.jpg` | 540 × 615 | [C3VjeGlLkHl](https://www.instagram.com/p/C3VjeGlLkHl/) | La barra |
| `kids.jpg` | 420 × 485 | [DgqBQdblo3N](https://www.instagram.com/p/DgqBQdblo3N/) | La barra |
| `crocante.jpg` | 1080 × 1100 | [DbJwpCJCbRL](https://www.instagram.com/p/DbJwpCJCbRL/) | Carta, cevicheros |
| `hilos.jpg` | 1104 × 770 | [DBNPAXpROYj](https://www.instagram.com/p/DBNPAXpROYj/) | Carta, criollos |
| `fuego.jpg` | 540 × 750 | Reel de la cuenta, sin código anotado | Carta, gratinados |
| `kani.jpg` | 1080 × 750 | [C0R6n1QRt42](https://www.instagram.com/p/C0R6n1QRt42/) | Carta, picantes |
| `oriental.jpg` | 1080 × 750 | [DgqBQdblo3N](https://www.instagram.com/p/DgqBQdblo3N/) | Carta, frescos |
| `caja.jpg` | 1080 × 640 | [C2iJ5waR7A2](https://www.instagram.com/p/C2iJ5waR7A2/) | En casa |
| `barco.jpg` | 1080 × 1350 | [DcxGEfEFqrb](https://www.instagram.com/p/DcxGEfEFqrb/) | Barcos |
| `catering.jpg` | 540 × 750 | Reel de la cuenta, sin código anotado | Barcos |
| `neon-mesa.jpg` | 540 × 750 | [DawL-WSyFjx](https://www.instagram.com/reel/DawL-WSyFjx/) (reel) | Locales |
| `mesa.jpg` | 1080 × 1350 | [DfN9Pi5oYBd](https://www.instagram.com/p/DfN9Pi5oYBd/) | Locales |
| `trago-naranja.jpg` | 540 × 575 | [C3GNqpdxxcO](https://www.instagram.com/p/C3GNqpdxxcO/) | Locales |

En la carta, cada foto acompaña a una familia de makis. Solo la del Oriental corresponde a un sabor con nombre confirmado; las demás no llevan nombre en la página.

## Lo que no es foto

- **Logo** (`public/logo.svg`, `public/apple-touch-icon.png` y el nombre en `src/brand/paths.ts`): el vector original que usa Kaito, recibido el 28 de diciembre de 2026. Solo se aligeró la imagen de las montañas que trae dentro. `public/favicon.svg` es su emblema, sin las montañas ni el nombre, para que se distinga en la pestaña.
- **Geisha y letras 食べ放題** (`src/brand/paths.ts`): trazadas en vector a partir de lo que el restaurante publicó en noviembre de 2026.
- **Makis en 3D** (`public/cocina/`): modelados para esta web en `tools/kitchen`, a partir de los ingredientes de la carta. No reproducen una foto concreta.
- **Makis fijos** (`public/quietos/`): salen de esos mismos modelos con `tools/lab/fijas.mjs`.
- **Imagen para compartir** (`public/og.jpg`): captura de la portada con `tools/lab/og.mjs`.
- **Letras:** Anybody y Onest, ambas con licencia abierta (OFL), servidas desde la propia web.
