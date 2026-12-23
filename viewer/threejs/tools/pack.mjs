// node pack.mjs  — .cache/bake/*.bin を仕上げ階調・簡略化・量子化して ../scene.glb にする
import fs from 'fs'; import path from 'path';
import sharp from 'sharp';
import * as THREE from 'three';
import { MeshBVH } from 'three-mesh-bvh';
import { MeshoptSimplifier, MeshoptEncoder } from 'meshoptimizer';
import { Document, NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS, KHRMaterialsUnlit } from '@gltf-transform/extensions';
import { meshopt, prune } from '@gltf-transform/functions';

const HERE = path.dirname(new URL(import.meta.url).pathname);
const IN = path.resolve(HERE, process.argv[2] || '../.cache/bake'); const OUT = path.resolve(HERE, '../scene.glb');
const EXPOSURE = .66; // 元の presets.full の露出
await MeshoptSimplifier.ready; await MeshoptEncoder.ready;

const read = (f) => {
  const b = fs.readFileSync(path.join(IN, f)); const hl = b.readUInt32LE(0); const head = JSON.parse(b.subarray(4, 4 + hl)); let off = 4 + hl; const A = {};
  const T = { Float32Array, Uint32Array, Uint16Array };
  for (const a of head.arrays) { const C = T[a.type]; const n = a.len * C.BYTES_PER_ELEMENT; A[a.k] = new C(b.buffer.slice(b.byteOffset + off, b.byteOffset + off + n)); off += n; }
  return { ...head, A, file: f.slice(0, -4) };
};

// ---------- 元の engine.js (mOut) と同じ仕上げ: ACESFilmic → OKLab 階調 → sRGB ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const fit = (v) => (v * (v + .0245786) - .000090537) / (v * (.983729 * v + .4329510) + .238081);
const toSrgb = (c) => c <= .0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - .055;
const toLin = (c) => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4);
function grade(r, g, b, out) { // HDR linear → 表示 sRGB (0..1)
  const k = EXPOSURE / .6; r *= k; g *= k; b *= k; if (!(r >= 0)) r = 0; if (!(g >= 0)) g = 0; if (!(b >= 0)) b = 0;
  const x = fit(.59719 * r + .35458 * g + .04823 * b), y = fit(.07600 * r + .90834 * g + .01566 * b), z = fit(.02840 * r + .13383 * g + .83777 * b);
  r = clamp(1.60475 * x - .53108 * y - .07367 * z); g = clamp(-.10208 * x + 1.10813 * y - .00605 * z); b = clamp(-.00327 * x - .07276 * y + 1.07602 * z);
  const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b);
  let L = .2104542553 * l + .793617785 * m - .0040720468 * s, A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s;
  const pv = .72; L = L < pv ? pv * Math.pow(Math.max(L, 0) / pv, 1.42) : 1 - (1 - pv) * Math.pow(Math.max(1 - L, 0) / (1 - pv), 1.18); A *= 1.1; B *= 1.1; L = .070 + L * (.972 - .070);
  const hi = sm(.86, .97, L), lo = 1 - sm(.12, .42, L); A += lo * .012 * .8; B += lo * -.035 * .8;
  const ch = Math.hypot(A, B), w = hi * (B + .004 >= 0 ? 1 : 0); const ta = -.012 + (-.002 + .012) * w, tb = -.018 + (.013 + .018) * w; const need = .011;
  if (ch < need) { let na = ta + A * .5, nb = tb + B * .5; const nl = Math.hypot(na, nb) || 1; A += na / nl * (need - ch); B += nb / nl * (need - ch); }
  const l3 = (L + .3963377774 * A + .2158037573 * B) ** 3, m3 = (L - .1055613458 * A - .0638541728 * B) ** 3, s3 = (L - .0894841775 * A - 1.291485548 * B) ** 3;
  out[0] = toSrgb(clamp(4.0767416621 * l3 - 3.3077115913 * m3 + .2309699292 * s3));
  out[1] = toSrgb(clamp(-1.2684380046 * l3 + 2.6097574011 * m3 - .3413193965 * s3));
  out[2] = toSrgb(clamp(-.0041960863 * l3 - .7034186147 * m3 + 1.707614701 * s3));
  return out;
}
const vcol = (col) => { const n = col.length / 4, o = new Float32Array(n * 4), t = [0, 0, 0]; for (let i = 0; i < n; i++) { grade(col[i * 4], col[i * 4 + 1], col[i * 4 + 2], t); for (let c = 0; c < 3; c++) o[i * 4 + c] = toLin(t[c]); o[i * 4 + 3] = clamp(col[i * 4 + 3]); } return o; };

// 焼きむらを取る: 色の近い隣どうしだけを平均する(唇や眉の境目は残る)
function smooth(A, iters) {
  const n = A.col.length / 4, I = A.idx; const ch = (c, i, k) => Math.cbrt(Math.max(0, c[i * 4 + k]));
  for (let it = 0; it < iters; it++) {
    const src = A.col.slice(), sum = src.slice(), w = new Float32Array(n).fill(1);
    const add = (a, b) => { let d2 = 0; for (let c = 0; c < 3; c++) d2 += (ch(src, a, c) - ch(src, b, c)) ** 2; const k = Math.exp(-d2 / .006); w[a] += k; for (let c = 0; c < 4; c++) sum[a * 4 + c] += src[b * 4 + c] * k; };
    for (let t = 0; t < I.length; t += 3) for (let e = 0; e < 3; e++) { const a = I[t + e], b = I[t + (e + 1) % 3]; add(a, b); add(b, a); }
    for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) A.col[i * 4 + c] = sum[i * 4 + c] / w[i];
  }
}

// 表示色が target(sRGB 0-255) になる HDR を逆算する
function invGrade(target) { const x = [.4, .25, .12], t = [0, 0, 0]; for (let it = 0; it < 200; it++) { grade(...x, t); for (let c = 0; c < 3; c++) x[c] *= Math.pow((target[c] / 255 + .02) / (t[c] + .02), .7); } return x; }
// 髪: 帯にすると内側の毛が赤黒く、外側が白っぽく出る。明暗の幅を圧縮し、色味は元の静止画の金色へ寄せる
function goldHair(col) {
  const T = invGrade([182, 130, 76]); const lum = (r, g, b) => .3 * r + .59 * g + .11 * b; const lt = lum(...T);
  let sum = 0; for (let i = 0; i < col.length; i += 4) sum += Math.log(lum(col[i], col[i + 1], col[i + 2]) + 1e-3); const mean = Math.exp(sum / (col.length / 4));
  for (let i = 0; i < col.length; i += 4) { const l = lum(col[i], col[i + 1], col[i + 2]) + 1e-4; const k = Math.pow(l / mean, .75); for (let c = 0; c < 3; c++) col[i + c] = k * (.75 * T[c] + .25 * col[i + c] / l * lt); }
}

// ---------- 簡略化(頂点色・UV・法線を保つ) ----------
function compact(idx, attrs) { // 使う頂点だけ残す
  const n = attrs.position[0].length / attrs.position[1]; const map = new Int32Array(n).fill(-1); let m = 0; const I = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) { let j = map[idx[i]]; if (j < 0) j = map[idx[i]] = m++; I[i] = j; }
  const out = {}; for (const [k, [a, s]] of Object.entries(attrs)) { const o = new a.constructor(m * s); for (let v = 0; v < n; v++) if (map[v] >= 0) for (let c = 0; c < s; c++) o[map[v] * s + c] = a[v * s + c]; out[k] = [o, s]; }
  return { idx: I, attrs: out };
}
function simplify(idx, attrs, target, error, weighted) {
  if (idx.length / 3 <= target) return { idx, attrs };
  const n = attrs.position[0].length / 3; const list = weighted.filter(([k]) => attrs[k]); const stride = list.reduce((a, [k]) => a + Math.min(attrs[k][1], 4), 0);
  const va = new Float32Array(n * stride); const weights = []; let o = 0;
  for (const [k, w] of list) { const [a, s] = attrs[k]; for (let v = 0; v < n; v++) for (let c = 0; c < s; c++) va[v * stride + o + c] = a[v * s + c]; for (let c = 0; c < s; c++) weights.push(w); o += s; }
  const [res] = MeshoptSimplifier.simplifyWithAttributes(idx, attrs.position[0], 3, va, stride, weights, null, Math.floor(target) * 3, error, ['ErrorAbsolute']);
  return compact(res, attrs);
}
const merge = (list) => { // [{idx,attrs}] を1つに
  const keys = Object.keys(list[0].attrs); const N = list.reduce((a, m) => a + m.attrs.position[0].length / 3, 0); const NI = list.reduce((a, m) => a + m.idx.length, 0);
  const attrs = {}; for (const k of keys) attrs[k] = [new (list[0].attrs[k][0].constructor)(N * list[0].attrs[k][1]), list[0].attrs[k][1]];
  const idx = new Uint32Array(NI); let v = 0, q = 0;
  for (const m of list) { for (const k of keys) attrs[k][0].set(m.attrs[k][0], v * attrs[k][1]); for (let i = 0; i < m.idx.length; i++) idx[q++] = m.idx[i] + v; v += m.attrs.position[0].length / 3; }
  return { idx, attrs };
};

// ---------- glTF ----------
const doc = new Document(); const buf = doc.createBuffer(); const scene = doc.createScene('ice-palace'); doc.getRoot().setDefaultScene(scene);
const unlitExt = doc.createExtension(KHRMaterialsUnlit);
const mats = {};
function material(name, o = {}) {
  if (mats[name]) return mats[name];
  const m = doc.createMaterial(name).setExtension('KHR_materials_unlit', unlitExt.createUnlit()).setMetallicFactor(0).setRoughnessFactor(1);
  if (o.double) m.setDoubleSided(true); if (o.blend) m.setAlphaMode('BLEND'); if (o.color) m.setBaseColorFactor(o.color); if (o.tex) m.setBaseColorTexture(o.tex);
  return mats[name] = m;
}
let totalTri = 0, totalVert = 0;
function addMesh(name, { idx, attrs }, mat, extras) {
  const prim = doc.createPrimitive().setMaterial(mat); const n = attrs.position[0].length / 3;
  const set = (sem, a, type, norm = false) => prim.setAttribute(sem, doc.createAccessor().setArray(a).setType(type).setNormalized(norm).setBuffer(buf));
  set('POSITION', attrs.position[0], 'VEC3');
  if (attrs.normal) set('NORMAL', attrs.normal[0], 'VEC3');
  if (attrs.color) { const [a, s] = attrs.color; const u = new Uint8Array(n * s); for (let i = 0; i < u.length; i++) u[i] = Math.round(clamp(a[i]) * 255); set('COLOR_0', u, s === 4 ? 'VEC4' : 'VEC3', true); }
  if (attrs.uv) set('TEXCOORD_0', attrs.uv[0], 'VEC2');
  if (attrs.thick) set('_THICK', Uint8Array.from(attrs.thick[0], x => Math.round(clamp(x) * 255)), 'SCALAR', true);
  prim.setIndices(doc.createAccessor().setArray(n > 65535 ? idx : Uint16Array.from(idx)).setType('SCALAR').setBuffer(buf));
  const node = doc.createNode(name).setMesh(doc.createMesh(name).addPrimitive(prim)); if (extras) node.setExtras(extras); scene.addChild(node);
  totalTri += idx.length / 3; totalVert += n; console.log(name.padEnd(28), 'tri', idx.length / 3, 'vert', n);
}
const rgb = (c4, n) => { const o = new Float32Array(n * 3); for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) o[i * 3 + c] = c4[i * 4 + c]; return o; };

const files = fs.readdirSync(IN).filter(f => f.endsWith('.bin')).sort();
const groups = {}; const push = (g, m) => (groups[g] ||= []).push(m);
for (const f of files) {
  const d = read(f); const A = d.A; const cls = d.cls;
  if (d.tex) { // ---------- 広間: テクスチャ
    const [w, h] = d.tex; const img = A.img; const px = Buffer.alloc(w * h * 3); const full = new Uint8Array(w * h); const t = [0, 0, 0];
    for (let i = 0; i < w * h; i++) { if (img[i * 4 + 3] <= .001) continue; full[i] = 1; grade(img[i * 4], img[i * 4 + 1], img[i * 4 + 2], t); for (let c = 0; c < 3; c++) px[i * 3 + c] = Math.round(t[c] * 255); }
    let front = []; for (let i = 0; i < w * h; i++) if (!full[i]) front.push(i); // 縁を広げて継ぎ目を防ぐ
    for (let it = 0; it < 12 && front.length; it++) { const next = [], fill = []; for (const i of front) { const x = i % w, y = (i / w) | 0; let n = 0, r = 0, g = 0, b = 0; for (const j of [x > 0 ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y > 0 ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && full[j]) { n++; r += px[j * 3]; g += px[j * 3 + 1]; b += px[j * 3 + 2]; } if (n) { px[i * 3] = r / n; px[i * 3 + 1] = g / n; px[i * 3 + 2] = b / n; fill.push(i); } else next.push(i); } for (const i of fill) full[i] = 1; front = next; }
    { let r = 0, g = 0, b = 0, n = 0; for (let i = 0; i < w * h; i += 97) if (full[i]) { r += px[i * 3]; g += px[i * 3 + 1]; b += px[i * 3 + 2]; n++; } for (const i of front) { px[i * 3] = r / n; px[i * 3 + 1] = g / n; px[i * 3 + 2] = b / n; } }
    const jpg = await sharp(px, { raw: { width: w, height: h, channels: 3 } }).jpeg({ quality: 88, chromaSubsampling: '4:4:4' }).toBuffer();
    const tex = doc.createTexture(d.name).setImage(jpg).setMimeType('image/jpeg');
    let m = { idx: A.idx, attrs: { position: [A.pos, 3], uv: [A.uv, 2] } };
    const target = { hall_vault: 70000, hall_floor: 70000, hall_nicheL: 45000, hall_nicheR: 45000 }[d.name] || (d.name.startsWith('hall_rib') ? 8000 : 20000);
    if (d.name !== 'hall_bricks' && d.name !== 'hall_mortar') m = simplify(m.idx, m.attrs, target, .006, [['uv', .5]]);
    addMesh(d.name, m, material(d.name, { double: true, tex }), { cls: 'hall' });
    continue;
  }
  if (cls === 'water' || cls === 'drops' || cls === 'crystal' || cls === 'flame') { const gem = cls === 'crystal' && d.layer === 1; push(gem ? (d.sig[1] > 20 ? 'gem_ruby' : 'gem_rose') : cls, { idx: A.idx, attrs: { position: [A.pos, 3], normal: [A.nor, 3] } }); continue; }
  if (cls === 'hair') { // 帯を組み立てる(頂点色は中心線で焼いたもの)
    // 帯は元の管より内側の毛も同じ太さで見えるため暗く出る。元の静止画の金色に合わせて持ち上げる
    if (d.name === 'hair') goldHair(A.col);
    const wk = d.name === 'hair' ? 1.25 : 1;
    const col = vcol(A.col); const n = A.pos.length / 3; const pos = new Float32Array(n * 6), c = new Float32Array(n * 6); const idx = []; let o = 0;
    for (const L of A.lens) { for (let k = 0; k < L; k++) { const i = o + k; for (let s = 0; s < 2; s++) for (let q = 0; q < 3; q++) { pos[(i * 2 + s) * 3 + q] = A.pos[i * 3 + q] + A.side[i * 3 + q] * wk * (s ? 1 : -1); c[(i * 2 + s) * 3 + q] = col[i * 4 + q]; } if (k < L - 1) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } o += L; }
    push('hair', { idx: Uint32Array.from(idx), attrs: { position: [pos, 3], color: [c, 3] } }); continue;
  }
  if (cls === 'skin') for (let i = 0; i < A.col.length; i += 4) { A.col[i] *= 1.12; A.col[i + 2] *= .88; } // 元の静止画の肌の暖かさに合わせる
  if (cls === 'skin') for (let i = 0; i < A.col.length; i += 4) { const lip = sm(1.55, 2.1, A.col[i] / (A.col[i + 1] + 1e-4)); A.col[i + 1] *= 1 - .20 * lip; A.col[i + 2] *= 1 - .12 * lip; } // 唇の彩度
  if (cls === 'skin' || cls === 'cloth') smooth(A, cls === 'skin' ? 3 : 2);
  const col = vcol(A.col); const n = A.pos.length / 3;
  const base = { idx: A.idx, attrs: { position: [A.pos, 3], color: [rgb(col, n), 3] } };
  if (cls === 'skin') push('skin', base);
  else if (cls === 'eye') push('eye', base);
  else if (cls === 'cloth') {
    const k = d.name.slice(6); const sheer = /tulle|puff|cuff|ruffle/.test(k);
    const target = { skirt: 170000, tulle: 110000, bodice: 70000, puffL: 35000, puffR: 35000, ruffle: 24000 }[k] || 1e9;
    let m = sheer ? { idx: A.idx, attrs: { position: [A.pos, 3], color: [col, 4] } } : base;
    m = simplify(m.idx, m.attrs, target, .004, [['color', .03]]);
    push(sheer ? 'sheer' : 'cloth', m);
  } else if (cls === 'flora' || cls === 'petal') push(cls, simplify(base.idx, base.attrs, base.idx.length / 3 * (cls === 'petal' ? .3 : .45), .0012, [['color', .02]]));
  else if (cls === 'pearl') push('pearl', simplify(base.idx, base.attrs, base.idx.length / 3 * .5, .0006, [['color', .005]]));
  else if (cls === 'metal') push('metal', { idx: A.idx, attrs: { ...base.attrs, normal: [A.nor, 3] } });
  else if (cls === 'ice') {
    const kind = d.name.slice(4);
    const target = { arch: 140000, col: 116424, swan: 130000, chand: 70000, unicorn: 220000 }[kind] || 80000;
    const m = simplify(A.idx, { position: [A.pos, 3], normal: [A.nor, 3], color: [rgb(col, n), 3] }, target, .003, [['normal', .012], ['color', .02]]);
    // 厚み: 表面から内向きに反対側の面まで
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(m.attrs.position[0], 3)); g.setIndex(new THREE.BufferAttribute(m.idx.slice(), 1)); const bvh = new MeshBVH(g); const ray = new THREE.Ray();
    const nv = m.attrs.position[0].length / 3; const th = new Float32Array(nv), P = m.attrs.position[0], N = m.attrs.normal[0];
    for (let i = 0; i < nv; i++) { ray.direction.set(-N[i * 3], -N[i * 3 + 1], -N[i * 3 + 2]).normalize(); ray.origin.set(P[i * 3], P[i * 3 + 1], P[i * 3 + 2]).addScaledVector(ray.direction, .002); const h = bvh.raycastFirst(ray, THREE.DoubleSide); th[i] = (h ? h.distance : .02) / .5; }
    m.attrs.thick = [th, 1];
    addMesh('ice_' + d.file, m, material('ice_' + kind, { blend: true, color: [1, 1, 1, .82] }), { cls: 'ice', kind, layer: d.layer });
  } else console.log('skip', d.file);
}
const G = {
  skin: ['skin', {}], eye: ['eye', {}], cloth: ['cloth', { double: true }], sheer: ['sheer', { double: true, blend: true }], hair: ['hair', { double: true }],
  flora: ['flora', { double: true }], petal: ['petal', { double: true }], pearl: ['pearl', {}], metal: ['metal', {}],
  water: ['water', { blend: true, color: [.05, .12, .16, .45] }], drops: ['drops', { blend: true, color: [.75, .88, .93, .4] }],
  crystal: ['crystal', { blend: true, color: [.72, .84, .9, .45] }], gem_ruby: ['gem_ruby', { color: [.33, .012, .09, 1] }], gem_rose: ['gem_rose', { blend: true, color: [.85, .42, .52, .8] }], flame: ['flame', { color: [1, .86, .55, 1] }],
};
for (const [k, list] of Object.entries(groups)) { const [name, o] = G[k]; addMesh(name, merge(list), material(name, o), { cls: name }); }
console.log('total tri', totalTri, 'vert', totalVert);
await doc.transform(prune({ keepAttributes: true }), meshopt({ encoder: MeshoptEncoder, level: 'medium', quantizePosition: 16, quantizeNormal: 8, quantizeTexcoord: 14 }));
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder });
await io.write(OUT, doc);
console.log('wrote', OUT, (fs.statSync(OUT).size / 1e6).toFixed(1) + 'MB');
