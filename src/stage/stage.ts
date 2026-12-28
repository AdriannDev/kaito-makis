import * as THREE from 'three';
import { fitShadow, studioEnvironment, studioLights } from './studio';

/** Encuadre: el punto (x, y, z) cae en el píxel (cx, cy) a `s` píxeles por unidad. */
export interface Shot {
  cx: number; cy: number; s: number;
  az: number; el: number;
  x: number; y: number; z: number;
  /** Inclinación del corte sobre su cara, en radianes. */
  tilt: number;
}

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function blend(a: Shot, b: Shot, t: number): Shot {
  const o = {} as Shot;
  for (const k of Object.keys(a) as (keyof Shot)[]) o[k] = mix(a[k], b[k], t);
  o.s = a.s * Math.pow(b.s / a.s, t);
  return o;
}

const FOV = 24;

export class Stage {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(FOV, 1, 1, 90);
  readonly ground: THREE.Mesh<THREE.PlaneGeometry, THREE.ShadowMaterial>;
  private readonly lights: ReturnType<typeof studioLights>;
  w = 1;
  h = 1;
  /** Cuánto manda la luz de la pared de neón sobre la del estudio, de 0 a 1. */
  night = 0;
  private ratio = 1;

  constructor(canvas: HTMLCanvasElement, private readonly small: boolean) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    r.toneMapping = THREE.NeutralToneMapping;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFShadowMap;
    this.renderer = r;
    this.relight();
    this.lights = studioLights(small ? 1024 : 2048);
    this.ground = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: 0.3 }));
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.lights.group, this.ground);
  }

  /** El entorno se calcula en la tarjeta gráfica: si el equipo la reinicia, hay que hacerlo otra vez. */
  relight() {
    this.scene.environment = studioEnvironment(this.renderer);
  }

  /** Ajusta el lienzo con un presupuesto de píxeles, no con el DPR del equipo. */
  resize(w: number, h: number, scale = 1) {
    this.w = w;
    this.h = h;
    const budget = this.small ? 1.7e6 : 3e6;
    this.ratio = Math.max(0.75, Math.min(devicePixelRatio, 2, Math.sqrt(budget / (w * h))) * scale);
    this.renderer.setPixelRatio(this.ratio);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
  }

  /** Encuadra y ajusta la sombra; `reach` es el radio de lo que se ve, en unidades. */
  frame(o: Shot, reach: number) {
    const { camera: c, w, h, lights } = this;
    const d = h / (2 * o.s * Math.tan((FOV * Math.PI) / 360));
    c.position.set(o.x + Math.sin(o.az) * Math.cos(o.el) * d, o.y + Math.sin(o.el) * d, o.z + Math.cos(o.az) * Math.cos(o.el) * d);
    c.lookAt(o.x, o.y, o.z);
    c.near = Math.max(0.5, d - 22);
    c.far = d + 40;
    c.setViewOffset(w, h, w / 2 - o.cx, h / 2 - o.cy, w, h);
    // desde arriba el arroz recibe la luz de lleno: se cierra un poco el diafragma
    this.renderer.toneMappingExposure = 1.12 - 0.17 * Math.min(1, Math.max(0, (o.el - 0.4) / 0.8));
    const { key, rim, neon } = lights;
    const n = this.night;
    this.scene.environmentIntensity = mix(0.62, 0.5, n);
    key.intensity = mix(3.3, 3, n);
    rim.intensity = mix(1.7, 0.5, n);
    neon[0].intensity = 4.2 * n;
    neon[1].intensity = 3.4 * n;
    key.target.position.set(o.x, o.y, o.z);
    key.position.set(o.x - 3.8 * 2, o.y + 6.6 * 2, o.z + 5.4 * 2);
    rim.target.position.copy(key.target.position);
    rim.position.set(o.x + 5, o.y + 3.6, o.z - 5);
    // el celeste entra por la izquierda y el magenta por la derecha, algo detrás de la pieza
    const back = (l: THREE.DirectionalLight, side: number) => {
      const a = o.az + side;
      l.target.position.copy(key.target.position);
      l.position.set(o.x + Math.sin(a) * 6, o.y + 2.2, o.z + Math.cos(a) * 6);
    };
    back(neon[0], -2.1);
    back(neon[1], 2.45);
    fitShadow(key, reach, 40);
  }

  /** Punto del mundo en píxeles de la ventana. */
  project(x: number, y: number, z: number) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: ((v.x + 1) / 2) * this.w, y: ((1 - v.y) / 2) * this.h };
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }
}
