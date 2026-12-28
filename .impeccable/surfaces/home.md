# Portada (única página)

- **Alcance:** `src/pages/index.astro` y sus componentes.
- **Modo:** Persuade. La persona decide reservar o pedir.
- **Trabajo de la página:** antojar, explicar la barra libre, reservar por WhatsApp, pedir delivery por WhatsApp o Rappi, preguntar por un barco, ubicar los locales.
- **Prueba:** 22 makis con sus ingredientes reales en 3D, fotos enteras y video del restaurante, precios vigentes.
- **Restricciones:** logo oficial y sus colores más el negro; platos sin recortes; sin compra directa; móvil primero.
- **Construcción:** code‑led (no hay generador de imágenes en la sesión).

## Direction contract

- **THESIS:** Una noche en la barra de Kaito. Te sientas y al frente está la pared de neón; sobre la tabla, un maki que después se abre delante de ti. Rechaza el sitio de sushi oscuro y elegante, la comida recortada en círculos y el carrusel de fotos con carta en PDF.
- **OWN-WORLD:** La pared negra del local con sus letreros, redibujados tubo por tubo; crema, rojo coral y azul marino del logo en campos planos que ocupan secciones enteras; letra ultra negra que se estira y se encoge como un rollo; fotos enteras, a sangre y de esquinas rectas; el corte del maki como icono de sistema.
- **STORY:** Reconoce el local por su pared. Entiende la fusión al ver un maki desenrollarse. Se antoja con platos enteros, uno tras otro. Sabe cuánto cuesta la barra libre hoy. Reserva o pide por WhatsApp, o pide por Rappi.
- **FIRST VIEWPORT:** Fondo negro cubierto de neones a sangre. Al centro, arriba, KAI‑TO en tubos celestes; debajo, «Japón por fuera. Perú por dentro.», una línea de apoyo y los botones «Reservar barra libre» y «Pedir delivery». Abajo, la tabla crema con el estado de cada local y, parado encima, el maki 3D teñido por la luz de la pared. En celular los letreros se reparten arriba del nombre y a los lados del maki.
- **FORM:** El rollo: cerrado, abierto, cortado en doce. `seed: none (pinned)`: el dueño pidió el mural, el logo, los colores y platos sin recorte.
- **FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"

## Motion thesis

- **Focal moment:** la pared se prende letrero por letrero y el maki de la tabla crece, se vuelve rollo, se desenrolla con el scroll y se corta en doce.
- **Continuity:** el mismo maki viaja de la portada al desenrollado y al visor; el campo de color cambia con el sabor.
- **Feedback:** las letras se ensanchan en lo activo; un letrero vuelve a jugar con el mouse encima; cada foto se aleja hasta mostrar el plato completo.
- **Budget:** los neones quedan fijos antes de cinco segundos; el video se detiene fuera de vista y tiene botón de pausa; un solo canvas, hasta 3 millones de píxeles en computadora y 1.7 en celular.

## Open decisions

- Originales de las fotos y del video del barco.
- Dominio y hosting.
