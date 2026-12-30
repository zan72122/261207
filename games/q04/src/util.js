import * as THREE from 'three';
export const V3 = THREE.Vector3;
export const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;
export const ease = {
  io: t => t * t * (3 - 2 * t), o: t => 1 - (1 - t) ** 3, i: t => t * t * t,
  back: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; },
  elastic: t => t <= 0 ? 0 : t >= 1 ? 1 : 2 ** (-9 * t) * Math.sin((t * 9 - .75) * TAU / 3) + 1,
};
export function rng(seed) { let s = seed >>> 0; return () => { let t = (s = (s + 0x6D2B79F5) >>> 0); t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// 色はすべて OKLCH（明るさ・鮮やかさ・色相）で決め、描画用の線形RGBにする
export function okl(L, C, h) {
  const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [clamp(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, 0, 1), clamp(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, 0, 1), clamp(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s, 0, 1)];
}
export function ok(L, C, h) { const c = okl(L, C, h); const o = new THREE.Color(); o.r = c[0]; o.g = c[1]; o.b = c[2]; return o; }
export const css = (L, C, h, a = 1) => `rgba(${okl(L, C, h).map(v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055))).join(',')},${a})`;
export const mix3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// 台本を進める係。ジェネレータで書いた手順を、ゲーム内時計だけで動かす（早送り検証でも結果が変わらない）
export class Flow {
  constructor() { this.jobs = []; }
  run(gen) { const j = { stack: [gen], wait: 0, cond: null, dead: false, t: 0 }; this.jobs.push(j); this.step(j, 0); return j; }
  update(dt) { for (const j of this.jobs.slice()) if (!j.dead) this.step(j, dt); this.jobs = this.jobs.filter(j => !j.dead); }
  step(j, dt) {
    j.t += dt;
    if (j.wait > 0) { j.wait -= dt; if (j.wait > 0) return; }
    if (j.cond) { if (!j.cond(dt)) return; j.cond = null; }
    for (let guard = 0; guard < 200; guard++) {
      const g = j.stack[j.stack.length - 1]; if (!g) { j.dead = true; return; }
      const r = g.next(j.ret); j.ret = undefined;
      if (r.done) { j.stack.pop(); j.ret = r.value; continue; }
      const y = r.value;
      if (typeof y === 'number') { j.wait = y; return; }
      if (typeof y === 'function') { if (y(0)) continue; j.cond = y; return; }
      if (y && y.next) { j.stack.push(y); continue; }
      if (y && y.stack) { j.cond = () => y.dead; if (y.dead) { j.cond = null; continue; } return; }
      return;
    }
  }
}
// 秒数 d をかけて f(0→1) を呼ぶ
export function* over(d, f, e = ease.io) { let t = 0; f(e(0)); yield dt => { t += dt; f(e(clamp(t / d))); return t >= d; }; f(e(1)); }

export function mergeGeos(list) { // position / normal / color だけの簡単な結合
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; }
  const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, k = 0;
  for (const g of list) {
    const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color; P.set(p.array.subarray(0, p.count * 3), o * 3); N.set(n.array.subarray(0, p.count * 3), o * 3);
    if (c) C.set(c.array.subarray(0, p.count * 3), o * 3); else C.fill(1, o * 3, (o + p.count) * 3);
    if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.array[i] + o; else for (let i = 0; i < p.count; i++) I[k++] = i + o;
    o += p.count;
  }
  const r = new THREE.BufferGeometry(); r.setAttribute('position', new THREE.BufferAttribute(P, 3)); r.setAttribute('normal', new THREE.BufferAttribute(N, 3)); r.setAttribute('color', new THREE.BufferAttribute(C, 3)); r.setIndex(new THREE.BufferAttribute(I, 1)); return r;
}
export function tint(g, c, c2, axis = 1) { // 単色、または下→上のグラデーションを頂点色に焼く
  const p = g.attributes.position, n = p.count, a = new Float32Array(n * 3); const A = Array.isArray(c) ? c : [c.r, c.g, c.b], B = c2 ? (Array.isArray(c2) ? c2 : [c2.r, c2.g, c2.b]) : A;
  let lo = 1e9, hi = -1e9; if (c2) for (let i = 0; i < n; i++) { const v = p.array[i * 3 + axis]; lo = Math.min(lo, v); hi = Math.max(hi, v); }
  for (let i = 0; i < n; i++) { const t = c2 ? (p.array[i * 3 + axis] - lo) / (hi - lo || 1) : 0; for (let k = 0; k < 3; k++) a[i * 3 + k] = A[k] + (B[k] - A[k]) * t; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3)); return g;
}
