# Carta de KAI-TO: diseño

**Qué es.** Una página aparte, `/carta/`, con todo lo que ofrece el restaurante y una foto por producto siempre que exista una real.

**Para qué.** Que el cliente elija con los ojos y termine en WhatsApp, en Rappi o con una reserva. No se paga en la web.

## Qué se muestra

| Sección | Contenido | De dónde sale |
|---|---|---|
| Portada `#inicio` | Pared con 36 platos (10 en el celular) | Las fotos de las demás secciones |
| `#makis` | 22 makis en cinco familias | `makis.json`, precio de `combos.json` |
| `#combos` | 24, 36, 48 y 72 cortes, y el paso a los barcos | `combos.json` |
| `#alitas` | 9 salsas, de a 6 o de a 12 | `carta.json` |
| `#piqueos` | Sándwich furai, gyozas, ebi furai, geishas, onigiri, ramen, poke, handrolls y salsas extra | `carta.json` |
| `#bebidas` | Refrescos, cervezas, gaseosas, infusiones y cócteles | `carta.json` |
| `#postres` y `#kids` | Mochis, helado tempura, cheesecake de matcha, torta de chocolate y menú kids | `carta.json` |
| `#barra-libre` | 9 makis que solo salen ahí, con el precio de la barra | `carta.json` y `barra.json` |
| `#pedir` | WhatsApp y Rappi de cada local | `locales.json` |

La portada enlaza a `/carta/`, `/carta/#alitas` y `/carta/#barra-libre`: esos nombres no cambian.

## Cómo se usa

- **Pared.** Tocar un plato lo abre en grande. Pasar por una categoría voltea los demás.
- **Vitrina.** Los platos en grande, uno tras otro, con flechas, teclado o deslizando el dedo. El botón atrás del celular la cierra y la página queda en el último plato visto.
- **Tu pedido.** Cada precio es un botón que suma. El panel junta lo elegido, pregunta si es delivery o recojo y a qué local, y abre WhatsApp con el mensaje escrito.

## Reglas

- **Precio publicado, botón de agregar.** Lo que tiene precio de delivery se puede sumar al pedido. Lo que no lo tiene dice dónde se pide y nunca inventa una cifra. Al escribir un precio en `carta.json`, el botón aparece solo.
- **Precio del local aparte.** Las bebidas llevan el precio de la carta impresa y dicen «en el local».
- **El pedido es un mensaje.** Vive en el navegador de la persona y termina en un texto de WhatsApp al local que elija. Kaito confirma el total.
- **Foto real o ninguna.** Un producto sin foto se muestra con su nombre en grande, no con la foto de otro.
- **Sin JavaScript** se ven todos los platos y precios, y los botones llevan al WhatsApp y al Rappi de cada local.
- **Con movimiento reducido** la pared aparece ya volteada y los platos cambian sin girar.

## Formas que se consideraron

1. **Una pared con todo y debajo las secciones.** Elegida: se ve la carta entera en un segundo y se puede leer con calma después.
2. **La carta impresa, llevada a la web.** Se lee bien, pero es texto primero, lo contrario de lo que se busca.
3. **Un plato por pantalla.** Muy vistoso y lento para encontrar algo entre 50 productos. Queda como vitrina al tocar un plato.

## Fuera de alcance

Pago en línea, buscador, inventario por local y la página principal, que se trabaja aparte.
