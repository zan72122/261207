// 遊びの花びら：つむじ風・吹きだまり・姫のリボン・注ぐ・風の贈り物・こぼれ落ちる。1枚ずつ状態を持つ
import { V, clamp, lerp, sstep, TAU } from '../base/math.js'; import { W } from '../world.js'; import { MAXP } from '../render/petals.js';
export const ST = { free: 0, wisp: 1, rest: 2, ribbon: 3, pour: 4, gift: 5, loose: 6 };
let seed = 1;
export class Pool {
  constructor(R, G) { this.R = R; this.G = G; this.p = []; for (let i = 0; i < MAXP; i++) this.p.push({ st: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, seed: (seed = (seed * 16807) % 2147483647) % 16000000, sp: 1, ph: Math.random() * 60, sz: 0.05, gr: 0, t: 0, tint: 0, k: 0, w: null, life: 1e9 }); this.rib = []; this.hist = []; this.th = 0; }
  spawn(st, x, y, z, o = {}) { const q = this.p.find((a) => !a.st) || this.p.reduce((b, a) => (a.st === ST.rest || a.st === ST.loose) && (!b || a.life < b.life) ? a : b, null); if (!q) return null; Object.assign(q, { st, x, y, z, vx: 0, vy: 0, vz: 0, sp: 1, gr: 0, t: 0, tint: 0, w: null, life: 1e9, sz: 0.058 + Math.random() * 0.026, dl: 0, drift: 0 }, o); return q; }
  count(st) { let n = 0; for (const q of this.p) if (q.st === st) n++; return n; }
  take(q, n) { q.st = ST.ribbon; q.w = null; q.t = 0; q.tint = 0; q.life = 1e9; this.rib.push(q); q.k0 = n; }
  // 通った跡。リボンはこの跡をたどって後ろへ伸びる
  trail(p, dt, v) { const h = this.hist; if (!h.length || Math.hypot(h[0][0] - p[0], h[0][2] - p[2]) > 0.09) { h.unshift([p[0], p[1], p[2]]); if (h.length > 90) h.pop(); } this.back = (this.back || 0) + ((v > 0.4 ? 1 : 0) - (this.back || 0)) * (1 - Math.exp(-dt * 1.6)); this.th += dt * lerp(1.35, 2.1, this.back); }
  at(s) { const h = this.hist; if (!h.length) return [0, 0, 0]; const i = Math.min(h.length - 1, Math.floor(s / 0.09)); return h[i]; }
  update(dt, pr, wind) {
    const g = this.G, h = this.hist, k6 = 1 - Math.exp(-dt * 6); let n = 0; const D = this.R.data;
    this.rib.forEach((q, i) => { q.k = i; });
    for (const q of this.p) { if (!q.st) continue; q.t += dt; q.gr = Math.min(1, q.gr + dt * 2.5); let tx, ty, tz, kf = 0, kd = 0;
      if (q.st === ST.wisp) { const w = q.w, u = (q.u + w.t * 0.11 * (0.8 + q.r * 0.5)) % 1, a = q.a + w.t * lerp(3.4, 2.0, u), r = w.R * (0.28 + 0.85 * u) * (0.75 + 0.5 * q.r); tx = w.x + Math.cos(a) * r; tz = w.z + Math.sin(a) * r; ty = W.H(tx, tz) + 0.18 + u * 2.5 * w.hh; kf = 26; kd = 6; q.sz2 = 1 - sstep(0.88, 1, u) * 0.9; if (u < 0.08) q.sz2 = u / 0.08; q.sp = 1; }
      else if (q.st === ST.ribbon) { const s = q.k * lerp(0.0, 0.062, this.back), b = this.at(s), a = this.th - q.k * lerp(0.17, 0.34, this.back), r = lerp(0.98, 0.52, this.back) + 0.16 * Math.sin(q.k * 0.37 + this.th * 0.6); const f = lerp(1, 0.0, this.back), cx = lerp(b[0], pr[0], f), cz = lerp(b[2], pr[2], f), cy = lerp(b[1], pr[1], f); tx = cx + Math.cos(a) * r; tz = cz + Math.sin(a) * r; ty = cy + lerp(0.95 + 0.62 * Math.sin(q.k * 0.075 + this.th * 0.45), 1.05 + 0.42 * Math.sin(a) + 0.2 * Math.sin(q.k * 0.13 + this.th), this.back); kf = lerp(30, 90, sstep(0, 0.7, q.t)); kd = lerp(7, 13, sstep(0, 0.7, q.t)); q.sz2 = 1; }
      else if (q.st === ST.pour || q.st === ST.gift) { q.dl -= dt; const u = clamp(-q.dl / q.T, 0, 1); if (q.dl > 0) { q.vx *= 0.9; q.vz *= 0.9; q.y += Math.sin(q.t * 3) * 0.002; } else { if (!q.s0) q.s0 = [q.x, q.y, q.z]; const e = u * u * (3 - 2 * u) * 0.6 + u * 0.4, gy = W.H(q.tx, q.tz) + 0.05, wob = Math.sin(u * 7 + q.a) * q.wb * Math.sin(Math.PI * u); const x = lerp(q.s0[0], q.tx, e) + wob * q.nz, z = lerp(q.s0[2], q.tz, e) - wob * q.nx; let y = lerp(q.s0[1], gy, e ** 1.5) + q.arc * Math.sin(Math.PI * Math.min(1, u * 1.02)); y = Math.max(y, W.H(x, z) + 0.05 + 0.3 * Math.sin(Math.PI * u)); q.x = x; q.y = y; q.z = z; if (u >= 1) { g.landed(q); q.st = ST.rest; q.sp = 0; q.life = 3 + Math.random() * 4; q.s0 = null; } } q.sz2 = 1; }
      else if (q.st === ST.loose) { const gh = W.H(q.x, q.z) + 0.04; q.vx += (wind[0] * 0.55 + Math.sin(q.t * 2.1 + q.ph) * 0.7 - q.vx) * dt * 2.2; q.vz += (wind[1] * 0.55 + Math.cos(q.t * 1.8 + q.ph) * 0.7 - q.vz) * dt * 2.2; q.vy += (-0.72 - q.vy) * dt * 2.5; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; if (q.y < gh) { q.y = gh; q.st = ST.rest; q.sp = 0; q.life = 9 + Math.random() * 8; } q.sz2 = 1; }
      else if (q.st === ST.rest) { q.life -= dt; q.sp = 0; q.sz2 = Math.min(1, q.life / 1.2); if (q.life <= 0) { q.st = 0; continue; } }
      if (kf) { q.vx += ((tx - q.x) * kf - q.vx * kd) * dt; q.vy += ((ty - q.y) * kf - q.vy * kd) * dt; q.vz += ((tz - q.z) * kf - q.vz * kd) * dt; if (q.st === ST.ribbon && h.length > 1) { /* 走る姫の速さに合わせる */ q.x += (g.rig.v * Math.sin(g.rig.yaw) * dt) * 0.85 * (1 - this.back * Math.min(1, q.k / 26)); q.z += (g.rig.v * Math.cos(g.rig.yaw) * dt) * 0.85 * (1 - this.back * Math.min(1, q.k / 26)); } q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; const gh = W.H(q.x, q.z) + 0.06; if (q.y < gh) q.y = gh; }
      q.sp2 = (q.sp2 === undefined ? q.sp : q.sp2) + (q.sp - (q.sp2 || 0)) * k6; const o = n++ * 8; D[o] = q.x; D[o + 1] = q.y; D[o + 2] = q.z; D[o + 3] = q.sz * q.gr * (q.sz2 === undefined ? 1 : Math.max(0, q.sz2)); D[o + 4] = q.seed; D[o + 5] = q.sp2; D[o + 6] = q.ph; D[o + 7] = q.tint; }
    this.R.n = n; this.R.upload();
  }
}
