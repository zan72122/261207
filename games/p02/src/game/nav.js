// 歩ける所の格子（0.25 m）。A* で道を探し、まっすぐ行ける所は糸を張るように縮める
export class Nav {
  constructor(world) {
    const v = world.info.nav; this.n = v.n; this.half = v.half; this.step = v.step; this.ok = world.arr(Uint8Array, v.ok); const h = world.arr(Int16Array, v.h); this.h = new Float32Array(h.length); for (let i = 0; i < h.length; i++) this.h[i] = h[i] / 1000;
    this.open = new Uint8Array(8); this.open[1] = 1; const N = this.n * this.n; this.g = new Float32Array(N); this.from = new Int32Array(N); this.mark = new Uint32Array(N); this.done = new Uint32Array(N); this.gen = 0; this.heap = new Int32Array(N); this.hf = new Float32Array(N);
  }
  ix(x) { return Math.floor((x + this.half) / this.step); }
  cx(i) { return (i + .5) * this.step - this.half; }
  can(i, j) { return i >= 0 && j >= 0 && i < this.n && j < this.n && this.open[this.ok[i * this.n + j]] === 1; }
  at(x, z) { return this.can(this.ix(x), this.ix(z)); }
  tag(x, z) { const i = this.ix(x), j = this.ix(z); return i >= 0 && j >= 0 && i < this.n && j < this.n ? this.ok[i * this.n + j] : 0; }
  // 地面の高さ。となりの歩けるます目だけで補間する
  height(x, z) {
    const n = this.n, u = (x + this.half) / this.step - .5, v = (z + this.half) / this.step - .5, i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j; let s = 0, w = 0;
    for (let p = 0; p < 2; p++) for (let q = 0; q < 2; q++) { const I = i + p, J = j + q; if (I < 0 || J < 0 || I >= n || J >= n || !this.ok[I * n + J]) continue; const k = (p ? a : 1 - a) * (q ? b : 1 - b) + 1e-6; s += this.h[I * n + J] * k; w += k; } if (w > 0) return s / w;
    let d = 1e9, r = 0; for (let I = i - 5; I <= i + 6; I++) for (let J = j - 5; J <= j + 6; J++) if (I >= 0 && J >= 0 && I < n && J < n && this.ok[I * n + J]) { const e = (I - u) ** 2 + (J - v) ** 2; if (e < d) { d = e; r = this.h[I * n + J]; } } return r;
  }
  near(x, z, R = 14) { // いちばん近い歩ける点
    const i = this.ix(x), j = this.ix(z); if (this.can(i, j)) return [x, z]; const m = Math.ceil(R / this.step); let best = null, bd = 1e9;
    for (let r = 1; r <= m; r++) { if (best && r * this.step > Math.sqrt(bd) + this.step) break; for (let k = -r; k <= r; k++) for (const [p, q] of [[i + k, j - r], [i + k, j + r], [i - r, j + k], [i + r, j + k]]) if (this.can(p, q)) { const X = this.cx(p), Z = this.cx(q), d = (X - x) ** 2 + (Z - z) ** 2; if (d < bd) { bd = d; best = [X, Z]; } } } return best;
  }
  clear(ax, az, bx, bz) { const d = Math.hypot(bx - ax, bz - az), m = Math.ceil(d / (this.step * .4)), px = d ? -(bz - az) / d * .10 : 0, pz = d ? (bx - ax) / d * .10 : 0; for (let k = 0; k <= m; k++) { const t = m ? k / m : 0, x = ax + (bx - ax) * t, z = az + (bz - az) * t; if (!this.at(x + px, z + pz) || !this.at(x - px, z - pz)) return false; } return true; }
  path(ax, az, bx, bz) {
    const A = this.near(ax, az, 4), B = this.near(bx, bz, 16); if (!A || !B) return null; if (this.clear(A[0], A[1], B[0], B[1])) return [B];
    const n = this.n, s = this.ix(A[0]) * n + this.ix(A[1]), e = this.ix(B[0]) * n + this.ix(B[1]), ei = (e / n) | 0, ej = e % n; const { g, from, mark, done, heap, hf } = this, G = ++this.gen; let m = 0;
    const H = (k) => { const a = Math.abs(((k / n) | 0) - ei), b = Math.abs(k % n - ej); return Math.max(a, b) + .4142 * Math.min(a, b); };
    const push = (k, f) => { let i = m++; while (i > 0) { const p = (i - 1) >> 1; if (hf[p] <= f) break; heap[i] = heap[p]; hf[i] = hf[p]; i = p; } heap[i] = k; hf[i] = f; };
    const pop = () => { const r = heap[0], k = heap[--m], f = hf[m]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= m) break; if (c + 1 < m && hf[c + 1] < hf[c]) c++; if (hf[c] >= f) break; heap[i] = heap[c]; hf[i] = hf[c]; i = c; } heap[i] = k; hf[i] = f; return r; };
    g[s] = 0; from[s] = -1; mark[s] = G; push(s, H(s)); let best = s, bh = H(s), cnt = 0;
    while (m > 0) { const k = pop(); if (done[k] === G) continue; done[k] = G; if (k === e) { best = e; break; } const h = H(k); if (h < bh) { bh = h; best = k; } if (++cnt > 60000) break; const i = (k / n) | 0, j = k % n;
      for (let d = 0; d < 8; d++) { const I = i + DX[d], J = j + DZ[d]; if (!this.can(I, J)) continue; if (d > 3 && (!this.can(I, j) || !this.can(i, J))) continue; const q = I * n + J; if (done[q] === G) continue; let wall = 0; if (!this.can(I + 1, J) || !this.can(I - 1, J) || !this.can(I, J + 1) || !this.can(I, J - 1)) wall = .6; const c = g[k] + (d > 3 ? 1.4142 : 1) + wall; if (mark[q] !== G || c < g[q]) { g[q] = c; mark[q] = G; from[q] = k; push(q, c + H(q)); } } }
    const P = []; for (let k = best; k >= 0; k = from[k]) P.push([this.cx((k / n) | 0), this.cx(k % n)]); P.reverse(); if (best === e) P[P.length - 1] = B; const out = []; let i = 0; while (i < P.length - 1) { let j = P.length - 1; if (j - i > 60) j = i + 60; while (j > i + 1 && !this.clear(P[i][0], P[i][1], P[j][0], P[j][1])) j = j - i > 12 ? i + ((j - i) * .75 | 0) : j - 1; out.push(P[j]); i = j; } return out.length ? out : [B];
  }
}
const DX = [1, -1, 0, 0, 1, 1, -1, -1], DZ = [0, 0, 1, -1, 1, -1, 1, -1];

// ---- 壁：円い図書館（内側 r=9.0、外側 r=10.2）と 4 つの出入口 ------------------------------------------
export const DOORW = 1.25, DOORH = 3.45;
export function inDoor(x, y, z, m = .12) { return y < DOORH - Math.max(0, Math.min(Math.abs(x), Math.abs(z)) - .6) * .9 && Math.min(Math.abs(x), Math.abs(z)) < DOORW - m; }
function cyl(o, d, r) { const a = d.x * d.x + d.z * d.z, b = o.x * d.x + o.z * d.z, c = o.x * o.x + o.z * o.z - r * r, q = b * b - a * c; if (q < 0 || a < 1e-9) return null; const s = Math.sqrt(q); return [(-b - s) / a, (-b + s) / a]; }
export function wallT(o, d, top = 15, m = .12, ri = 9.0) { // 視線が壁に当たるまでの距離
  let best = Infinity; const test = (t) => { if (t > .02 && t < best) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (y < top && y > -3 && !inDoor(x, y, z, m)) best = t; } }; const a = cyl(o, d, ri), b = cyl(o, d, 10.2), r = Math.hypot(o.x, o.z); if (a) { if (r < ri) test(a[1]); else { const t = a[0]; if (t > 0) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; if (inDoor(x, y, z, m)) test(a[1]); } } } if (b && r > 10.2) test(b[0]); return best;
}

// カメラ用：壁の厚みの中を少しずつたどり、戸口のわきも含めて、壁に当たるまでの距離
export function thickT(o, d, max, m = .30, ri = 8.5) { const r = Math.hypot(o.x, o.z); if (r + max < ri || r - max > 10.25) return Infinity; if (r > ri && r < 10.25) m = Math.min(m, Math.max(.02, DOORW - Math.min(Math.abs(o.x), Math.abs(o.z)) - .04)); /* わき柱のすぐそばに立っているとき */ if (r > ri && r < 9.2 && !inDoor(o.x, o.y, o.z, 0)) ri = r + .12; for (let t = .1; t < max; t += .08) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t, q = Math.hypot(x, z); if (q > ri && q < 10.25 && y < 15 && !inDoor(x, y, z, m)) return t; } return Infinity; }

// 太い柱（木の幹・天球儀）に視線が当たるまでの距離
const PERG = 4.28; // 星の島の柱の輪の半径（tools/model/islands.py の F - .42）
export const POSTS = [[0, 0, 1.15, 0, 9], [-34.1, 0, 1.5, .4, 7], [0, -31.5, 1.2, 1.8, 4.9], [-32.6, 6.7, .45, 1, 4], [-31, -6.9, .45, .7, 4], [-26.6, 6.9, .45, .6, 4], [-25.8, -6.3, .45, .6, 4],
  [-26.3, -3.1, .95, .2, 2.0], ...[[-27.3, 6.2], [-26.4, -5.7], [-30.6, -6.1], [-32, 6], [24.1, -3], [28, 6.3], [31.9, -6.6], [-5.9, -26.9], [6, -27.3], [6, -34.1], [-6.2, -33.5]].map(([x, z]) => [x, z, .34, .2, z < -20 ? 4.1 : x > 0 ? 1.9 : 3.1]) /* つぼみと灯りの柱 */, ...[1, 2, 3, 4, 5, 6, 7].map((i) => [Math.sin(i * Math.PI / 4) * PERG, -30.5 + Math.cos(i * Math.PI / 4) * PERG, .32, 1.8, 5.1]) /* 星の島の柱 */, [-2.33, 2.55, .30, 0, 1.55] /* ふくろう */];
export function postT(o, d) { let m = 1e9; for (const [x, z, r, y0, y1] of POSTS) { const X = o.x - x, Z = o.z - z, a = d.x * d.x + d.z * d.z, b = X * d.x + Z * d.z, c = X * X + Z * Z - r * r; if (c < 0 || b > 0) continue; const h = b * b - a * c; if (h < 0) continue; const t = (-b - Math.sqrt(h)) / a, y = o.y + d.y * t; if (t > 0 && t < m && y > y0 && y < y1) m = t; } return m; }
