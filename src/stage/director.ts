import * as THREE from 'three';
import { families, makis, type Maki } from '../lib/makis';
import { labelLayers } from '../lib/labels';
import { ruta } from '../lib/ruta';
import type { Cambio } from '../scripts/visor';
import { Log } from './log';
import { buildMaki, type Layer } from './maki';
import { Pace } from './pace';
import { T, TOP } from './profile';
import { Solo } from './solo';
import { blend, mix, Stage, type Shot } from './stage';

const BASE = ruta('cocina/');
/** Milisegundos que el maki se sigue meciendo cuando ya nadie toca nada. */
const REST = 3500;
/** Cuánto del visor tiene que estar en pantalla para mostrar el maki elegido y no el de la portada. */
const IN = 0.4;
const RAD = Math.PI / 180;
const TAU = 2 * Math.PI;
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const seg = (p: number, a: number, b: number) => clamp((p - a) / (b - a));
const ease = (t: number) => t * t * (3 - 2 * t);
const soft = (p: number, a: number, b: number) => ease(seg(p, a, b));
const out = (t: number) => 1 - Math.pow(1 - t, 4);
/** Visible entre a y d, con entrada a-b y salida c-d. */
const pulse = (p: number, a: number, b: number, c: number, d: number) => soft(p, a, b) * (1 - soft(p, c, d));

/** La página crece con la escena y se acorta sin ella: quien ya bajó sigue viendo lo mismo. */
function settle(on: boolean) {
  const here = [...document.querySelectorAll<HTMLElement>('main > section')].find((s) => s.getBoundingClientRect().bottom > innerHeight / 2);
  const before = here?.getBoundingClientRect().top ?? 0;
  document.documentElement.classList.toggle('js-3d', on);
  if (!here || here.id === 'inicio') return;
  const now = here.getBoundingClientRect();
  // en el rollo, el punto en que está abierto: lo mismo que muestra la imagen fija
  const to = here.id === 'rollo' ? now.top + (on ? 0.56 * (now.height - innerHeight) : 0) : now.top - before;
  scrollBy({ top: to, behavior: 'instant' });
}

export interface Escena {
  root: HTMLElement;
  current: () => Maki;
}

/**
 * Lleva una sola cámara por la página: el maki de los palitos se vuelve rollo,
 * se abre con el scroll, se corta en doce y uno de los cortes pasa al visor.
 */
export async function dirigir(canvas: HTMLCanvasElement, visor: Escena) {
  const $ = <E extends HTMLElement>(s: string) => document.querySelector<E>(s)!;
  const grip = $('[data-grip]');
  const wall = $('[data-muro]');
  const roll = $('[data-rollo]');
  const plate = $('[data-plato]');
  const front = $('[data-frente]');
  const header = $('[data-top]');
  const keys = $('[data-mandos]');
  const after = $('#carta');
  const tint = $('[data-field] i');
  const lines = [...document.querySelectorAll<HTMLElement>('[data-capa]')];
  const says = [...document.querySelectorAll<HTMLElement>('[data-frase]')];
  const tags = $<HTMLUListElement>('[data-rotulos]');
  const hold = $<HTMLButtonElement>('[data-giro]');

  const small = innerWidth < 832 || matchMedia('(pointer: coarse)').matches;
  const stage = new Stage(canvas, small);
  const solo = new Solo(small ? 900 : 1300);
  stage.scene.add(solo.group);

  const hero = makis[0];
  const pantry = new Map<string, Promise<Layer[]>>();
  const cook = (m: Maki) => {
    let p = pantry.get(m.id);
    if (!p) {
      pantry.set(m.id, (p = buildMaki(BASE, m)));
      p.catch(() => pantry.delete(m.id));
    }
    return p;
  };
  const heroLayers = await cook(hero);
  solo.dress(heroLayers);

  let log: Log | null = null;
  const makeLog = () => {
    if (log) return log;
    log = new Log(small ? 8 : 12, small ? 430 : 620, !small, heroLayers);
    stage.scene.add(log.group);
    return log;
  };

  // --- Estado del visor -------------------------------------------------
  let worn = hero;
  let wanted = visor.current();
  /** El último que se pidió: si falla la red no se insiste en cada cuadro. */
  let asked = '';
  let swap = 1;
  let swapDir = 1;
  let next: { maki: Maki; layers: Layer[] } | null = null;
  let apart = 0;
  let apartTo = 0;
  let spin = 0;
  let spinTo = 0;
  let nod = 0;
  let nodTo = 0;
  let labels: { li: HTMLLIElement; layer: Layer; odd: boolean }[] = [];

  const relabel = () => {
    let hats = 0;
    labels = labelLayers(worn, solo.layers).map(({ layer, name }) => {
      const li = document.createElement('li');
      li.textContent = name;
      return { li, layer, odd: layer.role !== 'fill' && hats++ % 2 === 0 };
    });
    tags.replaceChildren(...labels.map((l) => l.li));
  };
  relabel();
  const dress = (maki: Maki, layers: Layer[]) => {
    solo.dress(layers);
    worn = maki;
    next = null;
    relabel();
  };

  const turnTo = (maki: Maki, layers: Layer[], dir: number) => {
    next = { maki, layers };
    swapDir = dir;
    swap = 0;
    wake();
  };
  const change = async (m: Maki, dir: number) => {
    wanted = m;
    // fuera del visor la escena usa el maki de la portada: el elegido se pone al llegar
    if (c <= IN) return;
    asked = m.id;
    // el nuevo se presenta de frente, aunque el anterior haya quedado girado
    spinTo = TAU * Math.round(spinTo / TAU);
    try {
      const layers = await cook(m);
      if (wanted === m && c > IN) turnTo(m, layers, dir);
    } catch {
      /* sin red: se queda el maki anterior y la ficha igual cambia */
    }
  };
  visor.root.addEventListener('maki', (e) => {
    const { maki, dir } = (e as CustomEvent<Cambio>).detail;
    void change(maki, dir);
  });
  visor.root.addEventListener('desarmar', (e) => {
    apartTo = (e as CustomEvent<boolean>).detail ? 1 : 0;
    wake();
  });

  // --- Girar con el dedo, el mouse o las flechas ------------------------
  let grab: { x: number; y: number; from: number } | null = null;
  hold.addEventListener('pointerdown', (e) => {
    grab = { x: e.clientX, y: e.clientY, from: spinTo };
    hold.setPointerCapture(e.pointerId);
  });
  hold.addEventListener('pointermove', (e) => {
    if (!grab) return;
    spinTo = grab.from + (e.clientX - grab.x) * 0.011;
    nodTo = Math.max(-0.28, Math.min(0.5, (e.clientY - grab.y) * 0.004));
    wake();
  });
  const drop = () => {
    grab = null;
    nodTo = 0;
  };
  hold.addEventListener('pointerup', drop);
  hold.addEventListener('pointercancel', drop);
  hold.addEventListener('keydown', (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    spinTo += d * 0.5;
    wake();
  });

  // --- Puntero en la portada: gira el maki y, detrás, la pared se corre un poco ---
  let lean = 0;
  let leanTo = 0;
  let inHero = true;
  if (matchMedia('(hover: hover)').matches) {
    addEventListener('pointermove', (e) => {
      leanTo = (e.clientX / innerWidth - 0.5) * 0.5;
      if (inHero) wake();
    }, { passive: true });
  }

  // --- Se mece solo unos segundos después de cada gesto; luego queda quieto y no se dibuja más ---
  let stir = performance.now();
  let breath = 0;

  // --- Encuadres --------------------------------------------------------
  const N = small ? 8 : 12;
  const middle = (-(N - 1) / 2) * T;
  const W = () => stage.w;
  const H = () => stage.h;
  const tall = () => H() >= W();

  const shots = {
    // parado sobre la barra: el centro de su base cae en el borde de abajo de la caja
    hero(): Shot {
      const r = grip.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.bottom, s: Math.min(r.height / (TOP * 1.08), r.width / 3.2), az: -26 * RAD, el: 9 * RAD, x: 0, y: 0, z: 0, tilt: 0 };
    },
    face(): Shot {
      const s = Math.min(H() * 0.6, W() * 0.72) / 3;
      return { cx: W() * (tall() ? 0.5 : 0.62), cy: H() * 0.56, s, az: -30 * RAD, el: 12 * RAD, x: 0, y: TOP / 2, z: 0, tilt: 0 };
    },
    side(gap = 0): Shot {
      const k = T / (T + gap);
      const s = tall() ? H() * 0.115 : Math.min((W() * 0.86) / (N * T), H() * 0.146) * k;
      return { cx: W() / 2, cy: H() * (tall() ? 0.52 : 0.62), s, az: -90 * RAD, el: 21 * RAD, x: 0, y: TOP / 2, z: middle / k, tilt: 0 };
    },
    flat(): Shot {
      const bar = tall() ? 0 : 76;
      const s = tall() ? (H() * 0.8) / 9.1 : Math.min((W() * 0.86) / (N * T), (H() - bar) / 10);
      return { cx: W() / 2, cy: tall() ? H() * 0.535 : (H() + bar) / 2, s, az: -90 * RAD, el: 70 * RAD, x: -2.6, y: 0, z: middle, tilt: 0 };
    },
    plate(): Shot {
      const r = plate.getBoundingClientRect();
      const s = Math.min(r.height / 3.45, r.width / 2.5);
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, s, az: -28 * RAD, el: 11 * RAD, x: 0, y: TOP / 2, z: 0, tilt: 0 };
    },
    open(): Shot {
      const r = plate.getBoundingClientRect();
      const s = Math.min((r.height * 1.04) / (solo.height + 0.35), r.width / 4.2);
      return { cx: r.left + r.width * (tall() ? 0.38 : 0.5), cy: r.top + r.height * 0.48, s, az: -36 * RAD, el: 12 * RAD, x: 0, y: solo.height / 2 - 0.12, z: 0.55, tilt: 0 };
    },
  };

  // --- Un cuadro --------------------------------------------------------
  let p = -1;
  let a = 0;
  let c = 0;
  let last = 0;
  let color = '';
  const paintField = (v: string) => {
    if (v !== color) tint.style.setProperty('--c', (color = v));
  };

  const draw = (now: number) => {
    const dt = Math.min(0.05, Math.max(0, now - last) / 1000 || 0.016);
    last = now;
    const h = H();
    const top = roll.getBoundingClientRect();
    const see = visor.root.getBoundingClientRect();
    const near = 1 - Math.exp(-dt * 11);
    const rawA = clamp(1 - top.top / h);
    const rawP = clamp(-top.top / (top.height - h));
    const rawC = clamp(1 - see.top / h);
    if (p < 0) [a, p, c] = [rawA, rawP, rawC];
    a += (rawA - a) * near;
    p += (rawP - p) * near;
    c += (rawC - c) * near;
    const moving = Math.abs(rawA - a) + Math.abs(rawP - p) + Math.abs(rawC - c) > 0.0004;

    inHero = a < 0.999 && p < 0.001;
    const inVisor = c > 0.001;
    const inRoll = !inVisor && p > 0.001;
    apart += (apartTo - apart) * (1 - Math.exp(-dt * 7));
    if (Math.abs(apartTo - apart) < 0.001) apart = apartTo;
    // las capas solo se separan dentro del visor: al salir se juntan, aunque se salga de un salto
    const loose = apart * soft(c, 0.5, 1);

    // Guion del rollo
    const count = soft(p, 0.05, 0.19) * (N - 1);
    const open = soft(p, 0.25, 0.46) * (1 - soft(p, 0.69, 0.81));
    const gap = soft(p, 0.83, 0.88) * 0.34;
    const leave = seg(p, 0.89, 0.96);
    const curl = 1 - open;
    const useLog = p > 0.049 && p < 0.965;
    const hideFirst = curl > 0.995;

    let shot: Shot;
    let reach = 3.4;
    if (inVisor || p >= 0.965) {
      const back = soft(p, 0.9, 1);
      const from = blend(shots.side(gap), shots.face(), back);
      shot = blend(from, blend(shots.plate(), shots.open(), ease(loose)), ease(c));
      if (loose > 0) reach = mix(3.4, 6.5, loose);
    } else if (p > 0.001) {
      const s1 = blend(shots.face(), shots.side(gap), soft(p, 0.05, 0.21));
      const s2 = blend(s1, shots.flat(), soft(p, 0.24, 0.42) * (1 - soft(p, 0.71, 0.83)));
      shot = blend(s2, shots.face(), soft(p, 0.9, 1));
      reach = mix(3.4, small ? 6.5 : 8.6, seg(p, 0.05, 0.2) * (1 - seg(p, 0.96, 1)));
    } else {
      shot = blend(shots.hero(), shots.face(), ease(a));
    }

    // Maki suelto
    const free = inVisor ? c : 0;
    if (c <= IN) {
      asked = '';
      if (next && next.maki.id !== hero.id) next = null;
      if (worn.id !== hero.id && !next) {
        if (inVisor) turnTo(hero, heroLayers, -1);
        else dress(hero, heroLayers);
      }
    } else if (worn.id !== wanted.id && asked !== wanted.id) void change(wanted, 1);

    let land = 1;
    let whirl = 0;
    if (swap < 1) {
      swap = Math.min(1, swap + dt / 0.95);
      whirl = swapDir * TAU * out(swap);
      if (next && swap > 0.14) dress(next.maki, next.layers);
      land = next ? 1 : seg(swap, 0.16, 1);
    }
    spin += (spinTo - spin) * (1 - Math.exp(-dt * 10));
    nod += (nodTo - nod) * (1 - Math.exp(-dt * 8));
    lean += (leanTo - lean) * (1 - Math.exp(-dt * 4));

    const posing = inHero || free > 0.5;
    const rested = now - stir > REST;
    breath += ((rested ? 0 : 1) - breath) * (1 - Math.exp(-dt * 2.5));
    const sway = posing ? Math.sin(now / 1500) * breath : 0;
    const still = 1 - ease(a);
    solo.pose(loose, land);
    if (inHero) wall.style.transform = `translate3d(${(-36 * lean).toFixed(1)}px, 0, 0)`;
    solo.turn.rotation.y = whirl + spin * free + sway * (0.13 * still + 0.09 * free * (1 - loose)) + lean * still;
    solo.group.rotation.set(nod * free, 0, shot.tilt);
    solo.group.visible = !useLog || hideFirst;
    // Hace sombra sobre la barra, el rollo abierto y el campo del visor; entre uno y otro no hay mesa.
    stage.ground.material.opacity = Math.max(0.42 * (1 - soft(a, 0, 0.3)), 0.3 * soft(p, 0.2, 0.3), 0.3 * free);
    stage.night = still;

    if (useLog) {
      const l = makeLog();
      l.group.visible = true;
      l.pose({ curl, count, gap, leave, hideFirst });
    } else if (log) log.group.visible = false;

    stage.frame(shot, reach);
    stage.render();

    // Campo de color: sale de atrás del rollo cuando se abre, lo sigue hacia abajo y se queda
    const line = useLog && log ? clamp(stage.project(log.bend.bodyX - 0.7, 0, middle).y / h) * 100 : 100;
    const above = inVisor ? 0 : line * (1 - soft(p, 0.25, 0.3));
    const below = inVisor ? 0 : (100 - line) * (1 - soft(p, 0.46, 0.5));
    tint.style.clipPath = `inset(${above.toFixed(2)}% 0 ${below.toFixed(2)}% 0)`;
    paintField(inVisor && c > 0.35 ? visor.root.style.getPropertyValue('--c') : `var(--${hero.field})`);

    // Letras del rollo
    says[0].style.setProperty('--o', pulse(p, 0.03, 0.08, 0.2, 0.26).toFixed(3));
    says[1].style.setProperty('--o', pulse(p, 0.84, 0.9, 0.985, 1).toFixed(3));
    if (inRoll) {
      const spots = [-0.5, -2.76, -5.6, -6.7];
      const bodyX = log?.bend.bodyX ?? 0;
      const left = -(N - 0.5) * T;
      lines.forEach((el, i) => {
        // cada nombre queda a la vista cuando el rollo ya le pasó por encima
        const shown = i > 1 ? soft(p, 0.41 + i * 0.012, 0.45 + i * 0.012) : soft(-bodyX, 1.5 - spots[i], 2.6 - spots[i]);
        const o = shown * (1 - soft(p, 0.67, 0.71));
        el.style.setProperty('--o', o.toFixed(3));
        if (o > 0) {
          const up = i === 3 ? 0 : 0.29;
          const at = stage.project(spots[i], up, left);
          const end = stage.project(spots[i], up, 0.5 * T);
          el.style.setProperty('--y', `${at.y.toFixed(1)}px`);
          el.style.setProperty('--x', `${Math.max(20, at.x + 14).toFixed(1)}px`);
          el.style.setProperty('--r', `${Math.max(20, W() - end.x + 14).toFixed(1)}px`);
        }
      });
    }

    // Rótulos del maki desarmado
    if (loose > 0.02 || labels[0]?.li.classList.contains('on')) place(loose);

    const busy = moving || swap < 1 || apart !== apartTo || Math.abs(spinTo - spin) + Math.abs(nodTo - nod) + Math.abs(leanTo - lean) * still > 0.001;
    return { busy, alive: posing && (!rested || breath > 0.01) };
  };

  const box = new THREE.Box3();
  const spot = new THREE.Vector3();
  const place = (k: number) => {
    const r = plate.getBoundingClientRect();
    const host = front.getBoundingClientRect();
    const panel = keys.getBoundingClientRect();
    const show = k > 0.86;
    // El relleno sale hacia la derecha y lo de encima se reparte; en vertical todo va a la derecha.
    const narrow = tall();
    const air = narrow ? 0 : 48;
    for (const side of [false, true]) {
      const list = labels
        .filter((l) => (narrow || !l.odd) === side)
        .map((l) => {
          box.setFromObject(l.layer.group);
          box.getCenter(spot);
          const mid = stage.project(spot.x, spot.y, spot.z);
          const rim = stage.project(side ? box.max.x : box.min.x, spot.y, l.layer.role === 'fill' ? box.max.z : 0);
          const w = l.li.offsetWidth;
          const lh = l.li.offsetHeight;
          // al borde del plato; si hay sitio al lado, sin taparle nada a la pieza
          const right = Math.min(narrow ? r.right : Math.max(r.right + air, rim.x + 16 + w), innerWidth - 12);
          const left = Math.max(narrow ? r.left : Math.min(r.left - air, rim.x - 16 - w), 12);
          return { li: l.li, w, lh, px: mix(mid.x, rim.x, 0.8), py: mid.y, x: side ? right - w : left, y: mid.y };
        })
        .sort((u, v) => u.py - v.py);
      // bajando, ningún rótulo queda bajo la cabecera ni sobre el anterior
      let edge = header.getBoundingClientRect().bottom + 6;
      for (const l of list) {
        l.y = Math.max(l.y, edge + l.lh / 2);
        edge = l.y + l.lh / 2 + 6;
      }
      // subiendo, ninguno tapa los botones
      edge = Infinity;
      for (let i = list.length - 1; i >= 0; i--) {
        const l = list[i];
        if (l.x < panel.right && l.x + l.w > panel.left - 8) edge = Math.min(edge, panel.top - 8);
        l.y = Math.min(l.y, edge - l.lh / 2);
        edge = l.y - l.lh / 2 - 6;
      }
      for (const { li, w, lh, px, py, x, y } of list) {
        const dx = px - (side ? x : x + w);
        const dy = py - y;
        li.style.transform = `translate(${(x - host.left).toFixed(1)}px, ${(y - lh / 2 - host.top).toFixed(1)}px)`;
        li.style.setProperty('--l', `${Math.max(0, Math.hypot(dx, dy) - 4).toFixed(1)}px`);
        li.style.setProperty('--r', `${(Math.atan2(dy, dx) - (side ? Math.PI : 0)).toFixed(4)}rad`);
        li.classList.toggle('der', side);
        li.classList.toggle('on', show && apartTo === 1);
      }
    }
  };

  // --- Bucle: solo dibuja lo que se ve ----------------------------------
  let raf = 0;
  let lost = false;
  const pace = new Pace();
  const covered = () => after.getBoundingClientRect().top <= 0;
  const unseen = () => lost || document.hidden || covered();
  const loop = (now: number) => {
    raf = 0;
    if (unseen()) {
      // tapada no hay quien vea la animación: al volver ya está como quedó
      apart = apartTo;
      return;
    }
    if (pace.tick(now - last)) stage.resize(W(), H(), pace.scale);
    const { busy, alive } = draw(now);
    if (busy || alive) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    stir = performance.now();
    if (!raf) raf = requestAnimationFrame(loop);
  };

  const fit = () => {
    // incluye la barra del navegador del celular, que aparece y desaparece
    stage.resize(canvas.clientWidth, canvas.clientHeight, pace.scale);
    // cambiar el tamaño borra el lienzo: se vuelve a dibujar ya, sin un cuadro en blanco
    if (!unseen()) draw(performance.now());
    wake();
  };
  new ResizeObserver(fit).observe(canvas);
  addEventListener('scroll', wake, { passive: true });
  document.addEventListener('visibilitychange', wake);
  addEventListener('online', () => {
    asked = '';
    wake();
  });
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    settle(false);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    stage.relight();
    settle(true);
    wake();
  });

  stage.resize(canvas.clientWidth, canvas.clientHeight);
  settle(true);
  draw(performance.now());
  wake();

  // Lo que sigue se prepara sin apuro, para que el rollo no se trabe al llegar
  const idle = (fn: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(fn, { timeout: 2500 }) : setTimeout(fn, 400));
  idle(() => {
    makeLog().pose({ curl: 1, count: N - 1, gap: 0, leave: 0, hideFirst: true });
    log!.group.visible = true;
    void stage.renderer.compileAsync(stage.scene, stage.camera).then(wake);
    log!.group.visible = false;
    idle(() => {
      // primero los que pasan con el scroll, después el resto de la carta
      const first = new Set(families.map((f) => f.pasa));
      const list = makis.slice(1).sort((u, v) => Number(first.has(v.id)) - Number(first.has(u.id)));
      const feed = () => {
        const m = list.shift();
        const more = () => idle(feed);
        if (m && !(navigator as { connection?: { saveData?: boolean } }).connection?.saveData) void cook(m).then(more, more);
      };
      new IntersectionObserver((e, o) => {
        if (!e.some((x) => x.isIntersecting)) return;
        o.disconnect();
        feed();
      }, { rootMargin: '200% 0px' }).observe(visor.root);
    });
  });

  /** Salta al estado exacto del scroll, sin suavizado. Lo usan las capturas. */
  return { snap: () => { p = -1; wake(); } };
}
