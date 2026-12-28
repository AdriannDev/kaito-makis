import { barraLibre } from './barra';
import { cabecera } from './cabecera';
import { horario } from './horario';
import { reserva } from './reserva';
import { visor } from './visor';

cabecera();
horario();
barraLibre(reserva());
const v = visor();

/** La escena 3D es un extra: sin WebGL, con ahorro de datos o con movimiento reducido quedan las imágenes fijas. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
if (!calm && !thrifty && 'WebGL2RenderingContext' in window) {
  const start = () => {
    import('../stage/director')
      .then(({ dirigir }) => dirigir(document.querySelector('[data-stage]')!, v))
      .then((escena) => { if (import.meta.env.DEV) Object.assign(window, { escena }); })
      .catch((e) => console.warn('Sin escena 3D:', e));
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}
