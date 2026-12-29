import { BufferGeometry, BufferAttribute, InstancedMesh, InstancedBufferAttribute, DynamicDrawUsage, DoubleSide, Vector3, Matrix4 } from 'three';
import { TAU, mix, lin, hyp } from './util.js';
import { eggMat, eggUni, SEEDS } from './mats.js';

// 殻の形。y=上、中心が原点
export const EH = 0.57, EW = 0.45;
const prof = (p) => [EW * Math.sin(p) * (1 - 0.13 * Math.cos(p)), EH * Math.cos(p)];
const fr = (x) => x - Math.floor(x), tri = (x) => Math.abs(fr(x) - 0.5) * 4 - 1;
const warp = (d) => [d[0] + 0.085 * tri(d[1] * 2.3 + 0.1) + 0.04 * tri(d[2] * 5.1 + 0.3), d[1] + 0.085 * tri(d[2] * 2.3 + 0.4) + 0.04 * tri(d[0] * 5.1 + 0.6), d[2] + 0.085 * tri(d[0] * 2.3 + 0.7) + 0.04 * tri(d[1] * 5.1 + 0.2)];
const ringEdge = (a) => 1.36 + 0.13 * tri((a * 11) / TAU) + 0.05 * tri((a * 4) / TAU + 0.3);
const seeds = []; for (let i = 0; i < SEEDS; i++) { const y = 1 - (2 * i + 1) / SEEDS, r = Math.sqrt(1 - y * y), a = i * 2.39996 + 0.35 * Math.sin(i * 4.7); seeds.push([r * Math.cos(a), y, r * Math.sin(a)]); }
eggUni.uSeed.value = seeds.map((s) => new Vector3(...s));
const cellOf = (d) => { const w = warp(d); let b = -1, m = 9; seeds.forEach((s, i) => { const q = hyp(w[0] - s[0], w[1] - s[1], w[2] - s[2]); if (q < m) { m = q; b = i; } }); return b; };
// 方向 d → 殻の上の点と法線
function eggAt(d) {
  const psi = Math.acos(Math.max(-1, Math.min(1, d[1]))), th = Math.atan2(d[2], d[0]); let p = psi;
  for (let i = 0; i < 6; i++) p -= Math.atan2(Math.sin(p) * (1 - 0.13 * Math.cos(p)), Math.cos(p)) - psi;
  const [r, y] = prof(p), [r1, y1] = prof(p + 0.01), [r0, y0] = prof(p - 0.01); let nr = -(y1 - y0), ny = r1 - r0; const l = hyp(nr, ny) || 1; nr /= l; ny /= l;
  return [[r * Math.cos(th), y, r * Math.sin(th)], [nr * Math.cos(th), ny, nr * Math.sin(th)]];
}
// 中心方向 c のまわりに、縁までの角度 edge(θ) の一枚を作る（外・内・割れ口の3面）
function patch(c, T, edge, rings) {
  const u = Math.abs(c[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0]; const x = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], nz = (a) => { const l = hyp(...a); return a.map((v) => v / l); }, e1 = nz(x(u, c)), e2 = x(c, e1);
  const dir = (a, t) => { const s = Math.sin(a), k = Math.cos(a), p = Math.cos(t), q = Math.sin(t); return [0, 1, 2].map((i) => c[i] * k + (e1[i] * p + e2[i] * q) * s); };
  const P = [], N = [], A = [], In = [], I = [], TH = 0.03; const put = (p, n, a, i) => { P.push(...p); N.push(...n); A.push(...a); In.push(i); return P.length / 3 - 1; };
  const Eg = []; for (let j = 0; j < T; j++) Eg.push(edge((j / T) * TAU, dir));
  const grid = (off, inn) => { const o = []; for (const r of rings) { const row = []; for (let j = 0; j < T; j++) { const [p, n] = eggAt(dir(Eg[j] * r, (j / T) * TAU)); row.push(put(p.map((v, i) => v - n[i] * off), inn ? n.map((v) => -v) : n, p, inn)); } o.push(row); } const [p, n] = eggAt(c); const m = put(p.map((v, i) => v - n[i] * off), inn ? n.map((v) => -v) : n, p, inn); for (let j = 0; j < T; j++) { const k = (j + 1) % T; inn ? I.push(m, o[0][k], o[0][j]) : I.push(m, o[0][j], o[0][k]); for (let r = 1; r < rings.length; r++) { const a = o[r - 1][j], b = o[r - 1][k], q = o[r][j], w = o[r][k]; inn ? I.push(a, b, q, b, w, q) : I.push(a, q, b, b, q, w); } } return o[rings.length - 1]; };
  const a = grid(0, 0), b = grid(TH, 1);
  for (let j = 0; j < T; j++) { const k = (j + 1) % T, g = (i) => P.slice(i * 3, i * 3 + 3), t = [g(a[j]), g(a[k]), g(b[j]), g(b[k])], d1 = t[1].map((v, i) => v - t[0][i]), d2 = t[2].map((v, i) => v - t[0][i]), n = nz(x(d2, d1)); const s = [put(t[0], n, t[0], 1), put(t[1], n, t[1], 1), put(t[2], n, t[2], 1), put(t[3], n, t[3], 1)]; I.push(s[0], s[2], s[1], s[1], s[2], s[3]); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aP', new BufferAttribute(new Float32Array(A), 3)); g.setAttribute('aIn', new BufferAttribute(new Float32Array(In), 1)); g.setIndex(I); return g;
}
function wholeEgg() {
  const P = [], N = [], I = [], a = 40, b = 28; for (let j = 0; j <= b; j++) for (let i = 0; i <= a; i++) { const p = (j / b) * Math.PI, t = (i / a) * TAU, [q, n] = eggAt([Math.sin(p) * Math.cos(t), Math.cos(p), Math.sin(p) * Math.sin(t)]); P.push(...q); N.push(...n); }
  for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const q = j * (a + 1) + i; I.push(q, q + 1, q + a + 1, q + 1, q + a + 2, q + a + 1); }
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new BufferAttribute(new Float32Array(N), 3)); g.setAttribute('aP', new BufferAttribute(new Float32Array(P), 3)); g.setAttribute('aIn', new BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I); return g;
}

// ── たまごの種類。chick はかえるヒナの色、yolk は黄身の色
export const TYPES = [
  { c: 0xfff1dc, d: 0xe3bd8d, p: 0, chick: 0xffdc4e, yolk: 0xffc22a }, { c: 0xe6ab7c, d: 0x9c5c38, p: 1, chick: 0xf0a860, yolk: 0xffab22 }, { c: 0x9ddbea, d: 0x4f86a0, p: 1, chick: 0x8fd3f5, yolk: 0xffcf38 },
  { c: 0xffb3c7, d: 0xffffff, p: 2, chick: 0xffa6c4, yolk: 0xffb634 }, { c: 0xcbb5f3, d: 0x8d70d8, p: 3, chick: 0xc7adf5, yolk: 0xffc430 }, { c: 0xb4e9c4, d: 0x5fc08f, p: 4, chick: 0x9fe6bb, yolk: 0xffca2c }, { c: 0xffc62e, d: 0xf59a12, p: 5, chick: 0xffd640, yolk: 0xffd84a },
];
const LC = TYPES.map((t) => [lin(t.c), lin(t.d)]);

class Inst {
  constructor(scene, geo, mat, cap, cast = true) { const g = geo; this.m = new InstancedMesh(g, mat, cap); this.m.frustumCulled = false; this.m.castShadow = cast; this.m.receiveShadow = true; this.m.instanceMatrix.setUsage(DynamicDrawUsage); this.cap = cap; this.a = {}; for (const [k, n] of [['iC', 3], ['iD', 3], ['iE', 4]]) { const b = new InstancedBufferAttribute(new Float32Array(cap * n), n); b.setUsage(DynamicDrawUsage); g.setAttribute(k, b); this.a[k] = b; } this.n = 0; scene.add(this.m); }
  push(M, type, sd, crack = 0, ring = 0, glow = 0) { if (this.n >= this.cap) return; const i = this.n++, [c, d] = LC[type]; this.m.setMatrixAt(i, M); this.a.iC.set(c, i * 3); this.a.iD.set(d, i * 3); this.a.iE.setXYZW(i, TYPES[type].p + (sd % 0.98), crack, ring, glow); }
  end() { this.m.count = this.n; this.m.visible = this.n > 0; if (this.n) { this.m.instanceMatrix.needsUpdate = true; for (const k in this.a) this.a[k].needsUpdate = true; } this.n = 0; }
}
export class EggSet {
  constructor(scene) {
    const m = eggMat(), m2 = eggMat({ side: DoubleSide }); this.whole = new Inst(scene, wholeEgg(), m, 30);
    this.cap = new Inst(scene, patch([0, 1, 0], 88, (t, dir) => { const d = dir(1, t); return ringEdge(Math.atan2(d[2], d[0])); }, [0.25, 0.5, 0.75, 1]), m2, 56);
    this.cup = new Inst(scene, patch([0, -1, 0], 88, (t, dir) => { const d = dir(1, t); return Math.PI - ringEdge(Math.atan2(d[2], d[0])); }, [0.25, 0.5, 0.75, 1]), m2, 40);
    // こなごな用のかけら
    this.shard = seeds.map((s, i) => { const g = patch(s, 40, (t, dir) => { let a = 0.05; while (a < 1.3 && cellOf(dir(a, t)) === i) a += 0.05; let lo = a - 0.05, hi = a; for (let k = 0; k < 6; k++) { const m = (lo + hi) / 2; cellOf(dir(m, t)) === i ? (lo = m) : (hi = m); } return Math.max(0.04, lo); }, [0.5, 1]); const [p] = eggAt(s), c = p.map((v) => v * 0.93); g.translate(-c[0], -c[1], -c[2]); const o = new Inst(scene, g, m2, 6); o.c = c; o.d = s; return o; });
    this.M = new Matrix4();
  }
  end() { this.whole.end(); this.cap.end(); this.cup.end(); for (const s of this.shard) s.end(); }
}
export const eggLookSeed = (n) => (n * 0.137) % 0.97;
