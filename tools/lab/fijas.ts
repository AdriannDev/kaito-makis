import { makis } from '../../src/lib/makis';
import { Log } from '../../src/stage/log';
import { buildMaki } from '../../src/stage/maki';
import { T, TOP } from '../../src/stage/profile';
import { Solo } from '../../src/stage/solo';
import { Stage, type Shot } from '../../src/stage/stage';

/**
 * Imágenes fijas con el mismo motor de la web: ?q=portada | rollo | <id de maki>.
 * Las usa quien no tiene WebGL, JavaScript o prefiere menos movimiento.
 */
const RAD = Math.PI / 180;
const q = new URLSearchParams(location.search).get('q')!;
const stage = new Stage(document.querySelector('canvas')!, false);
stage.resize(innerWidth, innerHeight);
const [W, H] = [innerWidth, innerHeight];
let shot: Shot;
let reach = 3.4;
stage.ground.material.opacity = 0.3;

if (q === 'rollo') {
  const n = 12;
  const log = new Log(n, 700, true, await buildMaki('/cocina/', makis[0]));
  log.pose({ curl: 0, count: n - 1, gap: 0, leave: 0, hideFirst: false });
  stage.scene.add(log.group);
  shot = { cx: W / 2, cy: H * 0.5, s: W / 13.6, az: -90 * RAD, el: 70 * RAD, x: -2.02, y: 0, z: (-(n - 1) / 2) * T, tilt: 0 };
  reach = 8.6;
} else {
  const hero = q === 'portada';
  const solo = new Solo(1500);
  solo.dress(await buildMaki('/cocina/', hero ? makis[0] : makis.find((m) => m.id === q)!));
  solo.pose(0);
  stage.scene.add(solo.group);
  // la portada, parada sobre la barra y con la luz del neón; el tamaño calza con .quieto en Hero.astro
  if (hero) {
    stage.night = 1;
    stage.ground.material.opacity = 0.42;
  }
  shot = hero
    ? { cx: W / 2, cy: (H * 790) / 900, s: (H * 227) / 900, az: -26 * RAD, el: 9 * RAD, x: 0, y: 0, z: 0, tilt: 0 }
    : { cx: W / 2, cy: H * 0.525, s: H / 3.75, az: -28 * RAD, el: 11 * RAD, x: 0, y: TOP / 2, z: 0, tilt: 0 };
}
stage.frame(shot, reach);
stage.render();
document.title = 'listo';
