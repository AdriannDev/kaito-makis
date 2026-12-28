import { barraLibre } from './barra';
import { cabecera } from './cabecera';
import { horario } from './horario';
import { reserva } from './reserva';
import { videos } from './video';
import { visor } from './visor';

cabecera();
horario();
barraLibre(reserva());
videos();
const v = visor();

/** La escena 3D es un extra: con ahorro de datos, movimiento reducido o sin tarjeta gráfica quedan las imágenes fijas. */
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const thrifty = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
// ?3d la fuerza en un equipo que dibuja por software
const force = import.meta.env.DEV || new URLSearchParams(location.search).has('3d');
const able = () => {
  const gl = document.createElement('canvas').getContext('webgl2', { failIfMajorPerformanceCaveat: !force });
  if (!gl) return false;
  const info = gl.getExtension('WEBGL_debug_renderer_info');
  const card = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL)) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  return force || !/swiftshader|llvmpipe|software|basic render/i.test(card);
};
if (!calm && !thrifty && able()) {
  const start = () => {
    import('../stage/director')
      .then(({ dirigir }) => dirigir(document.querySelector('[data-stage]')!, v))
      .then((escena) => { if (import.meta.env.DEV) Object.assign(window, { escena }); })
      .catch((e) => console.warn('Sin escena 3D:', e));
  };
  if (document.readyState === 'complete') start();
  else addEventListener('load', start, { once: true });
}
