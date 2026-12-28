import * as THREE from 'three';

const NOISE = /* glsl */ `
float h31(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){
  vec3 i = floor(x), f = fract(x); f = f * f * (3. - 2. * f);
  return mix(mix(mix(h31(i), h31(i + vec3(1,0,0)), f.x), mix(h31(i + vec3(0,1,0)), h31(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i + vec3(0,0,1)), h31(i + vec3(1,0,1)), f.x), mix(h31(i + vec3(0,1,1)), h31(i + vec3(1,1,1)), f.x), f.y), f.z);
}
vec3 bumped(vec3 n, vec3 p, float freq, float amount){
  float e = .35, c = vn(p * freq);
  vec3 g = vec3(vn(p * freq + vec3(e,0,0)), vn(p * freq + vec3(0,e,0)), vn(p * freq + vec3(0,0,e))) - c;
  g = normalMatrix * g;
  return normalize(n - amount * (g - dot(g, n) * n));
}
`;

type Kind = 'food' | 'rice' | 'nori';

/**
 * Un solo sombreado para toda la comida. Cada vértice trae color, oclusión y
 * fx = (brillo, relieve, translucidez), así una pieza puede ser crocante y jugosa a la vez.
 */
export function foodMaterial(kind: Kind, extra: THREE.MeshStandardMaterialParameters = {}) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0, vertexColors: kind === 'food', ...extra });
  m.onBeforeCompile = (sh) => {
    const food = kind === 'food';
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vObj; ${food ? 'attribute vec4 fx; varying vec4 vFx;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vObj = position; ${food ? 'vFx = fx;' : ''}`);

    const setup = food
      ? 'float gGloss = vFx.x, gBump = vFx.y, gTrans = vFx.z, gAo = vColor.a;'
      : kind === 'rice'
        ? 'float gGloss = .62, gBump = 0., gTrans = .9, gAo = mix(.5, 1., vColor.r);'
        : 'float gGloss = .45, gBump = .5, gTrans = 0., gAo = 1.;';

    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vObj; uniform mat3 normalMatrix; ${food ? 'varying vec4 vFx;' : ''} float gT;${NOISE}`)
      .replace('#include <color_fragment>', `${setup} gT = gTrans;
        ${food ? `diffuseColor.rgb *= pow(vColor.rgb, vec3(2.2)) * (1. + (vn(vObj * 46.) - .5) * .5 * gBump);` : ''}
        ${kind === 'rice' ? 'diffuseColor.rgb *= mix(vec3(.62,.57,.50), vec3(1.), gAo);' : ''}
        ${kind === 'nori' ? `float fib = vn(vObj * vec3(9., 9., 60.)) * .6 + vn(vObj * 34.) * .4;
          diffuseColor.rgb *= .55 + fib * .9;` : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(.95, .13, gGloss);')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
        ${kind === 'rice' ? '' : 'if (gBump > .02) normal = bumped(normal, vObj, 30., gBump * 1.5);'}`)
      .replace('#include <aomap_fragment>', `
        reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion(gAo, material.diffuseContribution);
        reflectedLight.indirectSpecular *= computeSpecularOcclusion(saturate(dot(geometryNormal, geometryViewDir)), gAo, material.roughness);
        reflectedLight.directDiffuse *= mix(.45, 1., gAo);
        reflectedLight.directSpecular *= mix(.35, 1., gAo);`)
      .replace('#include <lights_physical_pars_fragment>', THREE.ShaderChunk.lights_physical_pars_fragment.replace(
        'reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );',
        `reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
         float wrapNL = saturate((dot(geometryNormal, directLight.direction) + .75) / 1.75);
         reflectedLight.directDiffuse += gT * .42 * (wrapNL * wrapNL - dotNL * .6) * directLight.color
           * material.diffuseColor * mix(vec3(1.), material.diffuseColor, .5) * RECIPROCAL_PI;`));
  };
  m.customProgramCacheKey = () => `kaito-${kind}`;
  return m;
}
