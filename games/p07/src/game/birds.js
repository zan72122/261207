// 鳥の群れ。風のもと。止まる・食べる・風車のまわりを回る
import { Flock, FREE, GO, SIT } from '../sim/flock.js';
import { Places, sunflower, TRY } from '../sim/places.js';
import { Herd } from '../engine/herd.js';
import { clamp, damp, angd, ss, rng } from '../engine/common.js';
export const AWAY = 0, PERCH = 1, FEED = 2, RING = 3, HOP = 4, VISIT = 5;
export const FEED_TOP = .205, FEED_R = .68;
export class Birds {
  constructor(g, B) {
    const N = this.N = TRY.birds, F = () => new Float32Array(N); this.g = g; this.one = TRY.one; this.h = new Herd(B, ['bird0', 'bird1', 'bird2'], g.w.scene, N + 4, 'bird', [6, 20]); this.fl = new Flock(N, { R: .9, sep: .30, amax: 26, kA: 1.5, kC: .7, arr: 1.7, slot: .07 }); const R = this.R = rng(41);
    for (let i = 0; i < N; i++) this.fl.add(0, -50, 0, 5.4 + 1.6 * R()); this.mode = new Uint8Array(N); this.yaw = F(); this.f = F().fill(1); this.pit = F(); this.rol = F(); this.t = F(); this.peck = F(); this.sy = F(); this.ang = F(); this.seed = F().map(() => R()); this.sz = F().map(() => 1.26 + .22 * R()); this.kp = new Uint8Array(N); this.P = new Places(); this.here = 0; this.ring = 0; this.boost = 0; this.v0 = this.fl.vmax.slice(); this.vis = this.P.add('visit', [0, 0, 0], Array.from({ length: 16 }, () => [0, 0, 0, 0])); this.crumb = [0, 0, 0, 0];
    // 席：餌台が四つ。台の上と、そのまわりの地面
    const L = g.w.L; this.feed = L.feed.map(([x, z]) => { const y = g.nav.y(x, z); return this.P.add('feed', [x, y + FEED_TOP, z], sunflower(N > 192 ? Math.ceil(N * .3) : 56, .235, .16).map(([a, b]) => { const r = Math.hypot(a, b); if (r > FEED_R - .05) { const k = (r + .16) / r; a *= k; b *= k; } return [x + a, r < FEED_R - .05 ? y + FEED_TOP : g.nav.y(x + a, z + b) + .005, z + b, Math.atan2(-a, -b) + (R() - .5) * 1.4]; })); });
    // 席：屋根の棟・張り綱・柵。場所の近いものどうしでひと組
    const gr = {}; for (const p of L.perch) { const k = Math.round(p[0] / 14) + ',' + Math.round(p[2] / 14); (gr[k] ||= []).push(p); } this.perch = []; for (const k in gr) { const a = gr[k], c = [0, 1, 2].map(i => a.reduce((s, q) => s + q[i], 0) / a.length); if (Math.hypot(c[0], c[2]) > 40) continue; this.perch.push(this.P.add('perch', c, a.map(q => [q[0], q[1] + .005, q[2], Math.atan2(-q[0], -q[2]) + (R() - .5) * 1.2 + (R() < .3 ? Math.PI : 0)]))); }
    const M = L.mill; this.c = [M.p[0], M.p[2] + M.hubY - 1.5, M.p[1]]; this.guide = { x: 0, y: 3, z: 0, vx: 0, vy: 0, vz: 0, yaw: 0, f: 1, to: null, pit: 0, rol: 0, t: 0, sit: false };
  }
  color(i) { return i < 64 ? 0 : i < 128 ? 1 : 2; }
  release(i) { this.P.free(this.fl.seat[i]); this.fl.seat[i] = -1; }
  free(i) { this.release(i); this.fl.st[i] = FREE; }
  // 遠くの空から来る
  arrive(n, from = [60, 26, 30]) { const e = Math.min(this.N, this.here + n), R = this.R; for (let i = this.here; i < e; i++) { const f = this.fl; f.x[i] = from[0] + (R() - .5) * 14; f.y[i] = from[1] + (R() - .5) * 6; f.z[i] = from[2] + (R() - .5) * 14; f.vx[i] = f.vy[i] = f.vz[i] = 0; this.f[i] = 1; this.toRing(i, 14 + R() * 22); } this.here = e; }
  toRing(i, t) { this.free(i); this.mode[i] = RING; this.t[i] = t; }
  seatAll(ids, names, mode) { const got = this.P.assign(ids, this.fl, names), n = got.length; for (const [i, s, r] of got) { const f = this.fl; f.seat[i] = s; f.gx[i] = this.P.x[s]; f.sy_ = 0; this.sy[i] = this.P.y[s]; f.gy[i] = this.sy[i]; f.gz[i] = this.P.z[s]; f.st[i] = GO; f.wait[i] = (r % 24) * .06 + (r / 24 | 0) * .10; this.mode[i] = mode; this.t[i] = mode === FEED ? 5 + this.R() * 4.5 : 9e9; } return n; }
  // 餌をまいた：いる鳥みんなが、四つの餌台へ分かれて降りる
  scatter(k = 0) { const ids = []; for (let i = 0; i < this.here; i++) if (this.mode[i] !== FEED) { this.release(i); ids.push(i); } else this.t[i] += 3; this.crumb.fill(1); return this.one ? this.clump(ids, this.P.P[this.feed[k]].c) : this.seatAll(ids, ['feed'], FEED); }
  // くらべるため：席を使わず、みんなが1点をめざす
  clump(ids, c) { const f = this.fl; for (const i of ids) { f.gx[i] = c[0]; f.gy[i] = this.sy[i] = c[1]; f.gz[i] = c[2]; f.st[i] = GO; f.wait[i] = 0; this.mode[i] = FEED; this.t[i] = 5 + this.R() * 4.5; } return ids.length; }
  // パンくずやひと休み：近くの小鳥が何羽か、足もとへ寄ってくる
  visit(p, n = 3, t = 6, r = .9) {
    const V = this.P.P[this.vis], P = this.P, f = this.fl, R = this.R, me = this.g.a, L = []; for (let i = 0; i < this.here; i++) { const m = this.mode[i]; if (m === PERCH || m === RING) L.push([Math.hypot(f.x[i] - p[0], f.z[i] - p[2]) + (m === RING ? 5 : 0), i]); } L.sort((a, b) => a[0] - b[0]); let c = 0;
    for (const [, i] of L) { if (c >= n) break; let k = -1; for (let j = V.first; j < V.first + V.n; j++) if (P.own[j] < 0) { k = j; break; } if (k < 0) break; let q = null; for (let e = 0; e < 24 && !q; e++) { const a = R() * 6.283, d = r * (.3 + .7 * Math.sqrt(R())), x = p[0] + Math.sin(a) * d, z = p[2] + Math.cos(a) * d; if (!this.g.nav.at(x, z) || Math.hypot(x - me.x, z - me.z) < .40) continue; let ok = true; for (let j = V.first; j < V.first + V.n; j++) if (P.own[j] >= 0 && Math.hypot(P.x[j] - x, P.z[j] - z) < .24) ok = false; if (ok) q = [x, z]; } if (!q) break;
      this.release(i); P.own[k] = i; V.used++; P.x[k] = q[0]; P.z[k] = q[1]; P.y[k] = this.g.nav.y(q[0], q[1]) + .005; P.yaw[k] = Math.atan2(p[0] - q[0], p[2] - q[1]) + (R() - .5) * 1.6; f.seat[i] = k; f.gx[i] = q[0]; f.gz[i] = q[1]; f.gy[i] = this.sy[i] = P.y[k]; f.st[i] = GO; f.wait[i] = c * .10; this.mode[i] = VISIT; this.t[i] = t + R() * 3; c++; } return c; }
  startle(x, y, z, r, up = 2.4) { let n = 0; const f = this.fl; for (let i = 0; i < this.here; i++) { if (f.st[i] !== SIT) continue; const dx = f.x[i] - x, dy = f.y[i] - y, dz = f.z[i] - z, d = dx * dx + dy * dy + dz * dz; if (d > r * r) continue; const q = 1 / (Math.sqrt(d) + .05); f.st[i] = FREE; f.vx[i] = dx * q * 2.2; f.vz[i] = dz * q * 2.2; f.vy[i] = 2.6; f.gx[i] = f.x[i] + dx * q * 3; f.gy[i] = f.y[i] + up * (.6 + .6 * this.R()); f.gz[i] = f.z[i] + dz * q * 3; this.kp[i] = this.mode[i]; this.mode[i] = HOP; this.t[i] = Math.min(this.t[i], 9e8); this.ang[i] = .7 + this.R() * .8; n++; } return n; }
  near(x, y, z, r = 1e9) { let b = -1, bd = r * r; const f = this.fl; for (let i = 0; i < this.here; i++) { if (f.st[i] !== SIT) continue; const d = (f.x[i] - x) ** 2 + (f.y[i] - y) ** 2 + (f.z[i] - z) ** 2; if (d < bd) { bd = d; b = i; } } return b; }
  update(dt, me) {
    const f = this.fl, C = this.c, R = this.R; let ring = 0, eat = 0, back = []; this.boost = Math.max(0, this.boost - dt * .22); const bo = 1 + .75 * Math.min(1, this.boost * 1.6); if (me && me.v > .5) { const n = this.startle(me.x, me.y + .3, me.z, 1.0); if (n) this.g.snd.flutter(n, me); }
    for (let i = 0; i < this.here; i++) {
      const m = this.mode[i]; f.vmax[i] = this.v0[i] * (m === RING ? bo : 1); if (m === RING) { this.t[i] -= dt; const dx = f.x[i] - C[0], dz = f.z[i] - C[2], d = Math.hypot(dx, dz), a = Math.atan2(dx, dz) + .55, rr = 11.2 + (this.seed[i] * 5 | 0) * .75; f.st[i] = FREE; f.gx[i] = C[0] + Math.sin(a) * rr; f.gz[i] = C[2] + Math.cos(a) * rr; f.gy[i] = C[1] + Math.sin(a * 1. + .8) * 3.2 + (this.seed[i] * 17 % 1 - .5) * 3.4; if (d < 20) ring++; if (this.t[i] < 0 && i % 3) back.push(i); }
      else if (f.st[i] === GO) { const D = Math.hypot(f.x[i] - f.gx[i], f.z[i] - f.gz[i]); f.gy[i] = this.sy[i] + Math.min(4, Math.max(0, D - 1.1) * .34); if (m === FEED && f.seat[i] < 0 && D < 1.6) { eat++; if ((this.t[i] -= dt) < 0) this.toRing(i, 26 + R() * 26); } }
      else if (m === HOP) { this.ang[i] -= dt; if (this.ang[i] < 0) { const s = f.seat[i]; if (s >= 0) { f.gx[i] = this.P.x[s]; f.gz[i] = this.P.z[s]; f.st[i] = GO; f.wait[i] = 0; this.mode[i] = this.kp[i]; } else this.toRing(i, 10); } }
      else if (m === VISIT) { this.t[i] -= dt; if (this.t[i] < 0) { this.toRing(i, 6); back.push(i); } }
      else if (m === FEED) { this.t[i] -= dt; eat++; if (this.t[i] < 0) this.toRing(i, 26 + R() * 26); }
    }
    if (back.length) this.seatAll(back, ['perch'], PERCH); for (const i of back) if (f.seat[i] < 0) this.t[i] = 8; this.ring = ring; this.eating = eat; for (let k = 0; k < 4; k++) this.crumb[k] = eat ? Math.max(.12, this.crumb[k] - dt * .10) : Math.max(0, this.crumb[k] - dt * .2);
    f.n = this.here; const h = Math.min(dt, .05); f.step(h);
    for (let i = 0; i < this.here; i++) { const s = f.st[i] === SIT; this.f[i] = damp(this.f[i], s ? 0 : 1, s ? 9 : 14, dt); if (s) { const k = f.seat[i]; f.x[i] = damp(f.x[i], this.P.x[k], 12, dt); f.y[i] = damp(f.y[i], this.sy[i], 12, dt); f.z[i] = damp(f.z[i], this.P.z[k], 12, dt); this.yaw[i] += angd(this.yaw[i], this.P.yaw[k]) * Math.min(1, dt * 5); this.pit[i] = 0; this.rol[i] = 0; const T = this.g.time * 1.0 + this.seed[i] * 50; this.peck[i] = this.mode[i] === FEED || this.mode[i] === VISIT ? ss(.25, .75, Math.sin(T * (5 + 3 * this.seed[i])) * .5 + .5) * (Math.sin(T * .9) > -.5 ? 1 : 0) : 0; }
      else { const vh = Math.hypot(f.vx[i], f.vz[i]), y = vh > .3 ? Math.atan2(f.vx[i], f.vz[i]) : this.yaw[i], e = angd(this.yaw[i], y), k = Math.min(1, dt * 9); this.yaw[i] += e * k; const near = f.st[i] === GO ? ss(1.2, .2, Math.hypot(f.x[i] - f.gx[i], f.z[i] - f.gz[i])) : 0; this.pit[i] = damp(this.pit[i], clamp(Math.atan2(f.vy[i], vh + .5) * .8 + near * .75, -.9, 1.0), 8, dt); this.rol[i] = damp(this.rol[i], clamp(-e * k / Math.max(dt, .004) * .16, -.95, .95), 7, dt); this.peck[i] = 0; } }
    this.flyGuide(dt);
  }
  flyGuide(dt) { const G = this.guide, to = G.to; G.t += dt; if (!to) return; const dx = to[0] - G.x, dy = to[1] - G.y, dz = to[2] - G.z, D = Math.hypot(dx, dy, dz); if (G.sit && D > .5) G.sit = false; if (G.sit) { G.f = damp(G.f, 0, 8, dt); G.x = damp(G.x, to[0], 10, dt); G.y = damp(G.y, to[1], 10, dt); G.z = damp(G.z, to[2], 10, dt); G.pit = G.rol = 0; const m = this.g.hime?.a; if (m) G.yaw += angd(G.yaw, Math.atan2(m.x - G.x, m.z - G.z)) * Math.min(1, dt * 4); return; }
    const hd = Math.hypot(dx, dz), v = Math.min(G.fast || 7.5, D * 2.6 + .25), ty = dy + Math.min(2.5, Math.max(0, hd - 1.5) * .25), n = Math.hypot(dx, ty, dz) + 1e-5; const k = Math.min(1, dt * 4); G.vx += (dx / n * v - G.vx) * k; G.vy += (ty / n * v - G.vy) * k; G.vz += (dz / n * v - G.vz) * k; G.x += G.vx * dt; G.y += G.vy * dt; G.z += G.vz * dt; const gy = this.g.nav.y(G.x, G.z) + .5; if (G.y < gy && hd > 1.2) G.y = gy; G.f = damp(G.f, 1, 14, dt); const vh = Math.hypot(G.vx, G.vz); if (vh > .5) { const e = angd(G.yaw, Math.atan2(G.vx, G.vz)); G.yaw += e * Math.min(1, dt * 8); G.rol = damp(G.rol, clamp(-e * 1.1, -.9, .9), 7, dt); } G.pit = damp(G.pit, clamp(Math.atan2(G.vy, vh + .6) * .8 + (D < 1 ? .5 : 0), -.8, .9), 8, dt); if (to[3] && D < .09) G.sit = true; }
  draw(cam) {
    const H = this.h, f = this.fl, T = this.g.time; H.begin(cam); for (let i = 0; i < this.here; i++) { const s = f.st[i] === SIT, sd = this.seed[i], gl = this.mode[i] === RING ? ss(-.3, .3, Math.sin(T * .9 + sd * 30)) : 1, fp = clamp(.55 + f.vy[i] * .12 + (this.pit[i] > .3 ? .35 : 0), .35, 1) * (.18 + .82 * gl); H.add(f.x[i], f.y[i], f.z[i], this.yaw[i], this.pit[i], this.rol[i], fp, this.f[i], this.color(i), this.sz[i], this.peck[i], sd, s ? Math.sin(T * .8 + sd * 40) * .9 * ss(-.2, .3, Math.sin(T * .43 + sd * 70)) : 0); }
    const G = this.guide; H.add(G.x, G.y, G.z, G.yaw, G.pit, G.rol, .95, G.f, 3, 1.62, G.sit ? .25 * ss(.5, 1, Math.sin(T * 6)) : 0, .5, Math.sin(T * 1.3) * .5); H.end();
  }
}
