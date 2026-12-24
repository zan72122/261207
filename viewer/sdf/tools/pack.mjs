// 生配列 → scene.glb (unlit, EXT_meshopt_compression + KHR_mesh_quantization)
import fs from 'node:fs';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from '@gltf-transform/extensions';
import { meshopt, prune } from '@gltf-transform/functions';
import { MeshoptEncoder } from 'meshoptimizer';
import validator from 'gltf-validator';

const IN = new URL('../.cache/', import.meta.url), OUT = new URL('../scene.glb', import.meta.url).pathname;
const read = (f, T) => { const b = fs.readFileSync(new URL(f, IN)); return new T(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)); };
await MeshoptEncoder.ready;
const doc = new Document(), buf = doc.createBuffer(), scene = doc.createScene('icepalace');
const unlit = doc.createExtension(KHRMaterialsUnlit);
let tris = 0;
for (const m of JSON.parse(fs.readFileSync(new URL('raw/manifest.json', IN)))) {
  const mat = doc.createMaterial(m.name).setExtension('KHR_materials_unlit', unlit.createUnlit()).setMetallicFactor(0).setRoughnessFactor(1);
  if (['hair', 'cloth', 'flora', 'crown', 'lash'].includes(m.cls)) mat.setDoubleSided(true);
  if (m.cls === 'water') mat.setAlphaMode('BLEND').setBaseColorFactor([.05, .16, .2, .4]);
  if (m.tex) mat.setBaseColorTexture(doc.createTexture(m.name).setImage(fs.readFileSync(new URL(m.tex, IN))).setMimeType('image/jpeg'));
  const prim = doc.createPrimitive().setMaterial(mat);
  const acc = (a, type, norm = false) => doc.createAccessor().setArray(a).setType(type).setNormalized(norm).setBuffer(buf);
  const f32 = (k) => read(`raw/${m.name}.${k}`, Float32Array);
  prim.setAttribute('POSITION', acc(f32('pos'), 'VEC3'));
  if (m.col) prim.setAttribute('COLOR_0', acc(Uint16Array.from(f32('col'), x => Math.round(Math.min(1, Math.max(0, x)) * 65535)), 'VEC3', true));
  if (m.nor) prim.setAttribute('NORMAL', acc(f32('nor'), 'VEC3'));
  if (m.uv) prim.setAttribute('TEXCOORD_0', acc(f32('uv'), 'VEC2'));
  const idx = read(`raw/${m.name}.idx`, Uint32Array); tris += idx.length / 3;
  prim.setIndices(acc(idx, 'SCALAR'));
  scene.addChild(doc.createNode(m.name).setMesh(doc.createMesh(m.name).addPrimitive(prim)).setExtras({ cls: m.cls }));
  console.log(m.name.padEnd(12), idx.length / 3);
}
await doc.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 14, quantizeColor: 10 }));
await new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder }).write(OUT, doc);
const r = await validator.validateBytes(new Uint8Array(fs.readFileSync(OUT)));
console.log('total tri', tris, 'MB', (fs.statSync(OUT).size / 1e6).toFixed(1), 'validator errors', r.issues.numErrors, 'warnings', r.issues.numWarnings);
if (r.issues.numErrors) console.log(r.issues.messages.slice(0, 10));
