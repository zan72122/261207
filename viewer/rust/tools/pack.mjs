// 焼き込み結果(light.bin)を均し、元の現像式で表示色にして scene.glb に詰める。
// 使い方: node pack.mjs work ../scene.glb
import fs from 'fs';
import * as THREE from 'three';
import { Document, NodeIO } from '@gltf-transform/core';
import { KHRMaterialsUnlit, EXTMeshGPUInstancing, EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions';
import { quantize, reorder } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';

const W = process.argv[2] || 'work', OUT = process.argv[3] || '../scene.glb';
const meta = JSON.parse(fs.readFileSync(`${W}/geo.json`));
const bin = fs.readFileSync(`${W}/geo.bin`);
const arr = (T, [off, len]) => new T(bin.buffer.slice(bin.byteOffset + off, bin.byteOffset + off + len * 4));
const lb = fs.readFileSync(`${W}/light.bin`);
const L = new Float32Array(lb.buffer, lb.byteOffset, lb.length / 4);
if (L.length !== meta.points * 6) throw new Error('light.bin の点数が合わない');

// ---------- 現像 (元の render/film.rs の develop と同じ式。ブルームと周辺減光は無し) ----------
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function curve(x) {
  x = Math.max(x, 0);
  const p = 1, a = 1, m = 0.2, l0 = 0.32, c = 1.18;
  const ll = (p - m) * l0 / a, s0 = m + ll, s1 = m + a * ll, cp = -(a * p / (p - s1)) / p;
  const w0 = 1 - sstep(0, m, x), w2 = x < s0 ? 0 : 1, w1 = 1 - w0 - w2;
  return m * Math.pow(x / m, c) * w0 + (m + a * (x - m)) * w1 + (p - (p - s1) * Math.exp(cp * (x - s0))) * w2;
}
const lab = (r, g, b) => {
  const l = Math.cbrt(Math.max(0, 0.41222146 * r + 0.53633255 * g + 0.051445995 * b));
  const m = Math.cbrt(Math.max(0, 0.2119035 * r + 0.6806995 * g + 0.10739696 * b));
  const s = Math.cbrt(Math.max(0, 0.08830246 * r + 0.28171885 * g + 0.6299787 * b));
  return [0.21045426 * l + 0.7936178 * m - 0.004072047 * s, 1.9779985 * l - 2.4285922 * m + 0.4505937 * s, 0.025904037 * l + 0.78277177 * m - 0.80867577 * s];
};
const unlab = (L, a, b) => {
  const l = (L + 0.39633778 * a + 0.21580376 * b) ** 3, m = (L - 0.105561346 * a - 0.06385417 * b) ** 3, s = (L - 0.08948418 * a - 1.2914855 * b) ** 3;
  return [4.0767417 * l - 3.3077116 * m + 0.23096994 * s, -1.268438 * l + 2.6097574 * m - 0.34131938 * s, -0.0041960863 * l - 0.7034186 * m + 1.7076147 * s];
};
function develop(r, g, b, ev, k) {
  const e = 2 ** ev; r *= e; g *= e; b *= e;
  let q = [curve(r * 0.86 + g * 0.08 + b * 0.06), curve(g * 0.86 + r * 0.08 + b * 0.06), curve(b * 0.86 + g * 0.08 + r * 0.06)];
  const av = (q[0] + q[1] + q[2]) / 3;
  q = q.map((x) => Math.max(0, av + (x - av) * 1.16));
  let [l, a, bb] = lab(...q);
  const p = 0.62;
  l = l < p ? p * Math.pow(Math.max(0, l / p), k) : 1 - (1 - p) * Math.pow(Math.max(0, 1 - l) / (1 - p), k);
  a *= 1.08; bb *= 1.08;
  const ws = (1 - sstep(0.08, 0.5, l)) * 0.6, wl = sstep(0.72, 0.98, l) * 0.6, sh = 285 * Math.PI / 180, lh = 80 * Math.PI / 180;
  a += ws * 0.03 * Math.cos(sh) + wl * 0.015 * Math.cos(lh);
  bb += ws * 0.03 * Math.sin(sh) + wl * 0.015 * Math.sin(lh);
  l = 0.13 + Math.max(0, l - 0.02) * (0.985 - 0.13) / 0.98;
  l = Math.min(l, 0.985);
  let lo = 0, hi = 1, out = unlab(l, a, bb);
  if (out.some((x) => x < 0 || x > 1)) {
    for (let i = 0; i < 12; i++) { const t = (lo + hi) / 2; if (unlab(l, a * t, bb * t).every((x) => x >= 0 && x <= 1)) lo = t; else hi = t; }
    out = unlab(l, a * lo, bb * lo);
  }
  return out.map((x) => Math.min(0.985, Math.max(0.002, x)));
}

// ---------- 均し: 放射輝度を反射率で割り、向きの近い隣どうしで平均してから掛け戻す ----------
const irr = new Float32Array(meta.points * 3), alb = new Float32Array(meta.points * 3);
for (let i = 0; i < meta.points; i++) for (let c = 0; c < 3; c++) {
  alb[i * 3 + c] = Math.max(0, L[i * 6 + 3 + c]) + 0.05;
  irr[i * 3 + c] = L[i * 6 + c] / alb[i * 3 + c];
}
function smooth(g, t, b, n, iters) {
  const verts = [...new Set(b)];
  for (let it = 0; it < iters; it++) {
    const acc = new Map(verts.map((i) => [i, [irr[i * 3], irr[i * 3 + 1], irr[i * 3 + 2], 1]]));
    for (let k = 0; k < t.length; k += 3) for (let e = 0; e < 3; e++) {
      const va = t[k + e], vb = t[k + (e + 1) % 3], i = b[va], j = b[vb];
      if (i === j) continue;
      let w = 0.7;
      if (n) w *= Math.max(0, n[va * 3] * n[vb * 3] + n[va * 3 + 1] * n[vb * 3 + 1] + n[va * 3 + 2] * n[vb * 3 + 2]) ** 4;
      // 明るさが桁違いの点(影の縁・宝石のきらめき)は混ぜすぎない
      for (const [x, y] of [[i, j], [j, i]]) {
        const lx = irr[x * 3] + irr[x * 3 + 1] + irr[x * 3 + 2], ly = irr[y * 3] + irr[y * 3 + 1] + irr[y * 3 + 2];
        const ww = w * Math.min(1, (lx + 0.15) / (ly + 0.15)) ** 1.5;
        const a = acc.get(x);
        for (let c = 0; c < 3; c++) a[c] += irr[y * 3 + c] * ww;
        a[3] += ww;
      }
    }
    for (const [i, a] of acc) for (let c = 0; c < 3; c++) irr[i * 3 + c] = a[c] / a[3];
  }
}

// ---------- glTF ----------
const doc = new Document();
const buf = doc.createBuffer();
const scene = doc.createScene('icepalace_rust');
const unlit = doc.createExtension(KHRMaterialsUnlit).createUnlit();
const mats = new Map();
const material = (cat, two) => {
  const key = cat + (two ? '_2' : '');
  if (!mats.has(key)) {
    const m = doc.createMaterial(cat).setExtension('KHR_materials_unlit', unlit).setDoubleSided(two).setRoughnessFactor(1).setMetallicFactor(0);
    if (cat === 'sheer') m.setAlphaMode('BLEND').setBaseColorFactor([1, 1, 1, 0.8]);
    mats.set(key, m);
  }
  return mats.get(key);
};
const acc = (type, a) => doc.createAccessor().setType(type).setArray(a).setBuffer(buf);
const u16 = (f) => { const o = new Uint16Array(f.length); for (let i = 0; i < f.length; i++) o[i] = Math.round(Math.min(1, Math.max(0, f[i])) * 65535); return o; };
// 現像の露出: 人物は肖像の設定寄り、ほかは全景の設定
const gradeOf = (g) => (g.princess ? [-0.35, 1.5] : [-0.10, 1.6]);
function colors(b, ev, k) {
  const col = new Float32Array(b.length * 3), memo = new Map();
  for (let v = 0; v < b.length; v++) {
    const i = b[v];
    let c = memo.get(i);
    if (!c) memo.set(i, c = develop(irr[i * 3] * alb[i * 3], irr[i * 3 + 1] * alb[i * 3 + 1], irr[i * 3 + 2] * alb[i * 3 + 2], ev, k));
    col.set(c, v * 3);
  }
  return col;
}
function mesh(name, cat, two, p, t, col, n) {
  const prim = doc.createPrimitive().setMaterial(material(cat, two))
    .setAttribute('POSITION', acc('VEC3', p))
    .setAttribute('COLOR_0', doc.createAccessor().setType('VEC3').setArray(u16(col)).setNormalized(true).setBuffer(buf))
    .setIndices(acc('SCALAR', p.length / 3 < 65535 ? Uint16Array.from(t) : t));
  if (n) prim.setAttribute('NORMAL', acc('VEC3', n));
  return doc.createMesh(name).addPrimitive(prim);
}
let tris = 0;
for (const g of meta.groups) {
  const p = arr(Float32Array, g.p), t = arr(Uint32Array, g.t), b = arr(Uint32Array, g.b);
  // ribbon(髪・まつ毛)は法線なし
  const n = g.n;
  const nrm = ['face', 'skin', 'cloth', 'sheer', 'hall', 'water', 'ice', 'eye', 'metal', 'props'].includes(g.cat) ? vertexNormals(p, t) : null;
  if (g.smooth || g.cat === 'hair') smooth(g, t, b, nrm, g.cat === 'hair' ? 3 : g.smooth);
  const [ev, k] = gradeOf(g);
  const two = g.two && !['hall'].includes(g.cat);
  const col = colors(b, ev, k);
  if (g.cat === 'hair') honey(col);
  scene.addChild(doc.createNode(g.name).setMesh(mesh(g.name, g.cat, two, p, t, col, g.cat === 'ice' || g.cat === 'water' ? nrm : null)));
  tris += t.length / 3;
}
// 髪は帯に間引くと元より暗く茶色になるので、元の絵(shots/02)の平均色(蜂蜜色)へ寄せる。明暗の差は保つ
function honey(col) {
  const target = [0.39, 0.19, 0.068], lum = (i) => 0.2126 * col[i] + 0.7152 * col[i + 1] + 0.0722 * col[i + 2];
  let mean = 0;
  for (let i = 0; i < col.length; i += 3) mean += lum(i) / (col.length / 3);
  const tl = 0.2126 * target[0] + 0.7152 * target[1] + 0.0722 * target[2];
  for (let i = 0; i < col.length; i += 3) {
    const y = lum(i), r = Math.pow(y / mean, 0.6);
    for (let c = 0; c < 3; c++) col[i + c] = Math.min(0.92, r * (0.75 * target[c] + 0.25 * col[i + c] * tl / Math.max(y, 0.004)));
  }
}
function vertexNormals(p, t) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(p, 3));
  g.setIndex(new THREE.BufferAttribute(t, 1));
  g.computeVertexNormals();
  return g.attributes.normal.array;
}
// 量子化は配置(インスタンス)を持つ花を足す前に行う(花は配置の行列と合わなくなるため実数のまま)
await MeshoptEncoder.ready;
await MeshoptDecoder.ready;
await doc.transform(
  reorder({ encoder: MeshoptEncoder }),
  quantize({ quantizePosition: 16, quantizeNormal: 8, pattern: /^(POSITION|NORMAL)$/ }),
);
// 花: 形を共有し、配置ごとの色倍率を _COLOR_0 に入れる
const inst = doc.createExtension(EXTMeshGPUInstancing);
meta.flowers.forEach((f, fi) => {
  const p = arr(Float32Array, f.p), t = arr(Uint32Array, f.t), b = arr(Uint32Array, f.b);
  // 代表の配置の座標で焼いてあるので、形は局所座標のまま置き、色だけを使う
  const [ev, k] = f.posy ? [-0.35, 1.5] : [-0.10, 1.6];
  const col = colors(b, ev, k);
  const mean = f.tint.map((pts) => {
    const s = [0, 0, 0];
    for (const i of pts) develop(irr[i * 3] * alb[i * 3], irr[i * 3 + 1] * alb[i * 3 + 1], irr[i * 3 + 2] * alb[i * 3 + 2], ev, k).forEach((x, c) => (s[c] += x / pts.length));
    return s;
  });
  const ref = [0, 0, 0];
  for (const v of f.pick) for (let c = 0; c < 3; c++) ref[c] += col[v * 3 + c] / f.pick.length;
  const T = new Float32Array(f.x.length * 3), R = new Float32Array(f.x.length * 4), Sc = new Float32Array(f.x.length * 3), C = new Float32Array(f.x.length * 3);
  f.x.forEach((x, i) => {
    const m = new THREE.Matrix4().set(x[0], x[3], x[6], x[9], x[1], x[4], x[7], x[10], x[2], x[5], x[8], x[11], 0, 0, 0, 1);
    const q = new THREE.Quaternion(), tr = new THREE.Vector3(), s = new THREE.Vector3();
    m.decompose(tr, q, s);
    T.set(tr.toArray(), i * 3); R.set(q.toArray(), i * 4); Sc.set(s.toArray(), i * 3);
    // 明るさの倍率(色味は少しだけ)
    const r = [0, 1, 2].map((c) => mean[i][c] / Math.max(ref[c], 0.02));
    const y = 0.2126 * r[0] + 0.7152 * r[1] + 0.0722 * r[2];
    C.set(r.map((v) => Math.min(1.6, Math.max(0.45, y * 0.7 + v * 0.3))), i * 3);
  });
  const gi = inst.createInstancedMesh()
    .setAttribute('TRANSLATION', acc('VEC3', T)).setAttribute('ROTATION', acc('VEC4', R))
    .setAttribute('SCALE', acc('VEC3', Sc)).setAttribute('_COLOR_0', acc('VEC3', C));
  scene.addChild(doc.createNode(`花${fi}`).setMesh(mesh(`花${fi}`, 'flower', true, p, t, col)).setExtension('EXT_mesh_gpu_instancing', gi));
  tris += t.length / 3 * f.x.length;
});

doc.createExtension(KHRMeshQuantization).setRequired(true);
doc.createExtension(EXTMeshoptCompression).setRequired(true).setEncoderOptions({ method: EXTMeshoptCompression.EncoderMethod.QUANTIZE });
const io = new NodeIO().registerExtensions([KHRMaterialsUnlit, EXTMeshGPUInstancing, EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
await io.write(OUT, doc);
console.log('三角形(配置込み)', tris, 'bytes', fs.statSync(OUT).size);
