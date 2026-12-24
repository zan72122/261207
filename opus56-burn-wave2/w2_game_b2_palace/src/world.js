// ぶつかる形と通り道。見た目の網とは別に、semantics.json の箱・円柱だけで判定する。床の高さは GLB の nav（升目）
import * as THREE from 'three';
export class World {
  constructor(items, nav) {
    this.S = []; for (const it of items) for (const c of [].concat(it.collision || [])) { const o = { id: it.id, cyl: c.shape === 'cylinder', x: c.center[0], y: c.center[1], z: c.center[2] }; if (o.cyl) { o.r = c.radius; o.h = c.height / 2; o.R = o.r; } else { o.a = c.size[0] / 2; o.h = c.size[1] / 2; o.b = c.size[2] / 2; const w = (c.yaw || 0) * Math.PI / 180; o.c = Math.cos(w); o.s = Math.sin(w); o.R = Math.hypot(o.a, o.b); } this.S.push(o); }
    this.G = 4; this.H = new Map(); for (const o of this.S) { const a = Math.floor((o.x - o.R - .7) / this.G), b = Math.floor((o.x + o.R + .7) / this.G), c = Math.floor((o.z - o.R - .7) / this.G), d = Math.floor((o.z + o.R + .7) / this.G); if ((b - a) * (d - c) > 900) continue; for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const k = i * 4096 + j; let l = this.H.get(k); if (!l) this.H.set(k, l = []); l.push(o); } }
    this.x0 = nav.x0; this.z0 = nav.z0; this.st = nav.step; this.nx = nav.nx; this.nz = nav.nz; this.gr = nav.ground; this.cl = nav.clear; this.build();
  }
  near(x, z) { return this.H.get(Math.floor(x / this.G) * 4096 + Math.floor(z / this.G)) || []; }
  bil(A, x, z) { const u = Math.min(this.nx - 1.001, Math.max(0, (x - this.x0) / this.st)), v = Math.min(this.nz - 1.001, Math.max(0, (z - this.z0) / this.st)), i = u | 0, j = v | 0, a = u - i, b = v - j, k = i * this.nz + j; return (A[k] * (1 - b) + A[k + 1] * b) * (1 - a) + (A[k + this.nz] * (1 - b) + A[k + this.nz + 1] * b) * a; }
  top(x, z) { return this.bil(this.gr, x, z); }
  float(x, z) { return this.bil(this.fl, x, z); }
  // 点から形までの符号つき距離（外が正）
  sd(o, x, y, z) { let dx = x - o.x, dz = z - o.z; const dy = Math.abs(y - o.y) - o.h; let q; if (o.cyl) q = Math.hypot(dx, dz) - o.r; else { const u = Math.abs(dx * o.c - dz * o.s) - o.a, v = Math.abs(dx * o.s + dz * o.c) - o.b; q = Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0); } return Math.hypot(Math.max(q, 0), Math.max(dy, 0)) + Math.min(Math.max(q, dy), 0); }
  dist(x, y, z, sk) { let m = 1.2; for (const o of this.near(x, z)) { if (sk && sk.has(o)) continue; const d = this.sd(o, x, y, z); if (d < m) m = d; } return m; }
  // 球を走らせて、当たる手前の距離を返す
  sweep(o, d, L, r) { let t = .0, sk = null; for (const c of this.near(o.x, o.z)) if (this.sd(c, o.x, o.y, o.z) < r + .09) (sk ||= new Set()).add(c); for (let k = 0; k < 90 && t < L; k++) { const x = o.x + d.x * t, y = o.y + d.y * t, z = o.z + d.z * t; const s = Math.min(this.dist(x, y, z, sk) - r, (y - this.top(x, z) - .22) * .9 + .02); if (s < .015) return Math.max(t - .02, 0); t += Math.min(Math.max(s * .92, .02), .8); } return L; }
  pushOut(p, r) { for (let k = 0; k < 4; k++) { let w = null, m = r; for (const o of this.near(p.x, p.z)) { const d = this.sd(o, p.x, p.y, p.z); if (d < m) { m = d; w = o; } } if (!w) return; const e = .02, f = (a, b, c) => this.sd(w, p.x + a, p.y + b, p.z + c), nx = f(e, 0, 0) - f(-e, 0, 0), ny = f(0, e, 0) - f(0, -e, 0), nz = f(0, 0, e) - f(0, 0, -e), l = Math.hypot(nx, ny, nz) || 1, q = r - m + .005; p.x += nx / l * q; p.y += ny / l * q; p.z += nz / l * q; } }
  inside(x, y, z, pad = 0) { for (const o of this.near(x, z)) if (this.sd(o, x, y, z) < -pad) return o.id; return null; }
  // 通れる升目：体（半径 R・高さ 1.7）が形に触れない所。低い物の上は、ふわりと浮いて越える
  build() {
    const { nx, nz, st, x0, z0 } = this, n = nx * nz, R = .46; this.fl = new Float32Array(n); this.bk = new Uint8Array(n); const rad = Math.ceil(R / st);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = i * nz + j; let m = this.gr[k]; for (let a = -rad; a <= rad; a++) for (let b = -rad; b <= rad; b++) { if (a * a + b * b > (R / st + .3) ** 2) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; m = Math.max(m, this.cl[u * nz + v]); } this.fl[k] = m + .035; }
    for (let q = 0; q < 2; q++) { const o = this.fl.slice(); for (let i = 1; i < nx - 1; i++) for (let j = 1; j < nz - 1; j++) { const k = i * nz + j; this.fl[k] = Math.max(o[k], (o[k - 1] + o[k + 1] + o[k - nz] + o[k + nz]) / 4); } }
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = i * nz + j, x = x0 + i * st, z = z0 + j * st, y = this.fl[k]; let b = this.cl[k] > 50 || y - this.gr[k] > 1.15 || z < -41; if (!b) for (const o of this.near(x, z)) if (this.body(o, x, y, z, R) < 0) { b = true; break; } this.bk[k] = b ? 1 : 0; if (this.cl[k] > 50) this.fl[k] = this.gr[k] + .035; }
    // 出発点（始まりの円花）から続いている升だけを使う
    this.ok = new Uint8Array(n); const s = this.idx(0, 0); if (this.bk[s]) this.bk[s] = 0; const Q = [s]; this.ok[s] = 1; while (Q.length) { const k = Q.pop(), i = (k / nz) | 0, j = k % nz; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; const q = u * nz + v; if (!this.ok[q] && !this.bk[q]) { this.ok[q] = 1; Q.push(q); } } }
    // 通れない升の高さは、隣の通れる升にそろえる（柱や屋根のてっぺんの高さが混ざって、姫が跳ね上がらないように）
    const f0 = this.fl.slice(); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const k = i * nz + j; if (this.ok[k]) continue; let m = -1e9; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= nx || v >= nz) continue; const q = u * nz + v; if (this.ok[q]) m = Math.max(m, f0[q]); } this.fl[k] = m > -1e8 ? m : this.gr[k] + .035; }
  }
  body(o, x, y, z, R) { const dy = Math.max(o.y - o.h - (y + 1.72), y + .02 - (o.y + o.h)); if (dy > 0) return 1; const dx = x - o.x, dz = z - o.z; if (o.cyl) return Math.hypot(dx, dz) - o.r - R; const u = Math.abs(dx * o.c - dz * o.s) - o.a, v = Math.abs(dx * o.s + dz * o.c) - o.b; return Math.hypot(Math.max(u, 0), Math.max(v, 0)) + Math.min(Math.max(u, v), 0) - R; }
  idx(x, z) { const i = Math.round((x - this.x0) / this.st), j = Math.round((z - this.z0) / this.st); return Math.min(this.nx - 1, Math.max(0, i)) * this.nz + Math.min(this.nz - 1, Math.max(0, j)); }
  xz(k) { return [this.x0 + ((k / this.nz) | 0) * this.st, this.z0 + (k % this.nz) * this.st]; }
  free(x, z) { const i = (x - this.x0) / this.st, j = (z - this.z0) / this.st; return i > 0 && j > 0 && i < this.nx - 1 && j < this.nz - 1 && !!this.ok[this.idx(x, z)]; }
  // いちばん近い通れる場所（to へ rmin 以上離れて）
  closest(x, z, rmin = 0) { let b = -1, m = 1e9; for (let k = 0; k < this.ok.length; k++) { if (!this.ok[k]) continue; const [u, v] = this.xz(k), d = Math.hypot(u - x, v - z); if (d < rmin) continue; const c = d + .6 * Math.max(0, this.fl[k] - this.gr[k] - .06); if (c < m) { m = c; b = k; } } return b < 0 ? null : this.xz(b); }
  route(ax, az, bx, bz) {
    if (!this.free(ax, az)) { const p = this.closest(ax, az); if (p) [ax, az] = p; } if (!this.free(bx, bz)) { const p = this.closest(bx, bz); if (!p) return null;[bx, bz] = p; }
    const s = this.idx(ax, az), e = this.idx(bx, bz), nz = this.nz, n = this.nx * nz; if (s === e) return [[bx, bz]]; const g = new Float32Array(n).fill(1e9), pr = new Int32Array(n).fill(-1), H = []; const ei = (e / nz) | 0, ej = e % nz; const push = (f, k) => { let i = H.length; H.push([f, k]); while (i) { const p = (i - 1) >> 1; if (H[p][0] <= H[i][0]) break;[H[p], H[i]] = [H[i], H[p]]; i = p; } }, pop = () => { const t = H[0], l = H.pop(); if (H.length) { H[0] = l; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[i][0] <= H[c][0]) break;[H[c], H[i]] = [H[i], H[c]]; i = c; } } return t; };
    g[s] = 0; push(0, s); while (H.length) { const [f, k] = pop(); if (k === e) break; const i = (k / nz) | 0, j = k % nz; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const u = i + a, v = j + b; if (u < 0 || v < 0 || u >= this.nx || v >= nz) continue; const q = u * nz + v; if (!this.ok[q] || (a && b && (!this.ok[u * nz + j] || !this.ok[i * nz + v]))) continue; const l = Math.hypot(a, b), c = g[k] + l * (1 + 2.2 * Math.max(0, this.fl[q] - this.gr[q] - .06)) + Math.abs(this.fl[q] - this.fl[k]) * 1.5; if (c < g[q] - 1e-4) { g[q] = c; pr[q] = k; push(c + Math.hypot(u - ei, v - ej) * .98, q); } } }
    if (pr[e] < 0) return null; const L = []; for (let k = e; k >= 0; k = pr[k]) L.push(this.xz(k)); L.reverse(); L[0] = [ax, az]; L[L.length - 1] = [bx, bz];
    const O = [L[0]]; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 60); while (j > i + 1 && !this.clearLine(L[i], L[j])) j--; O.push(L[j]); i = j; } O.shift(); return O;
  }
  clearLine(a, b) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / (this.st * .5)); const m = Math.max(this.float(...a), this.float(...b)) + .10; for (let k = 0; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n; if (!this.free(x, z) || this.float(x, z) > m) return false; } return true; }
}
