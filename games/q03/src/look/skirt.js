// スカート。入力は姿勢（腰と腿の向き・支えの面・手の位置）だけ。
// 目標の形（立ち姿⇄座って広がる形）へ布の粒がばねで追いつく。姿勢には何も返さない。
import * as THREE from 'three';
import { q as Q, v as V, clamp, lerp, smooth } from '../core/m.js';
import { J, S } from '../motion/rig.js';
import { Follow } from './solver.js';
import { pushCapsule, pushSupport } from './collide.js';
const NC = 36, NR = 9;                       // 布の粒（周・縦）
// 描く点 q が腿より内側にあれば、布の表の向き n へ、腿の外まで出す（粒と粒のあいだから、ひざが突き出ないように）
function clear(q, nx, ny, nz, B, R) {
  for (const S of [B.thighL, B.thighR, B.shinL, B.shinR]) {
    const [a, b] = S, bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = q[0] - a[0], py = q[1] - a[1], pz = q[2] - a[2]; if (px * px + py * py + pz * pz > .16) continue; const h = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz || 1e-9)), x = px - bx * h, y = py - by * h, z = pz - bz * h, dn = x * nx + y * ny + z * nz, side = x * x + y * y + z * z - dn * dn; if (side >= R * R) continue;
    let t = Math.sqrt(R * R - side) - dn; if (t <= 0) continue; t *= smooth(.17, .11, t); q[0] += nx * t; q[1] += ny * t; q[2] += nz * t;
  }
}
export class Skirt {
  constructor(spec, material, inner) {
    this.s = spec; this.sim = new Follow(NC * NR); this.time = 0; this.sit = 0;
    for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) { const i = r * NC + c, u = r / (NR - 1); this.sim.w[i] = lerp(46, spec.hemW ?? 13, Math.pow(u, .7)); this.sim.z[i] = lerp(.9, spec.hemZ ?? .42, u); }
    this.outer = this.surface(spec.cols || 108, spec.rows || 30, material); this.inner = inner && this.surface(72, 10, inner); this.meshes = [this.outer.mesh, this.inner?.mesh].filter(Boolean);
  }
  surface(cols, rows, mat) {
    const W = cols + 1, n = W * (rows + 1), g = new THREE.BufferGeometry(), uv = new Float32Array(n * 2), idx = [];
    for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { uv[(j * W + i) * 2] = i / cols; uv[(j * W + i) * 2 + 1] = 1 - j / rows; }
    for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, c, d, a, d, b); }
    const pos = new THREE.BufferAttribute(new Float32Array(n * 3), 3), nor = new THREE.BufferAttribute(new Float32Array(n * 3), 3); pos.usage = nor.usage = THREE.DynamicDrawUsage; g.setAttribute('position', pos); g.setAttribute('normal', nor); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setIndex(idx);
    const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.castShadow = mesh.receiveShadow = true; return { mesh, cols, rows, W, idx: g.index.array };
  }
  goals(P, wp, PL) {
    const G = PL ? Math.hypot(PL[0], PL[1]) : 0, hill = this.hill = smooth(.05, .6, G) * (1 - (this.sit || 0));
    const s = this.s, HQ = P.q[J.hips], hp = wp[J.hips], g = this.sim.g, pitch = t => { const d = Q.rot(P.q[J[t]], [0, -1, 0]); return Math.atan2(d[2], -d[1]); }, aL = pitch('thighL'), aR = pitch('thighR'), avg = (aL + aR) / 2;
    const sit = this.sit = smooth(.55, 1.25, avg) * (1 - clamp(P.s[S.stand])), kL = V.sub(wp[J.shinL], hp), kR = V.sub(wp[J.shinR], hp), inv = Q.conj(HQ), KL = Q.rot(inv, kL), KR = Q.rot(inv, kR), AL = Q.rot(inv, V.sub(wp[J.footL], hp)), AR = Q.rot(inv, V.sub(wp[J.footR], hp)), legY = (K, A, D) => D < K[2] ? lerp(0, K[1], D / K[2]) : lerp(K[1], A[1], clamp((D - K[2]) / (A[2] - K[2] || 1))); 
    // 立っている間の裾の高さの上限：もとの形か、腿の線の、高いほう＋布の厚み。前へ上げた腿には布が乗るが、それより上へはめくれない
    const F = V.norm((d => [d[0], 0, d[2]])(Q.rot(HQ, [0, 0, 1]))), kn = [kL, kR].map(k => [V.dot(k, F), k[1]]), cap = this.cap ??= new Float32Array(NC * NR), col = this.col ??= new Float32Array(NR * 3), over = f => { let h = -9; for (const [a, b] of kn) if (a > .05 && f > 0) h = Math.max(h, f <= a ? b * f / a : b - (f - a) * 1.3); return h; };
    // 布はひざに持ち上げられ、ひざが下りてもすぐには落ちない（急いで登っても、1歩ごとに跳ねない）
    const E = this.env ??= [null, null], sd = [F[2], 0, -F[0]], fall = .5 * this.dt, held = [kL, kR].map((k, i) => { const f = V.dot(k, F), e = E[i]; if (!e || hill <= 0) { E[i] = [f, k[1]]; return k; } e[0] = Math.max(f, e[0] - fall); e[1] = Math.max(k[1], e[1] - fall); return V.add(V.add(V.mul(F, e[0]), V.mul(sd, V.dot(k, sd))), [0, e[1], 0]); });
    const past = this.past ??= new Float32Array(NC * NR * 3), most = 2.4 * this.dt, keep = this.hung && hill > 0; this.hung = hill > 0;
    for (let c = 0; c < NC; c++) {
      const th = c / NC * Math.PI * 2, sx = Math.sin(th), cz = Math.cos(th), L = s.len(th), Rh = s.hem(th), side = smooth(-.55, .55, sx), leg = lerp(aR, aL, side);
      for (let r = 0; r < NR; r++) {
        const u = r / (NR - 1), f = s.profile(u), rad = lerp(.09, Rh, f[0]), y = .068 - L * f[1];
        // 立ち姿：脚の振りの一部だけ布が運ばれる
        const amt = leg * smooth(.05, .8, u) * (s.follow ?? .5) * (1 - sit) * (1 - .8 * hill), ca = Math.cos(amt), sa = Math.sin(amt); let p = [sx * rad, y * ca - 0 * sa, cz * rad * .94 - y * sa]; p[1] += cz * rad * sa * .35;
        const legOut = Math.max(0, Math.sin(leg)) * Math.max(0, cz) * u * .1 * (1 - sit) * (1 - hill); p[2] += legOut;
        if (sit > 0) { // 座り姿：放射状にふわりと広げる
          const D = .1 + L * u * lerp(.86, 1, Math.max(0, cz)), fr = smooth(.25, .8, cz), ly = lerp(legY(KR, AR, D * cz), legY(KL, AL, D * cz), side) + .098 + .05 * smooth(.26, .4, D), y0 = lerp(.068, -.098, smooth(0, .42, u)), lap = fr * Math.max(0, ly - y0) * smooth(.0, .12, D), dome = Math.sin(Math.PI * clamp(u * 1.05)) * (s.puff ?? .05), q = [sx * D * .98, y0 + lap + dome * (1 - fr * .6), cz * D]; p = V.lerp(p, q, sit);
        }
        const w = Q.rot(HQ, p); col[r * 3] = w[0]; col[r * 3 + 1] = w[1]; col[r * 3 + 2] = w[2]; cap[r * NC + c] = r < 2 ? 9 : Math.max(y, over(w[0] * F[0] + w[2] * F[2])) + .1;
      }
      if (hill > 0) this.drape(col, Q.rot(HQ, [sx, 0, cz]), PL, held, hill);
      for (let r = 0; r < NR; r++) { const i = r * NC + c, o = i * 3; { const x = col[r * 3], z = col[r * 3 + 2]; let a = x * F[0] + z * F[2], b = x * sd[0] + z * sd[2], y = col[r * 3 + 1]; if (keep && r) { const da = a - past[o], dy = y - past[o + 1], db = b - past[o + 2], l = Math.hypot(da, dy, db); if (l > most) { const k = most / l; a = past[o] + da * k; y = past[o + 1] + dy * k; b = past[o + 2] + db * k; col[r * 3] = F[0] * a + sd[0] * b; col[r * 3 + 1] = y; col[r * 3 + 2] = F[2] * a + sd[2] * b; } } past[o] = a; past[o + 1] = y; past[o + 2] = b; } if (sit < 1 && r > 1) { if (hill > 0) cap[i] = Math.max(col[r * 3 + 1] + .005, lerp(cap[i], -9, hill)); col[r * 3 + 1] = Math.min(col[r * 3 + 1], lerp(cap[i], 9, sit)); } g[o] = hp[0] + col[r * 3]; g[o + 1] = hp[1] + col[r * 3 + 1]; g[o + 2] = hp[2] + col[r * 3 + 2]; cap[i] += hp[1] + .03; }
    }
  }
  // 階段の上の形（1列ぶん）。段にふれた所で布を終わらせ、前へ上げたひざは越えてから落とす。余った布が段の上で折り返さない
  drape(col, dir, PL, knees, hill) {
    const l = Math.hypot(dir[0], dir[2]) || 1, dx = dir[0] / l, dz = dir[2] / l, sl = PL[0] * dx + PL[1] * dz, floor = q => PL[2] + sl * q + .035, H = this.hh ??= new Float32Array(NR * 2), O = this.ho ??= new Float32Array(NR * 2), at = t => { const k = clamp(t, 0, 1) * (NR - 1), i = Math.min(NR - 2, Math.floor(k)), f = k - i; return [lerp(H[i * 2], H[i * 2 + 2], f), lerp(H[i * 2 + 1], H[i * 2 + 3], f)]; };
    let len = 0; for (let r = 0; r < NR; r++) { H[r * 2] = col[r * 3] * dx + col[r * 3 + 2] * dz; H[r * 2 + 1] = col[r * 3 + 1] + (sl < 0 ? sl * H[r * 2] * .3 * r / (NR - 1) : 0); if (r) len += Math.hypot(H[r * 2] - H[r * 2 - 2], H[r * 2 + 1] - H[r * 2 - 1]); }
    let cut = 1; for (let r = 1; r < NR; r++) { const d1 = H[r * 2 + 1] - floor(H[r * 2]); if (d1 < 0) { const d0 = H[r * 2 - 1] - floor(H[r * 2 - 2]); cut = Math.max(.35, (r - 1 + clamp(d0 / (d0 - d1 || 1))) / (NR - 1)); break; } }
    for (let r = 0; r < NR; r++) { const q = at(r / (NR - 1) * cut); O[r * 2] = q[0]; O[r * 2 + 1] = q[1]; }
    const top = at(0), hem = at(cut);
    for (const k of knees) { // ひざがこの列の近くにあり、もとの形より外へ出るときだけ
      const kq = k[0] * dx + k[2] * dz + .07, ky = k[1] + .062, lat = Math.abs(k[0] * dz - k[2] * dx), near = smooth(.2, .09, lat); if (near <= 0 || kq < .03) continue;
      let qc = hem[0]; for (let r = 1; r < NR; r++) if (O[r * 2 + 1] < ky) { const f = clamp((O[r * 2 - 1] - ky) / (O[r * 2 - 1] - O[r * 2 + 1] || 1)); qc = lerp(O[r * 2 - 2], O[r * 2], f); break; }
      const w = near * smooth(.03, .16, kq) * smooth(-.11, .05, kq - qc); if (w <= 0) continue; const hq = kq + .03, hy = Math.max(floor(hq), ky - .5), a = Math.hypot(kq - top[0], ky - top[1]), b = Math.hypot(hq - kq, hy - ky), T = Math.max(Math.min(len, a + b), a + Math.min(b, .17));
      for (let r = 1; r < NR; r++) { const e = r / (NR - 1) * T, m = [top[0], top[1]]; if (e < a) { const f = e / a; m[0] = lerp(top[0], kq, f); m[1] = lerp(top[1], ky, f); } else { const f = (e - a) / (b || 1); m[0] = lerp(kq, hq, f) ; m[1] = lerp(ky, hy, f); } O[r * 2] = lerp(O[r * 2], m[0], w); O[r * 2 + 1] = lerp(O[r * 2 + 1], m[1], w); }
    }
    for (let r = 1; r < NR; r++) { const q = H[r * 2], dq = (O[r * 2] - q) * hill; col[r * 3] += dx * dq; col[r * 3 + 2] += dz * dq; col[r * 3 + 1] = lerp(col[r * 3 + 1], O[r * 2 + 1], hill); }
  }
  update(dt, P, wp, B) {
    // 支えの面の傾きと高さを、なめらかに追う（平地⇄階段で布が跳ねないように）
    const flat = P.support.r <= 0, upright = flat && P.s[S.stand] > .5, PL = this.plane ??= [0, 0, -.6]; if (flat) { const q = P.support, h = wp[J.hips], gx = -q.n[0] / q.n[1], gz = -q.n[2] / q.n[1], k = this.was ? 1 - Math.exp(-dt * 9) : 1; PL[0] += (gx - PL[0]) * k; PL[1] += (gz - PL[1]) * k; PL[2] += (q.p[1] + gx * (h[0] - q.p[0]) + gz * (h[2] - q.p[2]) - h[1] - PL[2]) * k; } this.was = flat;
    this.time += dt; this.dt = dt; this.goals(P, wp, flat ? PL : null); this.legs = B; const base = this.w0 ??= this.sim.w.slice(), z0 = this.z0 ??= this.sim.z.slice(), tight = 1 + 1.1 * (this.hill || 0); for (let i = 0; i < base.length; i++) { this.sim.w[i] = Math.min(58, base[i] * tight); this.sim.z[i] = lerp(z0[i], .95, this.hill || 0); } const s = this.s, wind = P.s[S.wind], T = P.support.t, N = P.support.n, t = this.time, sim = this.sim, fl = s.flutter ?? 1, sit = this.sit;
    const force = (i, f, o) => { const r = Math.floor(i / NC), u = r / (NR - 1), th = (i % NC) / NC * 6.283, e = u * u * wind * fl, n1 = Math.sin(th * 3 + t * 13 - u * 5) * .5 + Math.sin(th * 5 - t * 19) * .3, bk = .5 - .5 * Math.cos(th), Tk = -6 - 16 * bk, Nk = (2 + 9 * bk) + (8 + 20 * bk) * n1; f[0] = (T[0] * Tk + N[0] * Nk) * e; f[1] = (T[1] * Tk + N[1] * Nk) * e - 2.2 * u; f[2] = (T[2] * Tk + N[2] * Nk) * e; };
    const ax = wp[J.hips], sup = P.support;
    const collide = (i, x, o) => {
      if (i < NC) return; const lr = .058 + .012;
      pushCapsule(x, o, B.thighL[0], B.thighL[1], lr); pushCapsule(x, o, B.thighR[0], B.thighR[1], lr); if (i > NC * 3) { pushCapsule(x, o, B.shinL[0], B.shinL[1], .056); pushCapsule(x, o, B.shinR[0], B.shinR[1], .056); }
      for (const h of [B.handL, B.handR]) { const dx = x[o] - h[0], dy = x[o + 1] - h[1] + .04, dz = x[o + 2] - h[2], d2 = dx * dx + dy * dy + dz * dz; if (d2 < .0072) { const ix = ax[0] - x[o], iz = ax[2] - x[o + 2], l = Math.hypot(ix, iz) || 1, k = .085 - Math.sqrt(d2); x[o] += ix / l * k; x[o + 2] += iz / l * k; } }
      if (upright && x[o + 1] > this.cap[i]) x[o + 1] = Math.max(this.cap[i], x[o + 1] - .02);
      if (flat) { const y = PL[2] + ax[1] + PL[0] * (x[o] - ax[0]) + PL[1] * (x[o + 2] - ax[2]) + .012; if (x[o + 1] < y) x[o + 1] = Math.min(y, x[o + 1] + .02); } else pushSupport(x, o, sup, .012);
    };
    sim.step(dt, force, collide); this.render(this.outer, false); if (this.inner) this.render(this.inner, true);
  }
  render(S0, inner) {
    const { cols, rows, W, mesh, idx } = S0, s = this.s, X = this.sim.x, pos = mesh.geometry.attributes.position.array, nor = mesh.geometry.attributes.normal.array, cr = (a, b, c, d, t) => .5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
    // 布の面の向き（ひだは表へ、裏地は裏へずらす基準）。粒ごとに1こま1回だけ求める
    const NM = this.nm ??= new Float32Array(NC * NR * 3); if (!inner) for (let r = 0; r < NR; r++) for (let c = 0; c < NC; c++) {
      const o = (r * NC + c) * 3, e = (r * NC + (c + 1) % NC) * 3, w = (r * NC + (c + NC - 1) % NC) * 3, u = (Math.max(0, r - 1) * NC + c) * 3, d = (Math.min(NR - 1, r + 1) * NC + c) * 3, ax = X[d] - X[u], ay = X[d + 1] - X[u + 1], az = X[d + 2] - X[u + 2], bx = X[e] - X[w], by = X[e + 1] - X[w + 1], bz = X[e + 2] - X[w + 2], nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx, l = Math.hypot(nx, ny, nz) || 1; NM[o] = nx / l; NM[o + 1] = ny / l; NM[o + 2] = nz / l;
    }
    for (let j = 0; j <= rows; j++) {
      const v = (j / rows) * (inner ? s.innerLen ?? .97 : 1), rr = v * (NR - 1), r1 = Math.min(NR - 2, Math.floor(rr)), rt = rr - r1, R0 = Math.max(0, r1 - 1) * NC, R1 = r1 * NC, R2 = (r1 + 1) * NC, R3 = Math.min(NR - 1, r1 + 2) * NC;
      for (let i = 0; i <= cols; i++) {
        const cc = (i % cols) / cols * NC, c1 = Math.floor(cc), ct = cc - c1, a = (c1 + NC - 1) % NC, b = c1 % NC, c = (c1 + 1) % NC, d = (c1 + 2) % NC, o = (j * W + i) * 3; let P = [0, 0, 0];
        for (let k = 0; k < 3; k++) { const row = R => cr(X[(R + a) * 3 + k], X[(R + b) * 3 + k], X[(R + c) * 3 + k], X[(R + d) * 3 + k], ct); P[k] = cr(row(R0), row(R1), row(R2), row(R3), rt); }
        const th = (i % cols) / cols * Math.PI * 2, fold = s.ruffle(th, inner ? v : j / rows), disp = inner ? Math.min(0, fold) - .013 - .006 * v : fold, n = k => { const A = NM[(R1 + b) * 3 + k], B = NM[(R1 + c) * 3 + k], C = NM[(R2 + b) * 3 + k], D = NM[(R2 + c) * 3 + k]; return (A + (B - A) * ct) * (1 - rt) + (C + (D - C) * ct) * rt; }, ox = n(0), oy = n(1), oz = n(2), l = Math.hypot(ox, oy, oz) || 1;
        const q = [P[0] + ox / l * disp, P[1] + oy / l * disp, P[2] + oz / l * disp]; if (this.legs) clear(q, ox / l, oy / l, oz / l, this.legs, inner ? .063 : .071); pos[o] = q[0]; pos[o + 1] = q[1]; pos[o + 2] = q[2];
      }
    }
    nor.fill(0);
    for (let k = 0; k < idx.length; k += 3) { const a = idx[k] * 3, b = idx[k + 1] * 3, c = idx[k + 2] * 3, ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2], nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; for (const q of [a, b, c]) { nor[q] += nx; nor[q + 1] += ny; nor[q + 2] += nz; } }
    for (let j = 0; j <= rows; j++) { const a = j * W * 3, b = a + cols * 3; for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = nor[a + k] + nor[b + k]; }
    for (let k = 0; k < nor.length; k += 3) { const l = Math.hypot(nor[k], nor[k + 1], nor[k + 2]) || 1; nor[k] /= l; nor[k + 1] /= l; nor[k + 2] /= l; }
    mesh.geometry.attributes.position.needsUpdate = mesh.geometry.attributes.normal.needsUpdate = true;
  }
  dispose() { for (const m of this.meshes) m.geometry.dispose(); }
}
