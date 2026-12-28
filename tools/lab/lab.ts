import * as THREE from 'three';
import { Bend } from '../../src/stage/profile';
import { Rice } from '../../src/stage/rice';
import { Band, noriLoop, riceLoop } from '../../src/stage/wrap';
import { foodMaterial } from '../../src/stage/materials';
import { piece } from '../../src/stage/food';
import { fitShadow, studioEnvironment, studioLights } from '../../src/stage/studio';
import { T } from '../../src/stage/profile';
import { buildMaki } from '../../src/stage/maki';
import { makis } from '../../src/lib/makis';

const q = new URLSearchParams(location.search);
const num = (k: string, d: number) => Number(q.get(k) ?? d);
document.body.style.background = q.get('bg') ? `#${q.get('bg')}` : '#d8531f';
const canvas = document.querySelector('canvas')!;
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(num('dpr', 1));
renderer.setSize(innerWidth, innerHeight, false);
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = num('exp', 1);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.environment = studioEnvironment(renderer);
scene.environmentIntensity = num('env', 0.7);
const lights = studioLights();
scene.add(lights.group);

const slices = num('slices', 1);
const curl = num('curl', 1);
const root = new THREE.Group();
scene.add(root);
const bend = new Bend(curl);
const cuts = Array.from({ length: slices }, (_, i) => new THREE.Matrix4().makeTranslation(0, 0, (i - (slices - 1) / 2) * (T + num('gap', 0))));
const rice = new Rice(foodMaterial('rice', { color: '#fffdf8' }), { slices, perSlice: num('grains', 1100) });
const body = new Band(foodMaterial('nori', { color: '#fbf6ea' }), slices, riceLoop);
(body.mesh.material as THREE.MeshStandardMaterial).customProgramCacheKey = () => 'cuerpo';
(body.mesh.material as THREE.MeshStandardMaterial).onBeforeCompile = () => {};
(body.mesh.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
const nori = new Band(foodMaterial('nori', { color: '#18231a', side: THREE.DoubleSide }), slices, noriLoop);
if (!q.has('norice')) root.add(rice.mesh, body.mesh, nori.mesh);
rice.update(bend, cuts); body.update(bend, cuts); nori.update(bend, cuts);

const mat = foodMaterial('food');
/** pieza[:color][@alza] — alza escala el lomo para apoyarse sobre otra capa */
async function put(names: string, into: THREE.Group) {
  for (const spec of names.split(',').filter(Boolean)) {
    const [head, lift] = spec.split('@');
    const [name, color] = head.split(':');
    const parts = await piece('/cocina/', name);
    let mm: THREE.Material = mat;
    if (color) { mm = foodMaterial('food', { color: `#${color}` }); }
    for (const [, g] of parts) for (const c of cuts) {
      const m = new THREE.Mesh(g, mm);
      m.castShadow = m.receiveShadow = true;
      const k = 1 + Number(lift ?? 0) / 1.1;
      m.matrixAutoUpdate = false;
      m.matrix.copy(c).multiply(new THREE.Matrix4().makeTranslation(0, 1.32 * (1 - k), 0)).multiply(new THREE.Matrix4().makeScale(k, k, 1));
      into.add(m);
    }
  }
}
const pick = q.get('m');
const chosen = pick ? (pick === 'all' ? makis : makis.filter((m) => pick.split(',').includes(m.id))) : [];
const groups = pick ? chosen.map((m) => m.id) : q.get('g')?.split(';');
if (groups) {
  const cols = num('cols', 5), sx = num('sx', 3.1), sy = num('sy', 3.7);
  const rows = Math.ceil(groups.length / cols);
  scene.remove(root);
  for (const [i, names] of groups.entries()) {
    const holder = new THREE.Group();
    if (!q.has('norice')) for (const src of [rice.mesh, body.mesh, nori.mesh]) holder.add(src.clone());
    if (pick) for (const l of await buildMaki('/cocina/', chosen[i])) holder.add(l.group);
    else await put(names, holder);
    holder.rotation.y = -num('az', 28) * Math.PI / 180;
    holder.position.set((i % cols - (cols - 1) / 2) * sx, ((rows - 1) / 2 - Math.floor(i / cols)) * sy, 0);
    scene.add(holder);
  }
} else await put(q.get('p') ?? 'fill-ebi-palta', root);
const ground = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.ShadowMaterial({ opacity: 0.32 }));
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
if (!groups) scene.add(ground);

const cam = new THREE.PerspectiveCamera(num('fov', 26), innerWidth / innerHeight, 0.1, 100);
const az = groups ? 0 : num('az', 28) * Math.PI / 180, el = num('el', 16) * Math.PI / 180, d = num('d', 8.2);
const ty = num('ty', 1.4), tx = num('tx', 0);
cam.position.set(tx + Math.sin(az) * Math.cos(el) * d, ty + Math.sin(el) * d, Math.cos(az) * Math.cos(el) * d);
cam.lookAt(tx, ty, 0);
fitShadow(lights.key, num('sh', 3));
const t0 = performance.now();
renderer.render(scene, cam);
renderer.getContext().finish();
document.title = `listo ${renderer.info.render.triangles} tris ${(performance.now() - t0) | 0} ms`;
(window as any).ready = true;
