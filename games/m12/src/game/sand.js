// the beach: a height field that is carved, piles up, slumps, gets wet, and is levelled by the wave
import * as THREE from 'three';
import { F, SU, G, SEA, baseY } from './mats.js';
import { clamp, exp, max, min, floor, sqrt, abs, sin, cos, hypot, ss, random } from './util.js';
const { NX, NZ, h, x0, z0 } = F, N = NX * NZ, TS = 16, TX = NX / TS, TZ = NZ / TS, toH = THREE.DataUtils.toHalfFloat;
export const MIND = -.74;
export class Sand {
  constructor() {
    this.d = new Float32Array(N); this.w = new Float32Array(N); this.buf = new Uint16Array(N * 4); this.act = new Uint8Array(TX * TZ); this.dirty = new Uint8Array(TX * TZ).fill(1); this.B = new Float32Array(N);
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) this.B[j * NX + i] = baseY(x0 + (i + .5) * h, z0 + (j + .5) * h);
    this.tex = new THREE.DataTexture(this.buf, NX, NZ, THREE.RGBAFormat, THREE.HalfFloatType); this.tex.minFilter = this.tex.magFilter = THREE.LinearFilter; SU.tH.value = this.tex;
    this.AX = NX / 2; this.AZ = NZ / 2; this.A = new Float32Array(this.AX * this.AZ); this.aBuf = new Uint16Array(this.AX * this.AZ); this.aTex = new THREE.DataTexture(this.aBuf, this.AX, this.AZ, THREE.RedFormat, THREE.HalfFloatType); this.aTex.minFilter = this.aTex.magFilter = THREE.LinearFilter; G.tArr.value = this.aTex; this.aTex.needsUpdate = true;
    this.K = new Uint8Array(N); this.rest(1); this.upload();
  }
  ix(x) { return (x - x0) / h - .5; } iz(z) { return (z - z0) / h - .5; }
  delta(x, z) { const a = this.ix(x), b = this.iz(z), i = floor(a), j = floor(b); if (i < 0 || j < 0 || i >= NX - 1 || j >= NZ - 1) return 0; const u = a - i, v = b - j, k = j * NX + i, d = this.d; return (d[k] * (1 - u) + d[k + 1] * u) * (1 - v) + (d[k + NX] * (1 - u) + d[k + NX + 1] * u) * v; }
  y(x, z) { return baseY(x, z) + this.delta(x, z); }
  // natural undisturbed surface: faint wind ripples
  restAt(x, z) { const f = ss(-1.6, -.4, z) * ss(6.4, 5.6, abs(x)) * ss(5.6, 5.1, z), p = z * 21 + 2.2 * sin(x * 1.3 + .5) + 1.4 * sin(x * .6 - z * .9) + .8 * sin(x * 3.1 + z); return f * .0085 * sin(p) * (.55 + .45 * sin(x * .8 + z * .7)); }
  rest(k = 1) { for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const q = j * NX + i, r = this.restAt(x0 + (i + .5) * h, z0 + (j + .5) * h); this.d[q] += (r - this.d[q]) * k; } this.dirty.fill(1); }
  wake(i, j, n = 14) { const a = floor(i / TS), b = floor(j / TS); for (let q = max(0, b - 1); q <= min(TZ - 1, b + 1); q++) for (let p = max(0, a - 1); p <= min(TX - 1, a + 1); p++) if (this.act[q * TX + p] < n) this.act[q * TX + p] = n; }
  // finger scoop. (mx,mz) unit motion dir (0,0 for a poke). returns removed volume
  carve(x, z, R, k, mx = 0, mz = 0) {
    const ci = this.ix(x), cj = this.iz(z), rr = R / h, OUT = 1.85, i0 = max(1, floor(ci - rr * OUT)), i1 = min(NX - 2, floor(ci + rr * OUT) + 1), j0 = max(1, floor(cj - rr * OUT)), j1 = min(NZ - 2, floor(cj + rr * OUT) + 1), d = this.d; if (i1 < i0 || j1 < j0) return 0; let vol = 0, ws = 0;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const u = (i - ci) / rr, v = (j - cj) / rr, q = u * u + v * v, id = j * NX + i; if (this.K[id]) continue;
      if (q < 1) { const w = (1 - q) * (1 - q), t = k * w * clamp((d[id] - MIND) / .5); d[id] -= t; vol += t; }
      else if (q < OUT * OUT) { const r = sqrt(q), f = (u * mx + v * mz) / r, s = (1 - abs(r - 1.28) / .57); if (s > 0) ws += s * max(.08, .55 + .6 * f) * clamp((.34 - d[id]) / .2); }
    }
    if (ws > 0) { const a = vol * .82 / ws; for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = (i - ci) / rr, v = (j - cj) / rr, q = u * u + v * v; if (this.K[j * NX + i]) continue; if (q >= 1 && q < OUT * OUT) { const r = sqrt(q), f = (u * mx + v * mz) / r, s = (1 - abs(r - 1.28) / .57), id = j * NX + i; if (s > 0) d[id] += a * s * max(.08, .55 + .6 * f) * clamp((.34 - d[id]) / .2) * (.7 + .6 * random()); } } }
    for (let j = j0; j <= j1 + TS; j += TS) for (let i = i0; i <= i1 + TS; i += TS) this.wake(min(i, i1), min(j, j1)); return vol * h * h;
  }
  block(x, z, hx, hz, ry) { const c = cos(ry), s = sin(ry); for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) { const u = x0 + (i + .5) * h - x, v = z0 + (j + .5) * h - z; if (abs(u * c - v * s) < hx && abs(u * s + v * c) < hz) this.K[j * NX + i] = 1; } }
  fill(x, z, R, h0) { const ci = this.ix(x), cj = this.iz(z), rr = R / h; for (let j = max(1, floor(cj - rr)); j <= min(NZ - 2, cj + rr + 1); j++) for (let i = max(1, floor(ci - rr)); i <= min(NX - 2, ci + rr + 1); i++) { const q = ((i - ci) ** 2 + (j - cj) ** 2) / (rr * rr); if (q < 1) { const id = j * NX + i; if (this.d[id] < h0) this.d[id] += (h0 * (1 - q) - this.d[id]) * ss(1, .45, q); } } this.mark(x, z, R); this.wake(floor(ci), floor(cj), 10); }
  // open a channel to at least the given depth (never fills in, never digs deeper than asked)
  open(x, z, R, dep, k) { const ci = this.ix(x), cj = this.iz(z), rr = R / h; for (let j = max(1, floor(cj - rr)); j <= min(NZ - 2, cj + rr + 1); j++) for (let i = max(1, floor(ci - rr)); i <= min(NX - 2, ci + rr + 1); i++) { const q = ((i - ci) ** 2 + (j - cj) ** 2) / (rr * rr), id = j * NX + i; if (q < 1 && !this.K[id]) { const y = -dep * (1 - q * q); if (this.d[id] > y) this.d[id] += (y - this.d[id]) * k; } } this.mark(x, z, R); }
  dent(x, z, R, k) { const ci = this.ix(x), cj = this.iz(z), rr = R / h; for (let j = max(1, floor(cj - rr)); j <= min(NZ - 2, cj + rr + 1); j++) for (let i = max(1, floor(ci - rr)); i <= min(NX - 2, ci + rr + 1); i++) { const q = ((i - ci) ** 2 + (j - cj) ** 2) / (rr * rr); if (q < 1) this.d[j * NX + i] -= k * (1 - q); } this.mark(x, z, R); }
  mark(x, z, R) { const a = clamp(floor((this.ix(x) - R / h) / TS), 0, TX - 1), b = clamp(floor((this.ix(x) + R / h) / TS), 0, TX - 1), c = clamp(floor((this.iz(z) - R / h) / TS), 0, TZ - 1), e = clamp(floor((this.iz(z) + R / h) / TS), 0, TZ - 1); for (let j = c; j <= e; j++) for (let i = a; i <= b; i++) this.dirty[j * TX + i] = 1; }
  relax() { // talus: loose heaps ~36 deg, damp walls stand steeper
    const d = this.d, act = this.act, B = this.B;
    for (let tj = 0; tj < TZ; tj++) for (let ti = 0; ti < TX; ti++) {
      const t = tj * TX + ti; if (!act[t]) continue; let mv = 0; const i0 = max(1, ti * TS), i1 = min(NX - 2, ti * TS + TS - 1), j0 = max(1, tj * TS), j1 = min(NZ - 2, tj * TS + TS - 1);
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const id = j * NX + i, y = d[id] + B[id], dd = d[id], th = h * (dd > -.02 ? .72 : dd > -.16 ? .72 + (-.02 - dd) * 5.2 : 1.45);
        for (let s = 0; s < 4; s++) { const o = s === 0 ? 1 : s === 1 ? -1 : s === 2 ? NX : -NX, e = y - d[id + o] - B[id + o] - th; if (e > .0012 && !this.K[id + o] && !this.K[id]) { const m = e * .17; d[id] -= m; d[id + o] += m; mv += m; } }
      }
      this.dirty[t] = 1; if (ti) this.dirty[t - 1] = 1; if (ti < TX - 1) this.dirty[t + 1] = 1; if (tj) this.dirty[t - TX] = 1; if (tj < TZ - 1) this.dirty[t + TX] = 1;
      if (mv > .006) this.wake(ti * TS + 8, tj * TS + 8, 6); act[t]--;
    }
  }
  swash(level, dt, t) { // small waves wet the shoreline
    const d = this.d, w = this.w, jm = min(NZ, 90), k = 1 - exp(-dt * .28); for (let j = 0; j < jm; j++) for (let i = 0; i < NX; i++) { const id = j * NX + i; if (this.B[id] + d[id] < level + .008) { w[id] = 1; d[id] *= 1 - min(1, dt * .8); } else if (w[id] > .004) w[id] -= w[id] * k; } for (let q = 0; q < TX * 6; q++) this.dirty[q] = 1;
  }
  dry(dt) { const k = 1 - exp(-dt * .16), w = this.w; for (let id = 90 * NX; id < N; id++) if (w[id] > .004) w[id] -= w[id] * k; this.dirty.fill(1); }
  wash(front, dt) { // big wave covers z < front(x): level + soak
    const k = 1 - exp(-dt * 3.4); for (let i = 0; i < NX; i++) { const x = x0 + (i + .5) * h, fz = front(x), jm = min(NZ, floor((fz - z0) / h)); for (let j = 0; j < jm; j++) { const id = j * NX + i, z = z0 + (j + .5) * h; this.d[id] += (this.restAt(x, z) * .5 - this.d[id]) * k; this.w[id] = 1; } } this.dirty.fill(1);
  }
  upload(force) {
    const { d, w, buf, dirty } = this, s = .5 / h; let any = 0;
    for (let tj = 0; tj < TZ; tj++) for (let ti = 0; ti < TX; ti++) { const t = tj * TX + ti; if (!dirty[t]) continue; dirty[t] = 0; any = 1; for (let j = tj * TS; j < tj * TS + TS; j++) for (let i = ti * TS; i < ti * TS + TS; i++) { const id = j * NX + i, q = id * 4, l = i ? d[id - 1] : d[id], r = i < NX - 1 ? d[id + 1] : d[id], u = j ? d[id - NX] : d[id], v = j < NZ - 1 ? d[id + NX] : d[id]; buf[q] = toH(d[id]); buf[q + 1] = toH((r - l) * s); buf[q + 2] = toH((v - u) * s); buf[q + 3] = toH(w[id]); } }
    if (any) this.tex.needsUpdate = true;
  }
  // when does the clam's light reach each spot? it runs fast along dug grooves, slowly over flat sand
  arrival(cx, cz) {
    const { AX, AZ, A, d } = this, H = h * 2, f = new Float32Array(AX * AZ); A.fill(99);
    for (let j = 0; j < AZ; j++) for (let i = 0; i < AX; i++) { const id = j * 2 * NX + i * 2, dg = -(d[id] + d[id + 1] + d[id + NX] + d[id + NX + 1]) / 4; f[j * AX + i] = H / (3.0 + 9.5 * ss(.025, .09, dg) - 1.2 * ss(.02, .15, -dg)); }
    for (let j = 0; j < AZ; j++) for (let i = 0; i < AX; i++) { const x = x0 + (i + .5) * H, z = z0 + (j + .5) * H, r = hypot(x - cx, z - cz); if (r < .5) A[j * AX + i] = r * .1; }
    for (let it = 0; it < 5; it++) for (let s = 0; s < 4; s++) { const di = s & 1 ? -1 : 1, dj = s & 2 ? -1 : 1; for (let j = dj > 0 ? 0 : AZ - 1; j >= 0 && j < AZ; j += dj) for (let i = di > 0 ? 0 : AX - 1; i >= 0 && i < AX; i += di) { const id = j * AX + i, a = min(i ? A[id - 1] : 99, i < AX - 1 ? A[id + 1] : 99), b = min(j ? A[id - AX] : 99, j < AZ - 1 ? A[id + AX] : 99), q = f[id], u = abs(a - b) >= q ? min(a, b) + q : (a + b + sqrt(2 * q * q - (a - b) * (a - b))) / 2; if (u < A[id]) A[id] = u; } }
    for (let i = 0; i < AX * AZ; i++) this.aBuf[i] = toH(A[i]); this.aTex.needsUpdate = true;
  }
  arrAt(x, z) { const i = clamp(floor((x - x0) / h / 2), 0, this.AX - 1), j = clamp(floor((z - z0) / h / 2), 0, this.AZ - 1), ox = max(0, abs(x) - 6.5), oz = max(0, z - 5.6, -3.4 - z); return this.A[j * this.AX + i] + hypot(ox, oz) * .3; }
}
