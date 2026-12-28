# Carta (`/carta/`)

- **Alcance:** `src/pages/carta.astro` y `src/components/carta/`.
- **Modo:** Persuade, con la tarea clara de una carta: encontrar, antojarse y pedir.
- **Trabajo de la página:** mostrar todo lo que sirve Kaito con su foto, decir cuánto cuesta y pasar el pedido a WhatsApp o Rappi.
- **Prueba:** 56 fotos del propio restaurante, precios publicados y la carta impresa de setiembre de 2026.
- **Restricciones:** los cuatro colores de marca; fotos rectas, sin recorte redondo; sin pago en la web; móvil primero.
- **Construcción:** code-led (no hay generador de imágenes en la sesión).

## Direction contract

- **THESIS:** La carta es la pared negra de Kaito cubierta de platos: primero se elige con los ojos y después se lee. Rechaza la carta en PDF y la lista de tarjetas iguales.
- **OWN-WORLD:** El mural de neón de sus locales, con el letrero en medio y los dibujos alrededor, hecho con comida real. Cuadrícula recta y apretada, dorsos planos en coral, marino y crema, letra que se enrolla y se desenrolla.
- **STORY:** Ve la pared entera, toca lo que se le antoja, lo mira de cerca y lo suma a su pedido. Si no se decide, la barra libre le resuelve la noche.
- **FIRST VIEWPORT:** La pared ocupa la pantalla: 36 platos en computadora y 10 en celular, sin huecos, y el letrero «La carta entra por los ojos» en el centro. Las piezas se dan vuelta en ola desde el letrero. Abajo, el riel de categorías: al pasar por una, los demás platos se voltean a su color y el letrero dice su nombre.
- **FORM:** El tablero de piezas que giran. `seed: none (unavailable)`
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Motion thesis

- **Focal moment:** la pared se voltea del color a la comida al abrir la página.
- **Continuity:** la foto tocada crece hasta la vitrina; ahí los platos pasan como en una barra giratoria.
- **Feedback:** el nombre del plato llena el letrero; el botón de precio pasa a contador.
- **Budget:** solo transformaciones; nada se mueve sin que la persona lo pida, salvo la entrada. Con movimiento reducido, la pared aparece ya volteada.

## Finish review

2026-12-28, hecha en la misma sesión porque no había otro revisor disponible. Capturas de 390, 744, 1024, 1440 y 1920 px. Se corrigió: platos cortados en tablet, dos rollos anchos sin su cubierta a la vista, un vacío bajo «Criollos y parrilleros» y botones de precio de 40 px. Queda como techo la calidad de las fotos de Rappi, de 491 a 676 px, hasta tener los originales.

## Open decisions

- Precios que el restaurante no publica: geishas, onigiri, ramen, poke, handrolls, postres, menú kids y cócteles.
- Foto de tres salsas de alitas y de cuatro makis de la barra libre.
