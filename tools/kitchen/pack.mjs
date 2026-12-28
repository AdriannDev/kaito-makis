// Simplifica las piezas crudas de Python cuidando el color y las guarda como GLB comprimido.
import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { Document, NodeIO } from '@gltf-transform/core';
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { meshopt } from '@gltf-transform/functions';
import { MeshoptDecoder, MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';

const RAW = 'tools/kitchen/.raw';
const OUT = 'public/cocina';
const BUDGET = {
  ebi: 6000, lomo: 6000, sakana: 5200, platano: 3600, palta: 2600, queso: 1800, trucha: 3400, cecina: 4200,
  cover: 5200, sauce: 5600, top: 6500, plato: 9000,
};
const only = process.argv.slice(2);

await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready, MeshoptSimplifier.ready]);
MeshoptSimplifier.useExperimentalFeatures = true;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.decoder': MeshoptDecoder, 'meshopt.encoder': MeshoptEncoder });
await mkdir(OUT, { recursive: true });

let total = 0;
for (const file of (await readdir(RAW)).filter((f) => f.endsWith('.json')).sort()) {
  const name = file.slice(0, -5);
  if (only.length && !only.some((o) => name.startsWith(o))) continue;
  const head = JSON.parse(await readFile(join(RAW, file), 'utf8'));
  const raw = await readFile(join(RAW, `${name}.bin`));
  const doc = new Document();
  const buffer = doc.createBuffer();
  const scene = doc.createScene(name);
  let tris = 0;
  for (const part of head) {
    let at = part.at;
    const take = (T, n) => {
      const a = new T(raw.buffer.slice(raw.byteOffset + at, raw.byteOffset + at + n * T.BYTES_PER_ELEMENT));
      at += n * T.BYTES_PER_ELEMENT;
      return a;
    };
    const pos = take(Float32Array, part.nv * 3);
    const nor = take(Float32Array, part.nv * 3);
    const col = take(Uint8Array, part.nv * 4);
    const fx = take(Uint8Array, part.nv * 4);
    let idx = take(Uint32Array, part.nf * 3);

    const kind = part.name in BUDGET ? part.name : name.split('-')[0];
    const target = (part.budget ?? BUDGET[kind] ?? 3000) * 3;
    if (idx.length > target) {
      const attr = new Float32Array(part.nv * 7);
      for (let i = 0; i < part.nv; i++) {
        attr.set([col[i * 4] / 255, col[i * 4 + 1] / 255, col[i * 4 + 2] / 255, col[i * 4 + 3] / 255], i * 7);
        attr.set(nor.subarray(i * 3, i * 3 + 3), i * 7 + 4);
      }
      [idx] = MeshoptSimplifier.simplifyWithAttributes(
        idx, pos, 3, attr, 7, [1.3, 1.3, 1.3, 0.3, 0.12, 0.12, 0.12], null, target, 0.2, []);
    }
    const remap = new Int32Array(part.nv).fill(-1);
    let n = 0;
    for (const i of idx) if (remap[i] < 0) remap[i] = n++;
    const pick = (T, src, k) => {
      const out = new T(n * k);
      for (let i = 0; i < part.nv; i++) if (remap[i] >= 0) out.set(src.subarray(i * k, i * k + k), remap[i] * k);
      return out;
    };
    const acc = (type, arr, norm = false) =>
      doc.createAccessor().setBuffer(buffer).setType(type).setArray(arr).setNormalized(norm);
    const prim = doc.createPrimitive()
      .setAttribute('POSITION', acc('VEC3', pick(Float32Array, pos, 3)))
      .setAttribute('NORMAL', acc('VEC3', pick(Float32Array, nor, 3)))
      .setAttribute('COLOR_0', acc('VEC4', pick(Uint8Array, col, 4), true))
      .setAttribute('_FX', acc('VEC4', pick(Uint8Array, fx, 4), true))
      .setIndices(acc('SCALAR', (n > 65535 ? Uint32Array : Uint16Array).from(idx, (i) => remap[i])));
    scene.addChild(doc.createNode(part.name).setMesh(doc.createMesh(part.name).addPrimitive(prim)));
    tris += idx.length / 3;
  }
  await doc.transform(meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizationVolume: 'scene', quantizePosition: 13 }));
  const glb = await io.writeBinary(doc);
  await writeFile(join(OUT, `${name}.glb`), glb);
  total += glb.byteLength;
  console.log(name.padEnd(28), String(tris).padStart(6), 'tris', (glb.byteLength / 1024).toFixed(1).padStart(7), 'KB');
}
console.log('total', (total / 1024).toFixed(0), 'KB');
