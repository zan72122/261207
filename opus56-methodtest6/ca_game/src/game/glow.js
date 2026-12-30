// 光る苔：迷路を作ったのと同じ格子の上で動く、もうひとつのセルオートマトン。
// 規則：消えているマスは、まわり8マスに光がとどいたマスが 1 つなら 35%、2 つ以上なら 80% の確率で光る。
//       光の元気は 1 マスごとに減り、土手をのぼるときは多く減る。一度光ったマスは消えない。
import * as THREE from 'three'; import { PAD, GSUB, CELL } from '../gen/board.js'; import { rng32 } from '../gen/ca.js'; import { U } from '../render/core.js';
export const TICK = .058;
export class Glow {
  constructor(G, b, look) {
    this.G = G; const w = this.w = G.gw, h = this.h = G.gh, n = w * h; this.s = G.gs; this.rnd = rng32(b.seed ^ 0x6106); this.on = new Uint8Array(n); this.e = new Float32Array(n); this.a = new Float32Array(n); this.cost = new Float32Array(n); this.tr = new Float32Array(n); this.src = new Float32Array(n); this.L = new Float32Array(n); this.M = new Float32Array(n); this.front = []; this.acc = 0; this.lt = 0; this.count = 0; this.floor = 0; this.sources = []; this.busy = 0; this.dirty = 1; this.listeners = [];
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const k = j * w + i, x = this.wx(i), z = this.wz(j), f = G.F(x, z), wet = G.sample(G.wet, x, z); this.cost[k] = i < 2 || j < 2 || i > w - 3 || j > h - 3 || f > .86 ? 99 : f < .46 ? (wet > .5 ? 1.25 : 1) : 1.6 + (f - .46) * 6; this.tr[k] = f < .5 ? .962 : f < .75 ? .90 : .80; if (f < .44) this.floor++; }
    this.data = new Uint16Array(n * 4); G.glowTex.dispose(); const t = new THREE.DataTexture(this.data, w, h, THREE.RGBAFormat, THREE.HalfFloatType); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; this.tex = G.glowTex = t; U.uGlow.value = t; const c = look.glow, m = Math.max(c.x, c.y, c.z); this.col = [c.x / m, c.y / m, c.z / m]; }
  wx(i) { return this.G.ox + (i + .5) * this.s; } wz(j) { return this.G.oz + (j + .5) * this.s; }
  idx(x, z) { const i = Math.min(this.w - 1, Math.max(0, Math.floor((x - this.G.ox) / this.s))), j = Math.min(this.h - 1, Math.max(0, Math.floor((z - this.G.oz) / this.s))); return j * this.w + i; }
  at(x, z) { return this.a[this.idx(x, z)]; }
  /** ここから光を広げる。energy = 何マス先まで届くか */
  ignite(x, z, energy) { const k = this.idx(x, z); for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const c = k + q * this.w + p; if (this.cost[c] > 9 && (p || q)) continue; if (!this.on[c]) { this.on[c] = 1; this.count++; } this.e[c] = Math.max(this.e[c], energy - Math.hypot(p, q)); this.front.push(c); } this.dirty = 1; }
  addSource(x, z, k) { const s = { c: this.idx(x, z), k, v: 0 }; this.sources.push(s); this.dirty = 1; return s; }
  /** 光がマスにとどいたら呼ぶ（小さなキノコ、動物、木） */
  watch(x, z, fn) { this.listeners.push({ c: this.idx(x, z), fn, done: false }); }
  tick() {
    const { w, on, e, cost, rnd } = this, next = [], seen = new Set(); const nb = [1, -1, w, -w, w + 1, w - 1, -w + 1, -w - 1];
    for (const c of this.front) { if (e[c] < 1) continue; let keep = false; for (let k = 0; k < 8; k++) { const d = c + nb[k], ne = e[c] - cost[d] * (k < 4 ? 1 : 1.414); if (ne <= 0 || ne <= e[d] + .75 || seen.has(d)) continue; let near = 0; for (let q = 0; q < 8; q++) if (on[d + nb[q]] && e[d + nb[q]] > ne) near++; if (rnd() < (near >= 2 ? .8 : .35)) { seen.add(d); if (!on[d]) { on[d] = 1; this.count++; } e[d] = ne; next.push(d); } else keep = true; } if (keep) next.push(c); }
    this.front = next; if (next.length) this.dirty = 1;
  }
  update(dt) {
    this.acc += dt; let n = 0; while (this.acc > TICK && n++ < 6) { this.acc -= TICK; if (this.front.length) this.tick(); }
    this.lt += dt; if (this.lt < .05) return; const st = Math.min(.2, this.lt); this.lt = 0; if (!this.dirty) return;
    const { a, on, src, L, M, tr, w, h } = this, N = w * h; let ch = 0; src.fill(0);
    for (let k = 0; k < N; k++) if (on[k]) { if (a[k] < 1) { a[k] = Math.min(1, a[k] + st * 1.35); ch = 1; } src[k] = a[k] * .021; }
    for (const s of this.sources) { const d = s.k - s.v; if (Math.abs(d) > .002) { s.v += d * Math.min(1, st * 4); ch = 1; } src[s.c] += s.v; }
    for (let it = 0; it < 3; it++) { for (let j = 1; j < h - 1; j++) for (let i = 1, k = j * w + 1; i < w - 1; i++, k++) { M[k] = src[k] + tr[k] * (.18 * (L[k - 1] + L[k + 1] + L[k - w] + L[k + w]) + .07 * (L[k - w - 1] + L[k - w + 1] + L[k + w - 1] + L[k + w + 1])); } let mx = 0; for (let k = 0; k < N; k += 7) mx = Math.max(mx, Math.abs(M[k] - L[k])); L.set(M); if (mx > .0015) ch = 1; }
    const D = this.data, H = THREE.DataUtils.toHalfFloat, [r, g, b] = this.col; for (let k = 0; k < N; k++) { const v = Math.min(2.2, L[k]); D[k * 4] = H(v * r); D[k * 4 + 1] = H(v * g); D[k * 4 + 2] = H(v * b); D[k * 4 + 3] = H(a[k]); } this.tex.needsUpdate = true;
    for (const l of this.listeners) if (!l.done && a[l.c] > .3) { l.done = true; l.fn(); } this.listeners = this.listeners.filter(l => !l.done); this.dirty = ch || this.front.length > 0;
  }
  /** 歩ける所のうち、光った割合 */
  coverage() { let q = 0; const { on, cost } = this; for (let k = 0; k < on.length; k++) if (on[k] && cost[k] < 1.3) q++; return q / Math.max(1, this.floor); }
}
