// 道さがし（.5m升）と、歩かせる係。岩や木は踏まずに、ここで「よける」
import { clamp, EDGE } from './core/terrain.js';
const N = 96, C = .5, O = -24, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
export class Nav {
  constructor(obst) { this.o = obst; this.g = {}; }
  grid(cl) { const k = cl.toFixed(2); if (this.g[k]) return this.g[k]; const g = new Uint8Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = O + (i + .5) * C, z = O + (j + .5) * C; if (Math.hypot(x, z) > EDGE - cl) { g[j * N + i] = 1; continue; } for (const [a, b, r] of this.o) if (Math.hypot(x - a, z - b) < r + cl) { g[j * N + i] = 1; break; } } return this.g[k] = g; }
  reset() { this.g = {}; }
  free(x, z, cl) { if (Math.hypot(x, z) > EDGE - cl) return false; for (const [a, b, r] of this.o) if (Math.hypot(x - a, z - b) < r + cl) return false; return true; }
  near(x, z, cl) { const e = Math.hypot(x, z); if (e > EDGE - cl - .1) { x *= (EDGE - cl - .1) / e; z *= (EDGE - cl - .1) / e; } if (this.free(x, z, cl)) return [x, z]; for (let r = .2; r < 4; r += .2) for (let k = 0; k < 16; k++) { const a = k * Math.PI / 8, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r; if (this.free(X, Z, cl)) return [X, Z]; } return [x, z]; }
  los(a, b, cl, ex) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.ceil(d / .2); for (let i = 1; i <= n; i++) { const t = i / n, x = a[0] + (b[0] - a[0]) * t, z = a[1] + (b[1] - a[1]) * t; if (!this.free(x, z, cl)) return false; if (ex) for (const e of ex) if (Math.hypot(x - e[0], z - e[1]) < e[2] + cl) return false; } return true; }
  // ex: その場限りの障害物 [[x,z,r],…]
  path(ax, az, bx, bz, cl, ex) {
    [bx, bz] = this.near(bx, bz, cl); const A = [ax, az], B = [bx, bz]; if (this.los(A, B, cl * .92, ex)) return [B]; const g = this.grid(cl), id = (x, z) => clamp(Math.floor((z - O) / C), 0, N - 1) * N + clamp(Math.floor((x - O) / C), 0, N - 1), s = id(ax, az), e = id(bx, bz), G = new Float32Array(N * N).fill(1e9), P = new Int32Array(N * N).fill(-1), heap = [[0, s]]; G[s] = 0; const ei = e % N, ej = e / N | 0, bad = k => { if (g[k] && k !== e) return true; if (ex) { const x = O + (k % N + .5) * C, z = O + ((k / N | 0) + .5) * C; for (const q of ex) if (Math.hypot(x - q[0], z - q[1]) < q[2] + cl * .8) return k !== e; } return false; };
    const push = v => { let i = heap.push(v) - 1; while (i) { const p = (i - 1) >> 1; if (heap[p][0] <= heap[i][0]) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } }, pop = () => { const r = heap[0], l = heap.pop(); if (heap.length) { heap[0] = l; let i = 0; for (; ;) { let c = i * 2 + 1; if (c >= heap.length) break; if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++; if (heap[c][0] >= heap[i][0]) break; [heap[c], heap[i]] = [heap[i], heap[c]]; i = c; } } return r; }; let it = 0; while (heap.length && it++ < 9000) { const [, k] = pop(); if (k === e) break; const i = k % N, j = k / N | 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const I = i + di, J = j + dj; if (I < 0 || J < 0 || I >= N || J >= N) continue; const q = J * N + I; if (bad(q)) continue; const c = G[k] + Math.hypot(di, dj); if (c < G[q]) { G[q] = c; P[q] = k; push([c + Math.hypot(I - ei, J - ej), q]); } } }
    if (P[e] < 0) return [B]; const R = [B]; for (let k = P[e]; k !== s && k >= 0; k = P[k]) R.push([O + (k % N + .5) * C, O + ((k / N | 0) + .5) * C]); R.push(A); R.reverse(); const S = []; let i = 0; while (i < R.length - 1) { let j = R.length - 1; while (j > i + 1 && !this.los(R[i], R[j], cl * .85, ex)) j--; S.push(R[j]); i = j; } return S;
  }
}
// pose.r の速さ v と回る速さ w を決める
export class Mover {
  constructor(pose, o) { this.r = pose.r; this.o = { vmax: 1.2, wmax: 2, acc: 2.4, arrive: .10, ...o }; this.path = []; this.cb = null; this.face = null; this.sp = 1; }
  go(path, cb, { face = null, sp = 1 } = {}) { this.path = path.slice(); this.cb = cb; this.face = face; this.sp = sp; this.st = 0; }
  stop() { this.path = []; this.cb = null; this.face = null; }
  get busy() { return this.path.length > 0 || this.face !== null; }
  update(dt) {
    const { r, o } = this; let v = 0, w = 0; if (this.path.length) { let [x, z] = this.path[0], dx = x - r.x, dz = z - r.z, d = Math.hypot(dx, dz); const last = this.path.length === 1; this.st += dt; if (d < (last ? o.arrive : Math.max(.22, r.v * .30)) || this.st > 14) { this.path.shift(); this.st = 0; if (!this.path.length && this.face === null) { const f = this.cb; this.cb = null; f?.(); } } else { const e = wrap(Math.atan2(dz, dx) - r.yaw); let rest = d; for (let i = 1; i < this.path.length; i++) rest += Math.hypot(this.path[i][0] - this.path[i - 1][0], this.path[i][1] - this.path[i - 1][1]); v = o.vmax * this.sp; v = Math.min(v, .12 + Math.sqrt(2 * o.acc * .6 * rest)); const c = Math.cos(e); v *= Math.abs(e) > 1.15 ? (d < .5 ? 0 : .10) : Math.max(.15, c * c); w = clamp(e * 3.2, -o.wmax, o.wmax); if (d < .35 && Math.abs(e) > .6) v *= .3; } }
    else if (this.face !== null) { const f = typeof this.face === 'function' ? this.face() : this.face, e = wrap(f - r.yaw); w = clamp(e * 3.4, -o.wmax, o.wmax); if (Math.abs(e) < .09) { this.face = null; const q = this.cb; this.cb = null; q?.(); } }
    r.v += clamp(v - r.v, -o.acc * 1.6 * dt, o.acc * dt); if (r.v < .004 && v === 0) r.v = 0; r.w += (w - r.w) * Math.min(1, dt * 9); if (Math.abs(r.w) < .002 && w === 0) r.w = 0;
  }
}
