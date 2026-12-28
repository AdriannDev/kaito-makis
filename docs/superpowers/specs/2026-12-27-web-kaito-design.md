# Web de KAI‑TO: diseño

Fecha: 27 de diciembre de 2026. Acompaña a [PRODUCT.md](../../../PRODUCT.md) (qué y para quién) y al [brief de la portada](../../../.impeccable/surfaces/home.md) (dirección visual).

> La portada, los platos, la barra libre, el delivery y los barcos cambiaron en la [primera revisión](2026-12-28-mural-platos-delivery-design.md), del 28 de diciembre.

## Intención

Una web de una sola página que antoje. Quien entra ve un maki real en 3D, entiende la fusión cuando ese maki se desenrolla, recorre todos los sabores y termina reservando la barra libre por WhatsApp o pidiendo por Rappi.

**Metas:** producto visible en todo momento; todas las categorías; barra libre explicada con precio, reglas y reserva; Rappi a un toque; dos locales con horario y estado actual.

**No es:** tienda en línea, blog, panel de administración ni reserva con confirmación automática.

**Sería un fracaso si:** el 3D tarda, se traba en un celular medio, o tapa la carta y los precios.

## Caminos considerados

| Camino | A favor | En contra |
|---|---|---|
| **A. Escena 3D en vivo con three.js** (elegido) | El maki se gira, se desarma y cambia de sabor; pesa poco; un solo sistema para 22 sabores | Exige modelar bien la comida y cuidar el rendimiento |
| B. Secuencia de imágenes prerenderizadas | Aspecto casi fotográfico | Decenas de MB, sin interacción, cada maki nuevo obliga a volver a renderizar |
| C. Solo fotos con animación CSS | Rápido y liviano | No cumple el pedido de 3D y se parece a cualquier restaurante |

Se combina A con las fotos del restaurante en las categorías que no son makis.

## Estructura

1. **Portada.** Geisha de la marca en línea gigante, maki 3D en sus palitos, titular, dos botones.
2. **Desenrolla.** Tramo fijo guiado por scroll: el corte se vuelve rollo, se abre, separa sus capas con nombre y origen (Japón o Perú), se cierra y se corta en doce.
3. **Makis.** Visor 3D de un sabor a la vez sobre un campo de color; arrastrar gira; «Desarmar» separa las capas con etiquetas; selector con iconos del corte. Debajo, la lista completa por familias en HTML.
4. **La barra.** El resto de categorías con fotos reales, como cortes de un rollo: todas se ven a la vez y la activa se abre.
5. **Barra libre.** Precio por día, qué incluye, reglas y calculadora «¿Le ganas a la barra?».
6. **Reserva.** Formulario que arma una comanda y la envía por WhatsApp al local elegido.
7. **En casa.** Combos y enlaces a Rappi por local.
8. **Barcos y eventos.** Foto grande y contacto.
9. **Locales.** Dirección, mapa, horario, «abierto ahora» en hora de Lima, excepciones de fiestas.

Siempre a la vista: «Reservar» en la cabecera y, en móvil, una barra inferior con «Reservar» y «Rappi».

## Reglas

- **Precio de barra libre:** lunes a jueves S/ 65; viernes, sábado, domingo y feriados S/ 69. La reserva y la calculadora usan la fecha elegida.
- **Feriados nacionales:** 1 ene, Jueves y Viernes Santo, 1 may, 7 jun, 29 jun, 23 jul, 28 y 29 jul, 6 ago, 30 ago, 8 oct, 1 nov, 8 dic, 9 dic, 25 dic.
- **Horario:** Miraflores lun a sáb 12:30–22:30, dom 12:30–21:30. Surco lun a sáb 12:30–22:00, dom 12:30–21:00. Excepciones: 24 dic hasta 18:30, 25 dic cerrado, 31 dic hasta 19:30, 1 ene cerrado.
- **Calculadora:** makis a la carta a S/ 28 los 12 cortes (S/ 2.33 por corte); alitas S/ 20.90 y gyozas S/ 20.90 cada 6; sándwich furai S/ 29.90.
- **Reserva:** nombre, local, fecha desde hoy, hora dentro del horario de ese día, de 1 a 40 personas. El mensaje sale legible, sin emojis y sin datos en la URL de la propia web.
- **Sin inventos:** nada de reseñas, premios ni cifras que el restaurante no publicó.

## 3D

- Un canvas transparente fijo entre los campos de color y el texto. En vertical, el maki de la portada pasa por delante del titular. Se apaga fuera de vista y con la pestaña oculta.
- El maki sigue el corte real de Kaito: arco alto de base plana, arroz por fuera, línea fina de nori, palta arriba y langostino abajo.
- Arroz con granos instanciados y una función de enrollado única para arroz, nori y rellenos.
- Rellenos, coberturas, salsas y toppings se modelan en Python (`tools/kitchen`) y viajan en GLB comprimido. Un sabor nuevo se arma en `makis.json` combinando piezas.
- Calidad según el equipo: menos granos y sombras más chicas en móvil; la resolución se fija por cantidad de píxeles (3 millones en computadora, 1.7 en celular) y no por el DPR; baja sola si caen los cuadros.
- Sin tarjeta gráfica, con ahorro de datos o con movimiento reducido: imágenes fijas del mismo maki y cambios sin desplazamiento.

## Calidad

Pruebas unitarias para horario, precio por fecha, calculadora y mensaje de WhatsApp. Revisión visual en 390, 768, 1280 y 1920 px, con teclado, sin JavaScript, sin WebGL y con movimiento reducido. Presupuesto: HTML + CSS + fuentes por debajo de 200 KB antes del 3D; el 3D se carga después del primer pintado.

## Queda a criterio del desarrollo

Curvas de animación, cantidad de granos, encuadres, textos secundarios y orden fino dentro de cada sección.
