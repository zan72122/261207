// pack.mjs — parts.bin (from export.cpp) -> scene.glb
//   node pack.mjs <dir with parts.bin, floor.png, lace.png, scene.json> <out.glb>
import fs from 'node:fs';
import zlib from 'node:zlib';
import { MeshoptEncoder, MeshoptSimplifier } from 'meshoptimizer';
await MeshoptEncoder.ready; await MeshoptSimplifier.ready;
MeshoptSimplifier.useExperimentalFeatures = true;
const [dir, outFile] = process.argv.slice(2);
const sceneInfo = JSON.parse(fs.readFileSync(`${dir}/scene.json`));

// ---------------------------------------------------------------- read
const buf = fs.readFileSync(`${dir}/parts.bin`);
const parts = [];
for (let o = 0; o < buf.length;) {
  const nl = buf.indexOf(10, o); const h = JSON.parse(buf.toString('utf8', o, nl)); o = nl + 1;
  const take = (n, T = Float32Array) => { const a = new T(buf.buffer.slice(buf.byteOffset + o, buf.byteOffset + o + n * 4)); o += n * 4; return a; };
  const p = { name: h.name, mat: h.mat, group: h.group, kind: h.kind, ch: h.ch };
  for (const k of ['P', 'N', 'C', 'UV', 'M', 'IC']) p[k] = take(h[k]);
  p.I = take(h.I, Uint32Array); parts.push(p);
}

// ---------------------------------------------------------------- spheres -> points (dust) or instanced octahedra (beads)
const octP = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const octI = [0, 2, 4, 2, 1, 4, 1, 3, 4, 3, 0, 4, 2, 0, 5, 1, 2, 5, 3, 1, 5, 0, 3, 5];
for (const p of parts) {
  if (p.kind !== 'spheres') continue;
  if (['grain', 'wakeDust', 'ceilingStar'].includes(p.mat)) { p.kind = 'points'; p.I = new Uint32Array(0); continue; }
  const n = p.M.length, M = new Float32Array(n * 12);
  for (let i = 0; i < n; i++) { const r = p.M[i]; M.set([r, 0, 0, 0, r, 0, 0, 0, r, p.P[i * 3], p.P[i * 3 + 1], p.P[i * 3 + 2]], i * 12); }
  p.kind = 'inst'; p.IC = p.C; p.M = M; p.I = Uint32Array.from(octI);
  p.P = Float32Array.from(octP.flat()); p.N = p.P.slice(); p.C = new Float32Array(18).fill(1); p.ch = 3;
}

// ---------------------------------------------------------------- where is the face?
const eyes = [];
for (const p of parts) if (p.mat === 'sclera') for (let i = 0; i < p.P.length; i += 3) eyes.push([p.P[i], p.P[i + 1], p.P[i + 2]]);
const eye = [0, 1, 2].map(k => eyes.reduce((s, e) => s + e[k], 0) / eyes.length);
if (!eyes.length) throw new Error('eyeballs not found');
const isFace = (P, a) => P[a * 3 + 1] > eye[1] - 0.19 && Math.hypot(P[a * 3] - eye[0], P[a * 3 + 2] - eye[2]) < 0.17;

// ---------------------------------------------------------------- simplify (indices only, then compact)
function weld(p) { // merge vertices with equal position+colour so the simplifier sees connectivity
  const nv = p.P.length / 3, map = new Uint32Array(nv), seen = new Map(), keep = [];
  for (let i = 0; i < nv; i++) {
    let k = ''; for (let d = 0; d < 3; d++) k += Math.round(p.P[i * 3 + d] * 1e6) + ',';
    for (let d = 0; d < p.ch; d++) k += Math.round(p.C[i * p.ch + d] * 40) + ',';
    if (p.UV.length) k += Math.round(p.UV[i * 2] * 1e4) + ',' + Math.round(p.UV[i * 2 + 1] * 1e4);
    let j = seen.get(k); if (j === undefined) { j = keep.length; seen.set(k, j); keep.push(i); } map[i] = j;
  }
  select(p, keep); p.I = p.I.map(i => map[i]); return keep;
}
function select(p, keep) {
  for (const [k, c] of [['P', 3], ['N', 3], ['C', p.ch], ['UV', 2]]) {
    if (!p[k].length) continue;
    const a = new Float32Array(keep.length * c); keep.forEach((s, d) => { for (let j = 0; j < c; j++) a[d * c + j] = p[k][s * c + j]; }); p[k] = a;
  }
}
function compact(p) {
  const map = new Int32Array(p.P.length / 3).fill(-1), keep = [];
  p.I = p.I.map(i => { if (map[i] < 0) { map[i] = keep.length; keep.push(i); } return map[i]; });
  select(p, keep); return keep;
}
function simplifyIdx(p, idx, target, sloppy, lock) {
  if (idx.length / 3 <= target) return idx;
  const attr = new Float32Array(p.P.length / 3 * 6);
  for (let i = 0; i < p.P.length / 3; i++) for (let d = 0; d < 3; d++) { attr[i * 6 + d] = p.N[i * 3 + d]; attr[i * 6 + 3 + d] = p.C[i * p.ch + d]; }
  let [out] = MeshoptSimplifier.simplifyWithAttributes(idx, p.P, 3, attr, 6, [0.3, 0.3, 0.3, 0.6, 0.6, 0.6], lock ?? null, Math.round(target) * 3, 1, []);
  if (sloppy && out.length / 3 > target * 1.3) [out] = MeshoptSimplifier.simplifySloppy(out, p.P, 3, null, Math.round(target) * 3, 1);
  return out;
}
// triangle budgets for the static meshes, by material (totals over all parts of that material)
const BUDGET = { satin: 110000, tulle: 30000, piping: 22000, lace: 30000, gold: 70000, silver: 24000, ceiling: 8000, spandrel: 1536, goldThread: 14000, bodiceSatin: 24000, skin_body: 55000 };
const totals = {};
for (const p of parts) if (p.kind === 'mesh' && (p.group === 'common' || p.group === 's0' || p.group === 's1')) totals[p.mat] = (totals[p.mat] || 0) + p.I.length / 3;
// budgets for one instanced prototype
const PROTO = { petal: 20, iceShard: 24, iceGem: 24, frost: 84, hoarfrost: 6, thread: 80, gold: 500, wick: 160, candle: 120, crystal: 48, starSequin: 40, gem: 60 };

const done = new Map(); // state copies of the same mesh share one simplification
const report = {};
for (const p of parts) {
  if (p.kind === 'points') continue;
  const before = p.I.length / 3;
  if (p.kind === 'inst') {
    const keep0 = p.mat === 'thread' && before < 200 ? 12 : PROTO[p.mat]; // small thread prototype = leaf
    if (keep0 && before > keep0) {
      const c = p.C.slice(); p.C = p.C.map(() => 1); weld(p); // prototypes: weld by position only
      p.I = simplifyIdx(p, p.I, keep0, p.mat !== 'gold'); compact(p); void c;
    }
  } else if (!['sclera', 'cornea', 'caruncle', 'lash', 'brow', 'hair', 'hairFront', 'hairWisp', 'floor'].includes(p.mat)) {
    if (done.has(p.name)) { const r = done.get(p.name); select(p, r.keep); p.I = r.I; continue; }
    const origColor = p.C, nv0 = p.P.length / 3;
    let keep = [...Array(nv0).keys()];
    if (p.mat === 'skin') {
      // the head, face and neck keep every triangle; only the hidden body / arms / hands are reduced
      const face = [], body = [];
      for (let i = 0; i < p.I.length; i += 3) (isFace(p.P, p.I[i]) || isFace(p.P, p.I[i + 1]) || isFace(p.P, p.I[i + 2]) ? face : body).push(p.I[i], p.I[i + 1], p.I[i + 2]);
      const lock = new Uint8Array(nv0); for (const i of face) lock[i] = 1;
      const b = simplifyIdx(p, Uint32Array.from(body), BUDGET.skin_body, false, lock);
      report.face = (report.face || 0) + face.length / 3; report.skinBody = [body.length / 3, b.length / 3];
      const all = new Uint32Array(face.length + b.length); all.set(face); all.set(b, face.length); p.I = all;
    } else {
      const bud = BUDGET[p.mat];
      if (bud && before > 200) {
        keep = weld(p);
        p.I = simplifyIdx(p, p.I, Math.max(200, Math.round(before * Math.min(1, bud / totals[p.mat]))), false);
      }
    }
    const k2 = compact(p); done.set(p.name, { keep: k2.map(i => keep[i]), I: p.I }); void origColor;
  }
}

// ---------------------------------------------------------------- GLB writer (quantised + EXT_meshopt_compression)
const json = {
  asset: { version: '2.0', generator: 's10_dress_fitting/tools/pack.mjs', extras: { mirrors: sceneInfo.mirrors, views: sceneInfo.views } },
  extensionsUsed: ['KHR_materials_unlit', 'KHR_mesh_quantization', 'EXT_meshopt_compression', 'EXT_mesh_gpu_instancing', 'KHR_texture_transform'],
  extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression', 'EXT_mesh_gpu_instancing'],
  scene: 0, scenes: [], nodes: [], meshes: [], materials: [], accessors: [], bufferViews: [], buffers: [], images: [], textures: [], samplers: [{ magFilter: 9729, minFilter: 9987 }],
};
const chunks = []; let binLen = 0, rawLen = 0;
const pad = () => { const n = (4 - binLen % 4) % 4; if (n) { chunks.push(Buffer.alloc(n)); binLen += n; } };
function view(data, count, stride, mode, target) {
  pad();
  const src = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
  const enc = MeshoptEncoder.encodeGltfBuffer(src, count, stride, mode);
  const v = { buffer: 1, byteOffset: rawLen, byteLength: count * stride, extensions: { EXT_meshopt_compression: { buffer: 0, byteOffset: binLen, byteLength: enc.length, byteStride: stride, count, mode } } };
  if (target) v.target = target; if (mode === 'ATTRIBUTES' && target) v.byteStride = stride;
  rawLen += count * stride; rawLen += (4 - rawLen % 4) % 4;
  chunks.push(Buffer.from(enc)); binLen += enc.length;
  return json.bufferViews.push(v) - 1;
}
const acc = (bv, componentType, count, type, extra = {}) => json.accessors.push({ bufferView: bv, componentType, count, type, ...extra }) - 1;
function image(png) { pad(); const bv = json.bufferViews.push({ buffer: 0, byteOffset: binLen, byteLength: png.length }) - 1; chunks.push(png); binLen += png.length; return json.textures.push({ sampler: 0, source: json.images.push({ bufferView: bv, mimeType: 'image/png' }) - 1 }) - 1; }
function crc(b) { return zlib.crc32(b) >>> 0; }
function rgbaPNG(src) { // lace.png (grey = alpha, filtered rows) -> white RGBA
  const w = src.readUInt32BE(16), h = src.readUInt32BE(20); const raw = zlib.inflateSync(src.subarray(41, 41 + src.readUInt32BE(33)));
  const rows = Buffer.alloc(h * w * 3); for (let y = 0; y < h; y++) for (let x = 0; x < w * 3; x++) rows[y * w * 3 + x] = (raw[y * (w * 3 + 1) + 1 + x] + (raw[y * (w * 3 + 1)] === 2 ? rows[(y - 1) * w * 3 + x] : 0)) & 255;
  const out = Buffer.alloc(h * (w * 4 + 1)); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) out.set([255, 255, 255, rows[(y * w + x) * 3]], y * (w * 4 + 1) + 1 + x * 4);
  const chunk = (type, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(type, 4); d.copy(b, 8); b.writeUInt32BE(crc(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
  const hd = Buffer.alloc(13); hd.writeUInt32BE(w, 0); hd.writeUInt32BE(h, 4); hd[8] = 8; hd[9] = 6;
  return Buffer.concat([src.subarray(0, 8), chunk('IHDR', hd), chunk('IDAT', zlib.deflateSync(out, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
const texFloor = image(fs.readFileSync(`${dir}/floor.png`)), texLace = image(rgbaPNG(fs.readFileSync(`${dir}/lace.png`)));

const matIdx = new Map();
function material(name, alpha) {
  const key = name + (alpha ? '+a' : '');
  if (!matIdx.has(key)) {
    const m = { name, pbrMetallicRoughness: { baseColorFactor: [1, 1, 1, 1], metallicFactor: 0, roughnessFactor: 1 }, doubleSided: true, extensions: { KHR_materials_unlit: {} } };
    if (alpha) m.alphaMode = 'BLEND';
    if (name === 'cornea') { m.alphaMode = 'BLEND'; m.pbrMetallicRoughness.baseColorFactor[3] = 0.06; }
    if (name === 'floor') m.pbrMetallicRoughness.baseColorTexture = { index: texFloor };
    if (name === 'lace') { m.alphaMode = 'BLEND'; m.pbrMetallicRoughness.baseColorTexture = { index: texLace, extensions: { KHR_texture_transform: { scale: [1000 / 6.2, 1] } } }; }
    matIdx.set(key, json.materials.push(m) - 1);
  }
  return matIdx.get(key);
}
const geomCache = new Map();
function geometry(p, key) { // positions/normals/uv/indices, shared between the four colour states
  if (geomCache.has(key)) return geomCache.get(key);
  const nv = p.P.length / 3, lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (let i = 0; i < nv; i++) for (let d = 0; d < 3; d++) { lo[d] = Math.min(lo[d], p.P[i * 3 + d]); hi[d] = Math.max(hi[d], p.P[i * 3 + d]); }
  const c = lo.map((v, d) => (v + hi[d]) / 2), s = Math.max(...lo.map((v, d) => (hi[d] - v) / 2), 1e-6);
  const q = new Int16Array(nv * 4), n = new Int8Array(nv * 4), qlo = [32767, 32767, 32767], qhi = [-32767, -32767, -32767];
  for (let i = 0; i < nv; i++) for (let d = 0; d < 3; d++) {
    const v = Math.round((p.P[i * 3 + d] - c[d]) / s * 32767); q[i * 4 + d] = v; qlo[d] = Math.min(qlo[d], v); qhi[d] = Math.max(qhi[d], v);
    n[i * 4 + d] = Math.max(-127, Math.min(127, Math.round(p.N[i * 3 + d] * 127)));
  }
  const g = { c, s, attributes: {
    POSITION: acc(view(q, nv, 8, 'ATTRIBUTES', 34962), 5122, nv, 'VEC3', { normalized: true, min: qlo, max: qhi }),
    NORMAL: acc(view(n, nv, 4, 'ATTRIBUTES', 34962), 5120, nv, 'VEC3', { normalized: true }) } };
  if (p.UV.length && ['floor', 'lace'].includes(p.mat)) g.attributes.TEXCOORD_0 = acc(view(new Float32Array(p.UV), nv, 8, 'ATTRIBUTES', 34962), 5126, nv, 'VEC2');
  if (p.I.length) {
    // vertex-cache order is not changed (vertex order is shared with the colour sets)
    const I = p.I.slice(); g.indices = acc(view(I, I.length, 4, 'TRIANGLES', 34963), 5125, I.length, 'SCALAR');
  }
  geomCache.set(key, g); return g;
}
function colors(p) {
  const nv = p.P.length / 3, ch = p.ch === 4 && [...Array(nv).keys()].some(i => p.C[i * 4 + 3] < 0.99) ? 4 : 3;
  const a = new Uint16Array(nv * 4);
  for (let i = 0; i < nv; i++) { for (let d = 0; d < 3; d++) a[i * 4 + d] = Math.round(Math.max(0, Math.min(1, p.C[i * p.ch + d])) * 65535); a[i * 4 + 3] = ch === 4 ? Math.round(p.C[i * 4 + 3] * 65535) : 65535; }
  return { alpha: ch === 4, acc: acc(view(a, nv, 8, 'ATTRIBUTES', 34962), 5123, nv, ch === 4 ? 'VEC4' : 'VEC3', { normalized: true }) };
}
function decompose(M, o, c, s) { // instance matrix (3x4, column major) composed with the dequantisation T(c)·S(s)
  const col = k => [M[o + k * 3], M[o + k * 3 + 1], M[o + k * 3 + 2]];
  const X = col(0), Y = col(1), Z = col(2), T = col(3);
  const len = v => Math.hypot(...v) || 1e-12, sc = [len(X), len(Y), len(Z)];
  const det = X[0] * (Y[1] * Z[2] - Y[2] * Z[1]) - Y[0] * (X[1] * Z[2] - X[2] * Z[1]) + Z[0] * (X[1] * Y[2] - X[2] * Y[1]);
  if (det < 0) sc[0] = -sc[0];
  const x = X.map(v => v / sc[0]), y = Y.map(v => v / sc[1]), z = Z.map(v => v / sc[2]);
  const m00 = x[0], m10 = x[1], m20 = x[2], m01 = y[0], m11 = y[1], m21 = y[2], m02 = z[0], m12 = z[1], m22 = z[2];
  let q; const tr = m00 + m11 + m22;
  if (tr > 0) { const k = 0.5 / Math.sqrt(tr + 1); q = [(m21 - m12) * k, (m02 - m20) * k, (m10 - m01) * k, 0.25 / k]; }
  else if (m00 > m11 && m00 > m22) { const k = 2 * Math.sqrt(1 + m00 - m11 - m22); q = [0.25 * k, (m01 + m10) / k, (m02 + m20) / k, (m21 - m12) / k]; }
  else if (m11 > m22) { const k = 2 * Math.sqrt(1 + m11 - m00 - m22); q = [(m01 + m10) / k, 0.25 * k, (m12 + m21) / k, (m02 - m20) / k]; }
  else { const k = 2 * Math.sqrt(1 + m22 - m00 - m11); q = [(m02 + m20) / k, (m12 + m21) / k, 0.25 * k, (m10 - m01) / k]; }
  const ql = Math.hypot(...q); q = q.map(v => v / ql);
  const t = [0, 1, 2].map(d => T[d] + X[d] * c[0] + Y[d] * c[1] + Z[d] * c[2]);
  return { t, q, s: sc.map(v => v * s) };
}

const groups = { common: [], s0: [], s1: [], s2: [], s3: [] };
const stats = { common: 0, s0: 0, s1: 0, s2: 0, s3: 0, points: 0 };
const counted = new Set(); let uniqueTris = 0; const byMat = {};
for (const p of parts) {
  if (p.kind !== 'points' && !p.I.length) continue;
  const key = p.kind === 'mesh' ? p.name : p.name + '/' + p.group;
  const g = geometry(p, key), col = colors(p);
  const prim = { attributes: { ...g.attributes, COLOR_0: col.acc }, material: material(p.mat, col.alpha), mode: p.kind === 'points' ? 0 : 4 };
  if (p.kind !== 'points') prim.indices = g.indices;
  const node = { name: p.name, mesh: json.meshes.push({ name: p.name, primitives: [prim] }) - 1 };
  if (p.kind === 'inst') {
    const n = p.M.length / 12, T = new Float32Array(n * 3), R = new Float32Array(n * 4), S = new Float32Array(n * 3), C = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const d = decompose(p.M, i * 12, g.c, g.s); T.set(d.t, i * 3); R.set(d.q, i * 4); S.set(d.s, i * 3); }
    for (let i = 0; i < n * 3; i++) C[i] = Math.max(0, Math.min(2, p.IC[i]));
    node.extensions = { EXT_mesh_gpu_instancing: { attributes: {
      TRANSLATION: acc(view(T, n, 12, 'ATTRIBUTES'), 5126, n, 'VEC3'), ROTATION: acc(view(R, n, 16, 'ATTRIBUTES'), 5126, n, 'VEC4'),
      SCALE: acc(view(S, n, 12, 'ATTRIBUTES'), 5126, n, 'VEC3'), _COLOR_0: acc(view(C, n, 12, 'ATTRIBUTES'), 5126, n, 'VEC3') } } };
    const tris = n * p.I.length / 3; stats[p.group] += tris; uniqueTris += tris; byMat[p.mat] = (byMat[p.mat] || 0) + tris;
  } else {
    node.translation = g.c; node.scale = [g.s, g.s, g.s];
    if (p.kind === 'points') stats.points += p.P.length / 3;
    else { const tris = p.I.length / 3; stats[p.group] += tris; if (!counted.has(key)) { uniqueTris += tris; byMat[p.mat] = (byMat[p.mat] || 0) + tris; } counted.add(key); }
  }
  groups[p.group].push(json.nodes.push(node) - 1);
}
const root = {}; for (const k of Object.keys(groups)) root[k] = json.nodes.push({ name: k, children: groups[k] }) - 1;
// scene 0 = the room with the silk gown (what any glTF viewer shows); the other gowns are separate scenes
json.scenes = [{ name: 'silk', nodes: [root.common, root.s0] }, { name: 'stardust', nodes: [root.s1] }, { name: 'petals', nodes: [root.s2] }, { name: 'ice', nodes: [root.s3] }];

pad(); json.buffers = [{ byteLength: binLen }, { byteLength: rawLen, extensions: { EXT_meshopt_compression: { fallback: true } } }];
let js = Buffer.from(JSON.stringify(json)); js = Buffer.concat([js, Buffer.alloc((4 - js.length % 4) % 4, 32)]);
const hdr = Buffer.alloc(12); hdr.writeUInt32LE(0x46546c67, 0); hdr.writeUInt32LE(2, 4); hdr.writeUInt32LE(12 + 8 + js.length + 8 + binLen, 8);
const ch = (len, type) => { const b = Buffer.alloc(8); b.writeUInt32LE(len, 0); b.writeUInt32LE(type, 4); return b; };
fs.writeFileSync(outFile, Buffer.concat([hdr, ch(js.length, 0x4e4f534a), js, ch(binLen, 0x004e4942), ...chunks]));
const mb = fs.statSync(outFile).size / 1e6;
console.log(JSON.stringify({ report, byMat, stats, totalTris: uniqueTris, MB: +mb.toFixed(2) }, null, 1));
