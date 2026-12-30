// カメラ：注視点のまわりを回る。見回し・平行移動・ズーム・追従と、地面・幹・樹冠・小物のすり抜け防止
import { M4, V, clamp, lerp, sstep, TAU } from './base/math.js'; import { W } from './world.js';
const persp = (fy, a, n, f) => { const t = 1 / Math.tan(fy / 2); return [t / a, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, (2 * f * n) / (n - f), 0]; };
// 点の群れを包む代表の点（水平16方位×上下4段＋真上真下）。視野の外かどうかを箱よりぴったり判定する
export function hullPts(p, n, st) { const D = [[0, 1, 0], [0, -1, 0]]; for (let i = 0; i < 16; i++) for (const y of [-0.8, -0.2, 0.2, 0.8]) { const a = (i / 16) * TAU; D.push([Math.cos(a), y, Math.sin(a)]); } const m = D.map(() => -Infinity), k = D.map(() => 0); let s = [0, 0, 0]; const step = n > 60000 ? 3 : n > 20000 ? 2 : 1; for (let a = 0; a < 3; a++) { let lo = Infinity, hi = -Infinity; for (let i = 0; i < n; i += step) { const v = p[i * st + a]; if (v < lo) lo = v; if (v > hi) hi = v; } s[a] = 2 / Math.max(1e-6, hi - lo); } for (let i = 0; i < n; i += step) { const o = i * st, x = p[o] * s[0], y = p[o + 1] * s[1], z = p[o + 2] * s[2]; for (let j = 0; j < D.length; j++) { const d = D[j], v = d[0] * x + d[1] * y + d[2] * z; if (v > m[j]) { m[j] = v; k[j] = o; } } } const o = []; for (const i of new Set(k)) o.push(p[i], p[i + 1], p[i + 2]); return new Float64Array(o); }
export const MIN_D = 1.25, MAX_D = 135;
// 見下ろし角の下限：近くでは見上げられる。引くほど丘のふもとへ潜らない角度に上げる
export const minPitch = (D) => lerp(-0.30, 0.10, sstep(24, 80, D));
export class Camera {
  constructor() { this.yaw = 0; this.pitch = 0.3; this.dist = 10; this.tyaw = 0; this.tpitch = 0.3; this.tdist = 10; this.pan = [0, 0]; this.tgt = [0, 53, 0]; this.d = 10; this.eye = [0, 60, 10]; this.fov = 0.80; this.solids = []; this.limbs = []; this.canopy = null; this.w = 4; this.h = 3; this.lift = 0; this.aim = [0, 0, 0]; this.ck = 0; this.cine = null; this.look = [0, 0, 0]; this.fy = this.fov; this.gm = 0.32; this.top = null; this.frozen = false; this.follow = 1; this.catch = false; }
  // 物をつかんでいる間は止める。離したら、向きと距離はすぐ、姫を追う動きはゆっくり戻す
  freeze(v) { this.frozen = v; if (v) { this.follow = 0; this.catch = true; this.tyaw = this.yaw; this.tpitch = this.pitch; this.tdist = this.dist; /* 回した勢いの残りも、ここで止める */ } }
  // 目標値へなめらかに寄せる。p：姫の位置
  update(dt, p, hold) {
    if (this.frozen) return this.cineMix(dt); if (this.follow < 1) this.follow = Math.min(1, this.follow + dt / 2.2); const fo = sstep(0, 1, this.follow);
    const k = 1 - Math.exp(-dt * 9); let dy = this.tyaw - this.yaw; this.yaw += dy * k; this.pitch += (this.tpitch - this.pitch) * k; this.dist *= Math.pow(this.tdist / this.dist, k);
    const nr = 1 - sstep(1.6, 9, this.dist), far = sstep(14, 90, this.dist); // 近いほど顔へ、遠いほど丘の中心へ
    const px = p[0] + this.pan[0], pz = p[2] + this.pan[1], cx = lerp(px, px * 0.52, far), cz = lerp(pz, pz * 0.52, far), gy = W.H(cx, cz), pan = Math.hypot(this.pan[0], this.pan[1]), own = 1 - sstep(0.4, 3, pan);
    const ty = lerp(gy, p[1], own * (1 - far)) + lerp(1.12, 1.50, nr) * (1 - far) + far * (pan < 3 ? 1.5 : 1) + this.lift; const s = hold ? 1 : 1 - Math.exp(-dt * 7 * fo); const want = [cx + this.aim[0], ty + this.aim[1], cz + this.aim[2]]; let q = s; if (this.catch) { /* 物を離したあと、姫が遠くにいても急に飛ばない。速さの上限は、引いて見ているほど大きい */ const L = V.dist(want, this.tgt), m = (6 + this.dist) * dt; if (hold || (this.follow >= 1 && L < 0.6)) this.catch = false; else if (L * s > m) q = m / L; } for (let i = 0; i < 3; i++) this.tgt[i] += (want[i] - this.tgt[i]) * q;
    // 上り坂の側から見るとき、手前の斜面が姫を隠さない高さまで見下ろす
    let mn = -9; if (far < 0.9) { const dx = Math.sin(this.yaw), dz = Math.cos(this.yaw), x0 = this.tgt[0], z0 = this.tgt[2], y0 = this.tgt[1] - lerp(0.75, 0.25, nr); for (let t = 0.8; t < this.dist; t += 0.5 + t * 0.12) mn = Math.max(mn, Math.atan2(W.H(x0 + dx * t, z0 + dz * t) + 0.42 - y0, t) + 0.05); } const P = Math.max(this.pitch, minPitch(this.dist), mn > -2 ? lerp(mn, this.pitch, far) : -9); if (this.ep === undefined || hold) this.ep = P; this.ep += (P - this.ep) * (1 - Math.exp(-dt * 6));
    this.solve(dt); this.cineMix(dt);
  }
  // 山場の構図へ寄せる（k=0..1）。すり抜けないよう最後に高さを直す
  cineMix(dt) { const c = this.cine; if (!c || this.ck < 0.002) { this.mixD = null; return; } const k = this.ck * this.ck * (3 - 2 * this.ck), t = V.lerp(this.tgt, c.tgt, k);
    // 直線で結ぶと、反対側から戻るとき姫の真上を通って一瞬で振り向く。注視点のまわりを弧で回り込む（回る向きは途中で変えない）
    const a = V.sub(this.eye, this.tgt), b = V.sub(c.eye, c.tgt), za = Math.atan2(a[0], a[2]); let d = Math.atan2(b[0], b[2]) - za; const m = this.mixD ?? 0; d = m + ((((d - m + Math.PI) % TAU) + TAU) % TAU) - Math.PI; this.mixD = d; const z = za + d * k, h = lerp(Math.hypot(a[0], a[2]), Math.hypot(b[0], b[2]), k), e = [t[0] + Math.sin(z) * h, t[1] + lerp(a[1], b[1], k), t[2] + Math.cos(z) * h]; /* 手前の切り取り面が地面に触れない高さ */ const g = W.H(e[0], e[2]) + Math.max(0.6, clamp(V.dist(e, t) * 0.045, 0.06, 1.2) * 1.45); if (e[1] < g) e[1] = g; { const r = Math.hypot(e[0], e[2]) || 1, ux = e[0] / r, uz = e[2] / r; for (let i = 0; i < 60 && this.free(e) < 0; i++) { e[0] += ux * 0.35; e[2] += uz * 0.35; e[1] = Math.max(e[1], W.H(e[0], e[2]) + 0.6); } for (let i = 0; i < 60 && this.free(e) < 0; i++) e[1] += 0.5; } /* 山場の入りでは、回り込む間も姫が画面の中に残るよう、視線を姫のほうへ寄せる */
    if (this.keep) { const q = this.keep, x = t[0] - e[0], y = t[1] - e[1], z = t[2] - e[2], h = Math.hypot(x, z), qx = q[0] - e[0], qz = q[2] - e[2], qh = Math.hypot(qx, qz), wr = (a) => a - TAU * Math.round(a / TAU), hy = Math.atan(Math.tan(this.fy / 2) * (this.w / this.h)) * 0.74, hp = this.fy * 0.5 * 0.80, ya = Math.atan2(x, z), da = wr(Math.atan2(qx, qz) - ya), pa = Math.atan2(y, h), dp = Math.atan2(q[1] - e[1], qh) - pa, yb = ya + da - clamp(da, -hy, hy), pb = pa + dp - clamp(dp, -hp, hp); t[0] = e[0] + Math.sin(yb) * h; t[2] = e[2] + Math.cos(yb) * h; t[1] = e[1] + Math.tan(pb) * h; }
    this.eye = e; this.look = t; void dt; }
  dir(yaw = this.yaw, pitch = this.ep ?? this.pitch) { const c = Math.cos(pitch); return [Math.sin(yaw) * c, Math.sin(pitch), Math.cos(yaw) * c]; }
  // その点に目を置いてよいか。0 以上なら安全な余白（m）
  free(e) { let m = 1e9; const r = Math.hypot(e[0], e[2]); m = Math.min(m, e[1] - W.H(e[0], e[2]) - this.gm); if (this.top && r > 52) m = Math.min(m, e[1] - this.top(e[0], e[2]) - 1.6); const y = e[1] - this.treeY; if (y < 7) m = Math.min(m, r - 2.35); for (const s of this.solids) { if (e[1] < s.y + s.h + 0.3 && e[1] > s.y - 0.3) m = Math.min(m, Math.hypot(e[0] - s.x, e[2] - s.z) - s.r - 0.25); }
    if (r < 17 && y > 2 && y < 22) { for (const l of this.limbs) { const ax = l[0], ay = l[1], az = l[2], dx = l[3] - ax, dy = l[4] - ay, dz = l[5] - az, t = clamp(((e[0] - ax) * dx + (y - ay) * dy + (e[2] - az) * dz) / (dx * dx + dy * dy + dz * dz), 0, 1); m = Math.min(m, Math.hypot(e[0] - ax - dx * t, y - ay - dy * t, e[2] - az - dz * t) - l[6] - 0.28); } if (this.canopy) m = Math.min(m, this.canopy(e[0], y, e[2])); }
    return m; }
  solve(dt) {
    this.gm = Math.max(0.32, clamp(this.dist * 0.045, 0.06, 1.2) * 1.45); /* 手前の切り取り面が地面に触れない高さ */ const d = this.dir(); let D = this.dist; const at = (t) => [this.tgt[0] + d[0] * t, this.tgt[1] + d[1] * t, this.tgt[2] + d[2] * t]; let ok = D;
    // 注視点が幹や小物の中にあるときは、まず外へ出る所まで下がる。そこから先は、さえぎられる手前で止める
    let t0 = 0.9; if (this.free(at(t0)) < 0) { let t = t0; while (t < 48 && this.free(at(t)) < 0.04) t += 0.25; t0 = t; if (D < t0) D = ok = t0; } this.dmin = t0 > 0.95 ? t0 : 0;
    if (D < 34) { const n = 40; for (let i = 1; i <= n; i++) { const t = t0 + ((D - t0) * i) / n; if (t > t0 && this.free(at(t)) < 0) { let a = t0 + ((D - t0) * (i - 1)) / n, b = t; for (let q = 0; q < 6; q++) { const m = (a + b) / 2; this.free(at(m)) < 0 ? (b = m) : (a = m); } ok = a; break; } } }
    this.d = ok < this.d ? lerp(this.d, ok, 1 - Math.exp(-dt * 26)) : lerp(this.d, ok, 1 - Math.exp(-dt * 3.2)); if (this.d > ok) this.d = Math.max(ok, Math.min(this.d, ok + 0.12)); if (this.d < this.dmin) this.d = this.dmin; let e = at(this.d); for (let k = 0; k < 40 && this.free(e) < 0; k++) { this.d = Math.min(ok, this.d + 0.25); const q = at(this.d); if (this.free(q) >= 0 || this.d >= ok) { e = q; break; } }
    // 最後の守り：それでも入っていたら上へ逃がす
    const g = W.H(e[0], e[2]) + this.gm; if (e[1] < g) e[1] = g; for (let k = 0; k < 60 && this.free(e) < 0; k++) e[1] += 0.5; this.eye = e;
  }
  matrices(w, h) { this.w = w; this.h = h; const a = w / h, fy = a < 1 ? 2 * Math.atan(Math.tan(this.fov / 2) * Math.min(1.45, 1 / a) ** 0.72) : this.fov, dd = Math.max(0.4, V.dist(this.eye, this.tgt)), n = clamp(dd * 0.045, 0.06, 1.2); this.fy = fy; this.P = persp(fy, a, n, 9000); const T = this.cine && this.ck > 0.002 ? this.look : this.tgt; this.V = M4.lookAt(this.eye, T); this.VP = M4.mul(this.P, this.V); this.iVP = M4.inv(this.VP); this.px = (2 * Math.tan(fy / 2)) / h; const m = this.VP, r = (i, s) => [m[3] + s * m[i], m[7] + s * m[4 + i], m[11] + s * m[8 + i], m[15] + s * m[12 + i]]; this.pl = [r(0, 1), r(0, -1), r(1, 1), r(1, -1), r(2, 1)]; return this; }
  box(b) { for (const p of this.pl) { const x = p[0] > 0 ? b.hi[0] : b.lo[0], y = p[1] > 0 ? b.hi[1] : b.lo[1], z = p[2] > 0 ? b.hi[2] : b.lo[2]; if (p[0] * x + p[1] * y + p[2] * z + p[3] < 0) return false; } return true; }
  hull(h) { for (const p of this.pl) { const e = Math.hypot(p[0], p[1], p[2]) * 4; let ok = false; for (let i = 0; i < h.length; i += 3) if (p[0] * h[i] + p[1] * h[i + 1] + p[2] * h[i + 2] + p[3] > -e) { ok = true; break; } if (!ok) return false; } return true; }
  sphere(x, y, z, r) { for (const p of this.pl) { const l = Math.hypot(p[0], p[1], p[2]); if (p[0] * x + p[1] * y + p[2] * z + p[3] < -r * l) return false; } return true; }
  project(p) { const m = this.VP, w = m[3] * p[0] + m[7] * p[1] + m[11] * p[2] + m[15]; if (w <= 0) return null; return [((m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12]) / w) * 0.5 + 0.5, 0.5 - ((m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13]) / w) * 0.5, w]; }
  ray(u, v) { const m = this.iVP, x = u * 2 - 1, y = 1 - v * 2, q = (z) => { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w]; }; return V.norm(V.sub(q(0.9), this.eye)); }
}
// 視線と地面の交点
export function pickGround(o, d, max = 320) { let t = 0.2, prev = 0.2, h0 = 1; for (let i = 0; i < 400 && t < max; i++) { const x = o[0] + d[0] * t, y = o[1] + d[1] * t, z = o[2] + d[2] * t, h = y - W.H(x, z); if (h < 0) { let a = prev, b = t; for (let k = 0; k < 12; k++) { const m = (a + b) / 2; o[1] + d[1] * m - W.H(o[0] + d[0] * m, o[2] + d[2] * m) < 0 ? (b = m) : (a = m); } return [o[0] + d[0] * b, o[1] + d[1] * b, o[2] + d[2] * b]; } prev = t; t += Math.max(0.05, h * 0.45); } return null; }
// 地面から lift だけ上の面と視線の交点のうち、いまの距離 t0 にいちばん近いもの。
// 手前の小さな盛り上がりを拾って、つかんだ物が急に手前へ飛ぶのを防ぐ
export function pickNear(o, d, lift, t0, max = 60) {
  const f = (t) => o[1] + d[1] * t - W.H(o[0] + d[0] * t, o[2] + d[2] * t) - lift; let best = null, p = 0.5, hp = f(p);
  for (let t = 0.75; t <= max; t += 0.25) { const h = f(t); if (hp > 0 !== h > 0) { let a = p, b = t; for (let k = 0; k < 10; k++) { const m = (a + b) / 2; f(m) > 0 === hp > 0 ? (a = m) : (b = m); } if (best === null || Math.abs(b - t0) < Math.abs(best - t0)) best = b; } p = t; hp = h; }
  return best;
}
