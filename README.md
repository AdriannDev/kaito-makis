# KAI-TO | Barra Fusión

Web de [KAI-TO](https://www.instagram.com/kaitosushipe/), barra de sushi japo-peruana en Miraflores y Surco. Abre con la pared de neón de sus locales, muestra los 22 makis en 3D y los demás platos con fotos del restaurante, explica la barra libre y arma la reserva, el pedido o la consulta por un barco para enviarlos al WhatsApp de cada local. El delivery también sale por Rappi. No vende en la web.

La carta completa tiene su propia página, `/carta/`: cada plato con su foto y su precio, y un pedido que se arma ahí mismo y sale por WhatsApp.

![Portada de la web](public/og.jpg)

## Correrla

Necesita Node 22.23 o más nuevo.

```bash
npm install
npm run dev       # http://localhost:4321
npm test          # horarios, precios, mensajes de WhatsApp y que la carta esté completa
npm run build     # revisa tipos y deja la web en dist/
npm run preview   # sirve dist/ tal como se publicará
```

En una computadora sin tarjeta gráfica la web muestra imágenes fijas en vez de la escena 3D. Para verla igual, agrega `?3d` a la dirección (en `npm run dev` ya viene activada).

## Publicarla

`dist/` son archivos estáticos: funciona en cualquier hosting, sin servidor ni base de datos. Al compilar se le pasan dos datos:

| Variable | Para qué | Ejemplo |
|---|---|---|
| `SITE_URL` | Dirección pública. Sin ella, WhatsApp y Facebook no muestran la imagen al compartir el enlace | `https://midominio.pe` |
| `BASE_PATH` | Solo si la web vive en una carpeta | `/kaito-makis` |

```bash
SITE_URL=https://midominio.pe npm run build
```

La franja de precios y el «abierto ahora» se calculan en el navegador con la hora de Lima, así que no hace falta volver a publicar cada día.

## Cambiar el contenido

Todo lo que cambia seguido está en `src/data`. Después de editar, `npm test` avisa si algo quedó incompleto.

| Quiero cambiar… | Archivo |
|---|---|
| Precio de la barra libre, duración, precio de niños, última entrada y cobro por sobras | `barra.json` |
| Precio de los 12 cortes y de los combos | `combos.json` |
| Horarios, teléfonos, direcciones y enlaces de Rappi | `locales.json` |
| Días con horario especial o cerrados | `fiestas.json` |
| Salsas y precios de las alitas | `alitas.json` |
| Gyozas, ramen, postres, tragos y demás platos | `platos.json`. Cada grupo es una fila de la página |
| Makis: nombre, ingredientes, familia y color | `makis.json` |
| Carta completa: alitas por salsa, piqueos, bebidas, postres, menú kids y makis de la barra libre | `carta.json` |
| Fotos de la carta | `src/assets/carta/<id>.webp`, y su descripción en `carta-fotos.json` |
| Lo que dicen los mensajes de WhatsApp | `src/lib/whatsapp.ts` |
| Lugar de cada letrero en la pared de neón | `src/brand/muro.ts` |

**Fotos.** Van en `src/assets/fotos` y se nombran sin `.jpg` en el campo `photo`; en `alt` se describe lo que se ve. Se muestran enteras, en su propia proporción, y la fila se acomoda sola: no hace falta recortarlas. Lo ideal es que midan 1400 px de ancho o más. Si el nombre no existe, la web no compila y dice cuál falta.

**Video de los barcos.** Son dos archivos del mismo video en `public/video`: `barco-av1.mp4`, más liviano, y `barco.mp4` para los equipos que no lo leen. Va sin sonido, vertical y de menos de diez segundos. Para cambiarlo:

```bash
ffmpeg -i original.mp4 -an -vf "scale=720:-2,fps=30,format=yuv420p" -c:v libsvtav1 -crf 38 -movflags +faststart public/video/barco-av1.mp4
ffmpeg -i original.mp4 -an -vf "scale=720:-2,fps=30,format=yuv420p" -c:v libx264 -crf 25 -preset slow -movflags +faststart public/video/barco.mp4
```

Su primer cuadro va en `src/assets/fotos/barco-video.jpg`: es lo que se ve mientras carga.

**Fiestas.** `fiestas.json` llega hasta el 1 de enero de 2027: hay que agregar las fechas siguientes cuando el restaurante las anuncie. Cada una lleva `"closed": true` si no abren o `"close": "18:30"` si cierran antes:

```json
"2027-12-24": { "close": "18:30", "label": "Nochebuena" }
```

Los feriados nacionales, que cobran precio de fin de semana, no van ahí: se calculan solos en `src/lib/lima.ts`, Semana Santa incluida.

### La carta

Los makis, su precio y los combos salen de `makis.json` y `combos.json`. Un cambio ahí se ve en la portada y en la carta. Lo demás está en `carta.json`:

- **Precio.** Si el plato lleva `"price": 18`, sale con un botón que lo suma al pedido. Si todavía no tiene precio, lleva `"donde": "En el local"` y se lee eso en su lugar. Uno de los dos, nunca ambos.
- **Foto.** El nombre del archivo es el `id` del plato (en las alitas, `alitas-<id>`). Un plato sin foto sale con su nombre en grande, y la foto aparece sola cuando el archivo existe. La lista de lo que falta está en [FUENTES.md](src/assets/carta/FUENTES.md).
- **Encuadre.** Si el recorte corta el plato, `"focus": "50% 30%"` en `carta-fotos.json` mueve lo que se ve: primero a lo ancho, después a lo alto.
- **Alitas.** `tamanos` acepta hasta tres tamaños. `hot` va de 0 a 3 ajíes.

El pedido se guarda en el navegador de cada persona, no en un servidor. Los nombres y precios se leen siempre de la carta publicada.

### Agregar un maki

1. Copia uno parecido en `src/data/makis.json`. `inside` y `outside` son los textos de la carta; `fill`, `cover`, `sauce`, `toppers` y `skin` eligen las piezas 3D de `public/cocina`.
2. `python tools/type/fit.py` calcula el ancho de letra para que el nombre llene la pantalla.
3. Con `npm run lab` abierto en otra terminal, `node tools/lab/fijas.mjs <id>` genera sus imágenes fijas. Si falta Playwright, el mismo comando dice cómo instalarlo.
4. Guarda su foto en `src/assets/carta/<id>.webp` y descríbela en `src/data/carta-fotos.json`.
5. `npm test` confirma que no falta nada.

Al bajar por el visor pasa un maki de cada familia. Cuál representa a cada una se elige con `pasa`, en `src/lib/makis.ts`.

Si el maki lleva un ingrediente que todavía no existe en 3D, se modela en `tools/kitchen` y se empaqueta con `npm run cocina`. Los pasos 2 y este usan Python 3.13 con `pip install -r tools/requirements.txt`.

## Cómo está hecha

- **[Astro](https://astro.build)** genera el HTML con todo el contenido. La carta, los precios y los botones funcionan sin 3D; sin JavaScript, la reserva pasa a ser un enlace directo a WhatsApp.
- **La pared de neón** es dibujo vectorial: los trazos de cada letrero están en `src/brand/neon.ts` y su resplandor se genera al compilar.
- **[three.js](https://threejs.org)** dibuja un solo maki que acompaña el scroll. Se carga después de la página, baja la calidad si el equipo no llega y no arranca con ahorro de datos, movimiento reducido o sin tarjeta gráfica.
- **Sin cookies, sin analítica y sin servicios de terceros.** Lo que se escribe en la reserva solo viaja dentro del mensaje de WhatsApp.

```
src/brand       logo, olas y letreros de neón
src/data        carta, precios, locales y fechas
src/lib         reglas del negocio, sin pantalla: horarios, barra libre, WhatsApp
src/components  una sección por archivo; las de la carta, en src/components/carta
src/scripts     interacción de cada sección
src/stage       escena 3D: arroz, alga, rollo, luces y cámara
tools/kitchen   modelado de ingredientes en Python
tools/lab       banco de pruebas 3D, imágenes fijas e imagen para compartir
tests           pruebas de src/lib, de los datos y del 3D
```

## Documentos

- [PRODUCT.md](PRODUCT.md): para quién es, qué debe lograr y qué falta confirmar con el restaurante.
- [DESIGN.md](DESIGN.md): colores, letra, formas, componentes y reglas de diseño.
- [Diseño de la web](docs/superpowers/specs/2026-12-27-web-kaito-design.md), con su [plan de trabajo](docs/superpowers/plans/2026-12-27-web-kaito.md), los [cambios de la primera revisión](docs/superpowers/specs/2026-12-28-mural-platos-delivery-design.md) y el [diseño de la carta](docs/superpowers/specs/2026-12-28-carta-design.md).
- Origen de las fotos: [portada y recursos](src/assets/fotos/FUENTES.md) y [carta](src/assets/carta/FUENTES.md).
