import * as THREE from 'three';

/** Estudio de foto de comida: ventana grande atrás a la izquierda, relleno cálido y piso oscuro. */
export function studioEnvironment(renderer: THREE.WebGLRenderer) {
  const scene = new THREE.Scene();
  const panel = (w: number, h: number, x: number, y: number, z: number, color: string, power: number) => {
    const mat = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
    mat.color.set(color).multiplyScalar(power);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    scene.add(m);
  };
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(20, 24, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: 'varying vec3 d; void main(){ d = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `varying vec3 d; void main(){
        float y = normalize(d).y;
        vec3 c = mix(vec3(.30,.26,.23), vec3(.62,.60,.60), smoothstep(-.1, .9, y));
        c = mix(c, vec3(.13,.10,.085), smoothstep(.02, -.35, y));
        gl_FragColor = vec4(c, 1.); }`,
    }),
  );
  scene.add(dome);
  panel(9, 6, -7, 8, -5, '#fff4e4', 7);
  panel(3, 9, 10, 4, 3, '#ffe9d2', 3.2);
  panel(7, 3, 1, 10, 6, '#ffffff', 2.4);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(scene, 0.03);
  pmrem.dispose();
  scene.traverse((o) => {
    const m = o as THREE.Mesh;
    if (m.isMesh) {
      m.geometry.dispose();
      (m.material as THREE.Material).dispose();
    }
  });
  return rt.texture;
}

export function studioLights(shadow = 2048) {
  const group = new THREE.Group();
  const key = new THREE.DirectionalLight('#fff7ec', 3.3);
  key.position.set(-3.8, 6.6, 5.4);
  key.castShadow = true;
  key.shadow.mapSize.set(shadow, shadow);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.018;
  const rim = new THREE.DirectionalLight('#ffe3c4', 1.7);
  rim.position.set(5, 3.6, -5);
  const bounce = new THREE.HemisphereLight('#ffffff', '#7a6a5c', 0.35);
  // el neón de la portada, a los lados y por detrás; fuera de ahí queda apagado
  const neon = [new THREE.DirectionalLight('#1fb6ff', 0), new THREE.DirectionalLight('#ff3fb4', 0)] as const;
  for (const n of neon) group.add(n, n.target);
  group.add(key, key.target, rim, rim.target, bounce);
  return { group, key, rim, bounce, neon };
}

/** Ajusta la caja de sombras a lo que se está mostrando. */
export function fitShadow(key: THREE.DirectionalLight, half: number, far = 30) {
  const c = key.shadow.camera;
  if (c.right === half && c.far === far) return;
  c.left = c.bottom = -half;
  c.right = c.top = half;
  c.near = 0.5;
  c.far = far;
  c.updateProjectionMatrix();
}
