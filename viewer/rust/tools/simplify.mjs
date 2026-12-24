// dump.bin を読み、削減して、焼き込みの点(bake.bin)と中間データ(geo.json/geo.bin)を書く。
// 使い方: node simplify.mjs work
import fs from 'fs';
import { MeshoptSimplifier as S } from 'meshoptimizer';
await S.ready;
const W = process.argv[2] || 'work';

// ---------- 読み込み ----------
const fd = fs.openSync(`${W}/dump.bin`, 'r');
let pos = 0;
const read = (n) => { const b = Buffer.alloc(n); for (let o = 0; o < n;) o += fs.readSync(fd, b, o, n - o, pos + o); pos += n; return b; };
const u32 = () => read(4).readUInt32LE();
const f32s = (n) => { const b = read(n * 4); return new Float32Array(b.buffer, b.byteOffset, n); };
const u32s = (n) => { const b = read(n * 4); return new Uint32Array(b.buffer, b.byteOffset, n); };
const geoms = [];
for (let i = u32(); i > 0; i--) {
  const kind = u32(), a = u32(), b = u32();
  if (kind === 0) geoms.push({ v: f32s(a * 6), t: u32s(b * 3) });
  else geoms.push({ cp: f32s(a * 4), start: u32s(b + 1) });
}
const insts = [];
for (let i = u32(); i > 0; i--) {
  const name = read(u32()).toString();
  const g = u32(), x = Array.from(f32s(12));
  insts.push({ name, g, x });
}
const xp = (x, p) => [x[0] * p[0] + x[3] * p[1] + x[6] * p[2] + x[9], x[1] * p[0] + x[4] * p[1] + x[7] * p[2] + x[10], x[2] * p[0] + x[5] * p[1] + x[8] * p[2] + x[11]];
// 法線は余因子行列で変換
const xn = (x, n) => {
  const [a, b, c] = [x.slice(0, 3), x.slice(3, 6), x.slice(6, 9)];
  const cr = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  const m = [cr(b, c), cr(c, a), cr(a, b)];
  return norm([0, 1, 2].map((i) => m[0][i] * n[0] + m[1][i] * n[1] + m[2][i] * n[2]));
};
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (u, v) => [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
const norm = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

// ---------- 削減 ----------
// 使う頂点だけに詰める
function compact(v, idx) {
  const map = new Map(), out = [], t = new Uint32Array(idx.length);
  for (let i = 0; i < idx.length; i++) {
    let j = map.get(idx[i]);
    if (j === undefined) { j = map.size; map.set(idx[i], j); for (let k = 0; k < 6; k++) out.push(v[idx[i] * 6 + k]); }
    t[i] = j;
  }
  return { v: new Float32Array(out), t };
}
function simplify(g, target, flags = []) {
  const n = g.t.length / 3;
  if (n <= target) return compact(g.v, g.t);
  const want = Math.max(3, Math.round(target) * 3);
  const P = new Float32Array(g.v.length / 2), N = new Float32Array(g.v.length / 2);
  for (let i = 0; i < P.length / 3; i++) for (let k = 0; k < 3; k++) { P[i * 3 + k] = g.v[i * 6 + k]; N[i * 3 + k] = g.v[i * 6 + 3 + k]; }
  let [out] = S.simplifyWithAttributes(g.t, P, 3, N, 3, [0.3, 0.3, 0.3], null, want, 1.0, flags);
  if (out.length > want * 1.5 && !flags.includes('LockBorder')) [out] = S.simplifySloppy(g.t, P, 3, null, want, 1.0);
  return compact(g.v, out);
}
const world = (m, x) => {
  const v = new Float32Array(m.v.length);
  for (let i = 0; i < m.v.length; i += 6) {
    v.set(xp(x, m.v.subarray(i, i + 3)), i);
    v.set(xn(x, m.v.subarray(i + 3, i + 6)), i + 3);
  }
  const det = dot(x.slice(0, 3), cross(x.slice(3, 6), x.slice(6, 9)));
  const t = m.t.slice();
  if (det < 0) for (let i = 0; i < t.length; i += 3) { const a = t[i + 1]; t[i + 1] = t[i + 2]; t[i + 2] = a; }
  return { v, t };
};

// ---------- 視点(元の shots) ----------
const PRINCESS = [-0.63, 0, -0.2];
const hallCam = [-0.55, 1.66, 6.5];
const yaw = 52 * Math.PI / 180, fwd = [Math.sin(yaw), 0, Math.cos(yaw)];
const eye = [-0.5, 1.538, -0.18];
const headC = add(eye, fwd, -0.06);
const faceCam = [1.15, 1.62, 2.1]; // 肖像の視点
const isFace = (c) => c[1] > 1.4 && Math.hypot(c[0] - headC[0], c[2] - headC[2]) < 0.14 && dot(sub(c, headC), fwd) > 0.02;

// ---------- 出力 ----------
const groups = [];   // {name, cat, v(位置), t, bake(頂点→焼き点)}
const bake = [];     // f32×8
let nb = 0;
const point = (p, n, cam, eps, spp, twoSided, keep) => {
  const tc = norm(sub(cam, p));
  if (twoSided && dot(n, tc) < -0.1) n = [-n[0], -n[1], -n[2]];
  // keep: 背を向けていても必ず n の側から見る
  const v = dot(n, tc) > -0.2 ? norm(add(n, tc, keep ? 0.5 : 0.7)) : n;
  bake.push(...p, ...v, eps, spp);
  return nb++;
};
function emit(name, cat, m, o = {}) {
  const nv = m.v.length / 6, P = new Float32Array(nv * 3), B = new Uint32Array(nv), N = new Float32Array(nv * 3);
  const princess = o.cam === faceCam;
  let sign = 1;
  if (o.outward) {
    let s = 0;
    for (let i = 0; i < nv; i++) s += m.v[i * 6 + 3] * (m.v[i * 6] - PRINCESS[0]) + m.v[i * 6 + 5] * (m.v[i * 6 + 2] - PRINCESS[2]);
    sign = s < 0 ? -1 : 1;
    console.log(name, '外向き判定', s.toFixed(1), sign);
  }
  for (let i = 0; i < nv; i++) {
    const p = Array.from(m.v.subarray(i * 6, i * 6 + 3)), n = Array.from(m.v.subarray(i * 6 + 3, i * 6 + 6));
    P.set(p, i * 3); N.set(n, i * 3);
    // 衣装は面の表(外側)から焼く。背中側をカメラへ向けて裏返すと、裏地側の見え方になる
    B[i] = o.outward ? point(p, n.map((x) => x * sign), o.cam || hallCam, o.eps ?? 0.0007, o.spp ?? 48, false, true)
      : point(p, n, o.cam || hallCam, o.eps ?? 0.0007, o.spp ?? 48, o.two);
  }
  const g = { name, cat, p: P, t: m.t, b: B, n: N, two: !!o.two, princess, smooth: o.smooth ?? 1, ...o.extra };
  groups.push(g);
  return g;
}

const byName = {};
for (const i of insts) (byName[i.name] ||= []).push(i);
const G = (name) => geoms[byName[name][0].g];
const take = (name) => { const a = byName[name]; delete byName[name]; if (!a) throw new Error('無い: ' + name); return a; };

// 顔まわり: 肌の顔・眼・涙丘は一切削らない
{
  const [i] = take('肌'), m = world(geoms[i.g], i.x);
  const face = [], rest = [];
  for (let k = 0; k < m.t.length; k += 3) {
    const c = [0, 1, 2].map((a) => (m.v[m.t[k] * 6 + a] + m.v[m.t[k + 1] * 6 + a] + m.v[m.t[k + 2] * 6 + a]) / 3);
    (isFace(c) ? face : rest).push(m.t[k], m.t[k + 1], m.t[k + 2]);
  }
  emit('肌_顔', 'face', compact(m.v, new Uint32Array(face)), { cam: faceCam, spp: 96, eps: 0.0004, smooth: 2 });
  emit('肌', 'skin', simplify({ v: m.v, t: new Uint32Array(rest) }, 55000, ['LockBorder']), { cam: faceCam, spp: 64, two: false, smooth: 2 });
}
for (const i of take('眼')) emit('眼', 'eye', world(geoms[i.g], i.x), { cam: faceCam, spp: 24, eps: 0.00015, smooth: 0 });
for (const i of take('涙丘')) emit('涙丘', 'face', world(geoms[i.g], i.x), { cam: faceCam, spp: 48, eps: 0.0002, smooth: 0 });

const one = (name, cat, target, o = {}) => {
  const list = take(name);
  list.forEach((i, k) => emit(list.length > 1 ? `${name}${k}` : name, cat, simplify(world(geoms[i.g], i.x), target / list.length, o.flags || []), o));
};
const P2 = { cam: faceCam, two: true };
one('身頃', 'cloth', 55000, { ...P2, outward: true, spp: 48 });
one('スカート', 'cloth', 50000, { ...P2, outward: true, spp: 40 });
one('チュール', 'cloth', 100000, { ...P2, outward: true, spp: 64, smooth: 2 });
one('袖', 'sheer', 40000, { ...P2, spp: 64, smooth: 2 });
one('金の縁', 'metal', 18000, P2);
one('帯', 'cloth', 7000, { ...P2, outward: true });
one('飾りの金', 'metal', 24000, P2);
one('真珠', 'metal', 13640, P2);
one('ティアラの氷', 'ice', 8164, P2);
one('雪の躯体', 'hall', 35000, { spp: 40, smooth: 3 });
one('雪床', 'hall', 65000, { spp: 40, smooth: 2 });
one('水', 'water', 18000, { spp: 64, smooth: 2 });
one('氷柱', 'ice', 55000, { spp: 40 });
one('アーチの縁', 'ice', 22000, { spp: 32 });
one('組紐', 'ice', 18000, { spp: 32 });
one('窓の組紐', 'ice', 22000, { spp: 32 });
one('氷レンガ', 'ice', 30000, { spp: 32 });
one('つらら', 'ice', 7000, { spp: 32 });
one('台座', 'ice', 24000, { spp: 48 });
one('ユニコーン', 'ice', 100000, { spp: 64 });
one('彫刻の目', 'ice', 1600, { spp: 64 });
one('角', 'ice', 9000, { spp: 64 });
one('白鳥', 'ice', 40000, { spp: 48 });
one('白鳥の台', 'ice', 10000, { spp: 40 });
one('灯架の氷', 'ice', 12000, { spp: 32 });
one('ろうそく', 'props', 2000);
one('雫飾り', 'ice', 10000, { spp: 32, smooth: 0 });
one('燭台', 'ice', 4000, { spp: 32 });
one('燭台のろう', 'props', 1500);
one('灯籠', 'ice', 6000, { spp: 32 });
one('炎', 'flame', 4000, { spp: 8, smooth: 0 });

// ---------- 花: 形を共有して配置。色の違いは配置ごとの倍率で ----------
const flowers = [];
{
  const list = take('花').concat(take('髪の花').map((i) => ({ ...i, posy: true })));
  const by = new Map();
  for (const i of list) (by.get(i.g) || by.set(i.g, []).get(i.g)).push(i);
  const BUDGET = 215000;
  let w = 0;
  for (const [g, l] of by) if (!l[0].posy) w += l.length * Math.sqrt(geoms[g].t.length / 3);
  const k = BUDGET / w;
  for (const [g, l] of by) {
    const posy = !!l[0].posy;
    const m = simplify(geoms[g], posy ? 900 : Math.max(10, k * Math.sqrt(geoms[g].t.length / 3)), ['Prune']);
    // 代表の配置(中央のもの)で焼く
    const rep = l[l.length >> 1], wm = world(m, rep.x);
    const e = emit(`花${flowers.length}`, 'flower', wm, { spp: 32, two: true, smooth: 0, cam: posy ? faceCam : hallCam });
    groups.pop();
    // 配置ごとの明るさ: 数頂点を各配置でも焼く
    const nv = m.v.length / 6, pick = [...Array(Math.min(8, nv))].map((_, j) => Math.floor((j + 0.5) * nv / Math.min(8, nv)));
    const tint = l.map((i) => pick.map((j) => point(xp(i.x, m.v.subarray(j * 6, j * 6 + 3)), xn(i.x, m.v.subarray(j * 6 + 3, j * 6 + 6)), posy ? faceCam : hallCam, 0.0007, 10, true)));
    flowers.push({ p: m.v.filter((_, i) => i % 6 < 3), t: m.t, b: e.b, pick, tint, x: l.map((i) => i.x), posy });
  }
}

// ---------- 毛: 視点によらず見える向きの細い帯にする ----------
function ribbon(name, cat, g, strands, segs, widthOf, outward, o) {
  const P = [], B = [], T = [];
  for (const s of strands) {
    const a = g.start[s], n = g.start[s + 1] - a, m = Math.min(segs, n - 1);
    const pts = [];
    for (let k = 0; k <= m; k++) {
      const f = k / m * (n - 1), j = Math.min(n - 2, Math.floor(f)), u = f - j;
      pts.push([0, 1, 2, 3].map((c) => g.cp[(a + j) * 4 + c] * (1 - u) + g.cp[(a + j + 1) * 4 + c] * u));
    }
    const base = P.length / 3;
    for (let k = 0; k <= m; k++) {
      const p = pts[k].slice(0, 3);
      const tan = norm(sub(pts[Math.min(m, k + 1)], pts[Math.max(0, k - 1)]));
      const out = outward(p);
      const side = norm(cross(tan, out));
      const w = widthOf(pts[k][3], k / m) * 0.5;
      const bi = point(p, norm(add(out, tan, -dot(out, tan))), o.cam, pts[k][3] + 0.0003, o.spp, false);
      P.push(...add(p, side, -w), ...add(p, side, w));
      B.push(bi, bi);
      if (k < m) { const q = base + k * 2; T.push(q, q + 1, q + 3, q, q + 3, q + 2); }
    }
  }
  groups.push({ name, cat, p: new Float32Array(P), t: new Uint32Array(T), b: new Uint32Array(B), two: true, princess: true, smooth: 0 });
}
{
  take('まつ毛');
  const g = geoms[insts.find((i) => i.name === 'まつ毛').g];
  ribbon('まつ毛', 'lash', g, [...Array(g.start.length - 1).keys()], 99, (r) => Math.max(2 * r, 0.00007), () => fwd, { cam: faceCam, spp: 24 });
}
{
  take('髪');
  const g = geoms[insts.find((i) => i.name === '髪').g];
  const total = g.start.length - 1, want = 8000, step = total / want;
  let seed = 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const sel = [...Array(want)].map((_, k) => Math.min(total - 1, Math.floor((k + rnd()) * step)));
  ribbon('髪', 'hair', g, sel, 16, (r, t) => Math.max(r * 2 * 20, 0.0009) * (1 - 0.6 * t * t),
    (p) => norm(sub(p, [headC[0], Math.min(p[1], headC[1]), headC[2]])), { cam: faceCam, spp: 12 });
}
if (Object.keys(byName).length) throw new Error('未処理: ' + Object.keys(byName));

// ---------- 書き出し ----------
const chunks = [];
let off = 0;
const put = (a) => { const b = Buffer.from(a.buffer, a.byteOffset, a.byteLength); chunks.push(b); const r = [off, a.length]; off += b.length; return r; };
const meta = {
  groups: groups.map((g) => ({ name: g.name, cat: g.cat, two: g.two, princess: g.princess, smooth: g.smooth, p: put(g.p), t: put(g.t), b: put(g.b) })),
  flowers: flowers.map((f) => ({ p: put(f.p), t: put(f.t), b: put(f.b), pick: f.pick, tint: f.tint, x: f.x, posy: f.posy })),
  points: nb,
};
fs.writeFileSync(`${W}/geo.json`, JSON.stringify(meta));
fs.writeFileSync(`${W}/geo.bin`, Buffer.concat(chunks));
const hd = Buffer.alloc(4); hd.writeUInt32LE(nb);
const out = fs.openSync(`${W}/bake.bin`, 'w');
fs.writeSync(out, hd);
for (let i = 0; i < bake.length; i += 8 << 16) fs.writeSync(out, Buffer.from(new Float32Array(bake.slice(i, i + (8 << 16))).buffer));
const tri = (a) => a.reduce((s, g) => s + g.t.length / 3, 0);
const ft = flowers.reduce((s, f) => s + f.t.length / 3 * f.x.length, 0);
const cat = {};
for (const g of groups) cat[g.cat] = (cat[g.cat] || 0) + g.t.length / 3;
console.log(cat, 'flower', ft, 'total', tri(groups) + ft, 'points', nb);
