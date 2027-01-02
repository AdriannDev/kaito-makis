# Cambios de la segunda revisión: diseño

Fecha: 1 de enero de 2027. Ajusta la portada, el rollo y el visor después de la segunda revisión de Adrian. Donde difiera del [diseño anterior](2026-12-28-mural-platos-delivery-design.md), manda este.

## Qué se pidió

1. En la cabecera, solo las letras KAI-TO en vez del logo redondo, que desproporciona la vista.
2. En la portada, los textos sobre el mural y bien distribuidos: en el medio no se aprecia la descripción.
3. En el rollo de doce, quitar «Perú» y «Japón» de cada ingrediente e indicar que la cubierta y el relleno cambian según el maki («u otro»).
4. Juntar la pesca con su texto, para que «Nori y arroz de sushi» suba y se lea mejor.
5. Que la sección de sabores se quede en pantalla: al bajar, la siguiente la tapa muy rápido.
6. Que un maki desarmado no siga desarmado en las otras secciones.

## Qué se encontró

- La descripción de la portada mide 17px y está apretada entre el letrero, los botones y el maki, en una columna de 460px al centro de una pantalla de 1536.
- El punto 6 agrava el 2: si alguien desarma un maki y vuelve arriba, las piezas sueltas quedan encima de la descripción. La escena usa un solo maki para toda la página y nada lo arma al salir del visor.
- En una laptop de 730px de alto, «Nori y arroz de sushi» queda pegado al borde de abajo.
- El visor no tiene pausa: la hoja de los 22 makis empieza a taparlo con el primer giro de la rueda.

## Enfoques

**Portada.** (a) Agrandar el texto donde está: no hay sitio sin achicar el maki. (b) Centrar todo sobre el mural y mandar el maki a una esquina: la descripción sigue compitiendo con los letreros. (c) **Elegido:** el texto toma la mitad izquierda, grande y encima del mural; detrás de él la pared baja la luz. A la derecha quedan el letrero KAI-TO encendido y el maki, más grande. En celular se apila con el mismo criterio.

**Visor.** (a) Solo una pausa: el scroll no haría nada durante varias pantallas y parecería trabado. (b) Secuestrar la rueda: molesta y falla en celular. (c) **Elegido:** el visor se queda fijo y cada tramo de scroll muestra un maki de otra familia, cinco en total. Es scroll normal, no se intercepta nada.

**Maki desarmado.** (a) Armarlo con un aviso al salir: falla si se salta con el menú. (b) **Elegido:** el botón vuelve a «Desarmar» cuando el visor deja de estar quieto y, además, la escena solo separa las capas en la medida en que el visor está en pantalla.

## Cómo queda

- **Cabecera:** el nombre en crema y coral, alineado con el texto de la página. Igual en `/carta/`. El logo completo sigue en el ícono de la pestaña y en los datos para buscadores.
- **Portada:** titular a dos anchos, descripción de 18px en celular y de 20px o más en computadora, botones, y abajo los dos locales juntos a la izquierda para dejarle la tabla al maki. En celular el letrero KAI-TO se guarda, porque el nombre ya está en la cabecera, y el maki gana ese sitio.
- **Rollo:** «Pesca del día *o pulpo, carne, mango u otra cubierta*», «Palta *o queso crema, plátano u otro relleno*», «Langostino al panko *o lomo, trucha u otro relleno*» y «Nori y arroz de sushi». Los ejemplos salen de la carta. Todo el conjunto se centra entre la cabecera y el borde de abajo.
- **Sabores:** cinco tramos de 55 % de pantalla. Elegir un maki o desarmarlo reinicia el tramo: nadie pierde lo que eligió por mover apenas la rueda. Una línea bajo la familia muestra cuánto falta para la siguiente. Desde la lista de los 22 se llega al final de la pausa, para volver a la lista con poco scroll.

## Lo que no cambia

Las anclas que usa la carta (`/#makis`, `/#maki-<id>`, `/#barcos`, `/#reserva`), el alto de la cabecera (4.15rem), las versiones sin 3D y con movimiento reducido, y las demás secciones.
