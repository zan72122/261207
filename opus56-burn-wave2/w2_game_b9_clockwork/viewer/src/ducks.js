// ducks.js — ぜんまいのあひる親子（原版の「小さな物語」から）。鍵を巻くと、姫の後を一列でついて歩き、ほどけると止まる
import * as THREE from 'three';
import { Kit, M, T, RX, RY, RZ, mul, extr, creased, lathe, lch, sdfGeo, SD, Rigid, addRaw } from './kit.js';
const { ell, cap, min } = SD, PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// 形：y=0 が床。母は嘴まで約 32 cm、子は約 17 cm（頭の割合が大きい）
function body(chick) {
  const S = chick ? .42 : .76, hd = chick ? .105 : .070, hy = chick ? .262 : .268, hz = chick ? .118 : .172, by = .118, w = chick ? .112 : .118, L = chick ? .150 : .196;
  const f = (x, y, z) => { x /= S; y /= S; z /= S; const ax = Math.abs(x); let d = ell(x, y - by, z, w, .098, L); d = min(d, ell(x, y - by - .012, z - L * .46, w * .80, .088, .085), .05); d = min(d, cap(x, y, z, [0, by + .03, L * .55], [0, hy - .01, hz - .01], .058, chick ? .050 : .042), .055); d = min(d, ell(x, y - hy, z - hz, hd * .96, hd * .98, hd * 1.06), .03); d = min(d, cap(x, y, z, [0, by + .035, -L * .72], [0, by + (chick ? .085 : .105), -L * 1.22], .046, .010), .045); /* 翼 */ d = min(d, ell(ax - w * .90, y - by - .018 + (z + .02) * .10, z + .022, .026, .058, L * .66), .010); return d * S * .8; };
  const white = lch(.905, .030, 90), down = lch(.86, .108, 92), blue = lch(.70, .070, 245), tip = lch(.55, .080, 250), coral = lch(.66, .125, 24), cream = lch(.90, .045, 88);
  const st = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, mx = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), dk = lch(.58, .078, 248), dn = lch(.78, .118, 80);
  const col = (x, y, z, nx) => { x /= S; y /= S; z /= S; const ax = Math.abs(x), dy = y - by - .018 + (z + .02) * .10, e = Math.hypot(dy / .058, (z + .022) / (L * .665)), wing = st(1.0, .93, e) * st(w * .84, w * .92, ax) * st(.25, .5, Math.abs(nx)); let c = mx(chick ? down : white, cream, chick ? 0 : st(-.05, -.075, y - by)); if (wing > 0) { const u = (z + .022) / (L * .66), v = dy / .058, r = Math.abs(((-u * 2.6 + v * v * .7) % 1 + 1) % 1 - .5), k = chick ? dn : mx(mx(blue, tip, st(-.36, -.44, u)), dk, st(.30, .47, r) * st(-.46, -.34, u) * .85); c = mx(c, k, wing); } return { c, r: .24, m: 0 }; };
  const g = sdfGeo(f, [-.17 * S, -.02 * S, -.33 * S], [.17 * S, .40 * S, .30 * S], .0088 * S / (chick ? .60 : 1), col);
  // 母の首の、さんご色の飾りひも：首の表面を実際に測って、その上を一周させる
  let rib = null; if (!chick) { const p = [], c0 = [0, .216, .146], e = [0, -.441, .898]; for (let i = 0; i < 44; i++) { const a = i / 44 * 2 * PI, dx = Math.sin(a), dz = Math.cos(a), at = r => [dx * r * S, (c0[1] + e[1] * dz * r) * S, (c0[2] + e[2] * dz * r) * S]; let r = 0; for (let k = 0; k < 80 && r < .085; k++) { const d = f(...at(r)) / S; if (d > -.0004) break; r += Math.max(.0005, -d); } p.push(V(...at(r))); } rib = { g: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p, true), 88, .0085 * S, 8, true), c: coral, f: p[0] }; }
  // ブリキの玩具のつくり：左右二枚を合わせた継ぎ目が背から腹まで一周し、両側に小さな鋲が並ぶ。体の表面を実際にたどって置く
  const gr = (x, y, z) => { const e = .002 * S; return [(f(x + e, y, z) - f(x - e, y, z)) / (2 * e), (f(x, y + e, z) - f(x, y - e, z)) / (2 * e), (f(x, y, z + e) - f(x, y, z - e)) / (2 * e)]; }, on = (x, y, z, fix) => { for (let k = 0; k < 14; k++) { const d = f(x, y, z), n = gr(x, y, z); if (fix) n[0] = 0; const q = n[0] ** 2 + n[1] ** 2 + n[2] ** 2 || 1; x -= n[0] * d / q; y -= n[1] * d / q; z -= n[2] * d / q; if (Math.abs(d) < 1e-6) break; } return V(x, y, z); };
  const seam = [on(0, (by + .11) * S, -.02 * S, 1)], st0 = .0065 * S; for (let i = 0; i < 400; i++) { const p = seam[seam.length - 1], n = gr(0, p.y, p.z), l = Math.hypot(n[1], n[2]) || 1, q = on(0, p.y - n[2] / l * st0, p.z + n[1] / l * st0, 1); seam.push(q); if (i > 30 && q.distanceTo(seam[0]) < st0 * .8) break; }
  const riv = []; for (let i = 0; i < seam.length - 3; i += 6) for (const s of [-1, 1]) { const p = seam[i], q = on(s * .0135 * S, p.y, p.z), n = gr(q.x, q.y, q.z); riv.push([q, V(...n).normalize()]); }
  return { g, rib, S, hd, hy, hz, by, w, L, seam: new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam.slice(0, -1), true), seam.length * 2, .0021 * S, 6, true), riv };
}
function bowKey(r, t) { const k = new Kit(), s = new THREE.Shape(); s.moveTo(.18 * r, -.2 * r); for (const g of [1, -1]) { s.bezierCurveTo(g * .5 * r, -g * .95 * r, g * 1.25 * r, -g * .75 * r, g * 1.2 * r, 0); s.bezierCurveTo(g * 1.25 * r, g * .75 * r, g * .5 * r, g * .95 * r, g * .18 * r, g * .2 * r); if (g > 0) s.lineTo(-.18 * r, .2 * r); } s.closePath(); for (const g of [1, -1]) { const h = new THREE.Path(); h.absellipse(g * .72 * r, 0, .30 * r, .36 * r, 0, 2 * PI, g > 0); s.holes.push(h); } k.add(extr(s, t, t * .3, 2, 12), M.gold); return k; }
const DN = 4, PP = 4; // 一羽につき：体・左足・右足・鍵
export class Ducks {
  constructor(game, home) {
    this.g = game; const K = new Kit(); this.B = [body(false), body(true)]; this.D = []; const key = [bowKey(.046, .011).geo(), bowKey(.026, .007).geo()];
    for (let i = 0; i < DN; i++) { const b = this.B[i ? 1 : 0], S = b.S, o = i * PP; addRaw(K, b.g, null, o); K.at(o); { const tin = { c: i ? lch(.72, .10, 80) : lch(.60, .055, 245), r: .30, m: 1 }; K.add(b.seam.clone(), tin); for (const [q, n] of b.riv) K.add(new THREE.SphereGeometry(.0024 * b.S * (i ? 1.25 : 1), 7, 5), tin, mul(T(q.x, q.y, q.z), new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), n)), new THREE.Matrix4().makeScale(1, .55, 1))); } if (b.rib) { K.add(b.rib.g.clone(), { c: b.rib.c, r: .55, m: 0 }); const q = b.rib.f; K.add(new THREE.SphereGeometry(.0115, 18, 14), M.gold, T(q.x, q.y - .010, q.z + .006)); K.add(new THREE.TorusGeometry(.0116, .0016, 6, 24), M.gold, mul(T(q.x, q.y - .011, q.z + .006), RX(PI / 2))); } const orange = { c: lch(.70, .138, 58), r: .26, m: 0 }, eye = { c: lch(.20, .035, 40), r: .07, m: 0 };
      // 嘴：上下二枚の匙形、目、背中の座金と軸
      const bk = (y, h, l, t) => K.add(new THREE.SphereGeometry(1, 22, 14), orange, mul(T(0, y * S, (b.hz + b.hd * .98 + l * .35) * S), RX(t), new THREE.Matrix4().makeScale(b.hd * .52 * S, h * S, l * S))); bk(b.hy - b.hd * .10, .0115, b.hd * .62, -.10); bk(b.hy - b.hd * .27, .0075, b.hd * .50, .06); for (const s of [-1, 1]) { K.add(new THREE.SphereGeometry(b.hd * .165 * S, 16, 12), eye, T(s * b.hd * .74 * S, (b.hy + b.hd * .26) * S, (b.hz + b.hd * .60) * S)); K.add(new THREE.SphereGeometry(b.hd * .050 * S, 8, 6), { c: lch(.95, .02, 90), r: .2, m: 0 }, T(s * b.hd * .84 * S, (b.hy + b.hd * .34) * S, (b.hz + b.hd * .70) * S)); }
      const ky = (b.by + .088) * S, kz = -.045 * S; K.add(creased(lathe([[0, 0], [.028, 0], [.030, .004], [.026, .010], [.012, .012], [.010, .020], [0, .020]].map(q => [q[0] * S * 1.1, q[1] * S * 1.6]), 28)), M.gold, mul(T(0, ky, kz), RX(-.14)));
      // 足：水かきのある板と脚
      for (const s of [0, 1]) { K.at(o + 1 + s); const x = (s ? -1 : 1) * b.w * .46 * S, w = new THREE.Shape(), q = (chick => chick ? .050 : .056)(i > 0) * S; w.moveTo(-.25 * q, -.35 * q); w.quadraticCurveTo(-1.0 * q, .7 * q, -.98 * q, 1.35 * q); w.quadraticCurveTo(-.5 * q, 1.18 * q, 0, 1.55 * q); w.quadraticCurveTo(.5 * q, 1.18 * q, .98 * q, 1.35 * q); w.quadraticCurveTo(1.0 * q, .7 * q, .25 * q, -.35 * q); w.closePath(); K.add(extr(w, .010 * S, .003 * S, 2, 10), orange, mul(T(x, .005 * S, -.01 * S), RX(PI / 2), RZ(0), new THREE.Matrix4().makeScale(1, 1, 1))); K.add(new THREE.CylinderGeometry(.0085 * S, .0105 * S, .070 * S, 12), orange, T(x, .040 * S, -.012 * S)); }
      K.at(o + 3); const kh = .062 * S; K.add(new THREE.CylinderGeometry(.0062 * S, .0062 * S, kh, 12), M.gold, T(0, ky + kh / 2, kz)); addRaw(K, key[i ? 1 : 0], mul(T(0, ky + kh + .020 * S * (i ? 1.0 : 1.3), kz), RY(PI / 2)), o + 3);
      const h = home[i]; this.D.push({ i, b, S, x: h[0], z: h[1], yaw: h[2], y: 0, v: 0, ph: i * .7, off: [0, 0], key: i, kv: 0, hop: 0, s: 0, lean: 0, wag: 0, look: 0, pit: 0, L: i ? .115 : .20 });
    }
    this.r = new Rigid(K, DN * PP, { solid: true, wear: .55, scale: 3.2, cells: 150, ao: .75 }); this.mesh = this.r.mesh; this.prop = this.r.prop; this.e = 0; this.trail = null; this.m = new THREE.Matrix4(); this.awake = 0; this.used = false; for (const d of this.D) d.y = game.ground(d.x, d.z); this.write(0);
  }
  get max() { return 46; }
  pos(i) { const d = this.D[i]; return V(d.x, d.y + .16 * d.S + .06, d.z); }
  // 触れた：鍵を巻く。寝ていたら、姫までの道をひいて歩きだす
  wind(i, k = 1) { const d = this.D[i]; d.hop = 1; d.kv -= 16 * k; this.used = true; const was = this.e; this.e = Math.min(this.max * 1.6, this.e + 30 * k); if (was <= 0) this.start(); }
  start() { const p = this.g.pos, D = this.D, m = D[0], pts = []; for (let i = DN - 1; i >= 0; i--) pts.push([D[i].x, D[i].z]); const q = this.g.nav.path(m.x, m.z, p.x, p.z); if (q) for (const a of q.slice(1)) pts.push([a.x, a.z]); this.lay(pts); }
  lay(pts) { let s = 0; const t = this.trail = []; pts.forEach((p, i) => { if (i) s += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]); t.push([p[0], p[1], s]); }); for (let i = 0; i < DN; i++) this.D[i].s = t[DN - 1 - i][2]; }
  at(s) { const t = this.trail; let a = 0; while (a < t.length - 2 && t[a + 1][2] < s) a++; const p = t[a], q = t[Math.min(t.length - 1, a + 1)], l = q[2] - p[2], u = l > 1e-5 ? clamp((s - p[2]) / l, 0, 1) : 0; return [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u, q[0] - p[0], q[1] - p[1]]; }
  // 正午：姫のまわりを輪になって歩く
  noon(c) { if (!this.used) return; this.e = Math.max(this.e, 30); this.ring = { c, t: 0 }; for (const d of this.D) d.off = [0, 0]; }
  free() { if (!this.ring) return; this.ring = null; this.start(); }
  update(dt) {
    const G = this.g, D = this.D, p = G.pos; this.e = Math.max(0, this.e - dt); const run = clamp(this.e / 4, 0, 1); this.awake += ((this.e > 0 ? 1 : 0) - this.awake) * (1 - Math.exp(-dt * (this.e > 0 ? 6 : 1.6)));
    if (this.trail && this.e > 0 && !this.ring) { const t = this.trail, e = t[t.length - 1], l = Math.hypot(p.x - e[0], p.z - e[1]); if (l > 3) this.start(); else if (l > .14) t.push([p.x, p.z, e[2] + l]); while (t.length > 40 && t[1][2] < D[DN - 1].s - 1.2) t.shift(); }
    for (const d of D) {
      let vx = 0, vz = 0, want = null; const ox = d.x, oz = d.z;
      if (this.ring) { const r = this.ring; if (!d.i) r.t += dt; const a = r.t * .62 - d.i * (d.i ? .30 : 0) - (d.i ? .16 : 0), R = 1.55; d.x = r.c.x + Math.sin(a) * R; d.z = r.c.z + Math.cos(a) * R; want = a + PI / 2; }
      else if (this.trail && this.e > 0) { const end = this.trail[this.trail.length - 1][2], goal = d.i ? D[d.i - 1].s - (d.i === 1 ? .44 : .30) : end - .95, vm = Math.min(d.i ? 2.9 : 2.5, Math.max(0, (goal - d.s) * (d.i ? 4.5 : 2.2))) * run; d.v += (vm - d.v) * (1 - Math.exp(-dt * 7)); if (d.v < .04) d.v = 0; d.s += d.v * dt; const a = this.at(d.s); /* 姫や壁の近くでは、横へよける */ d.x = a[0] + d.off[0]; d.z = a[1] + d.off[1]; if (d.v > .05 && Math.hypot(a[2], a[3]) > 1e-4) want = Math.atan2(a[2], a[3]); }
      else d.v = 0;
      // 姫にぶつからない
      { const dx = d.x - p.x, dz = d.z - p.z, q = Math.hypot(dx, dz) || 1e-3, R = d.i ? .46 : .54; if (q < R && !this.ring) { const k = (R - q) * Math.min(1, dt * 9), nx = d.x + dx / q * k, nz = d.z + dz / q * k; if (G.nav.walk(nx, nz)) { d.off[0] += dx / q * k; d.off[1] += dz / q * k; d.x = nx; d.z = nz; } } else if (d.v > .1) { d.off[0] *= Math.exp(-dt * .9); d.off[1] *= Math.exp(-dt * .9); } }
      // 回る床の上：起きていれば足踏みで居場所を保ち、眠っていれば床と一緒に回る
      let fv = 0; const c = d.y > -.6 && !this.ring ? G.power.carry(d.x, d.z) : null; if (c && c.a) { const a = -c.a, x = d.x - c.cx, z = d.z - c.cz, r = Math.hypot(x, z); if (this.e <= 0) { const co = Math.cos(a), si = Math.sin(a), nx = c.cx + co * x + si * z, nz = c.cz - si * x + co * z; d.x = nx; d.z = nz; d.yaw += a; this.trail = null; } else if (d.v < .05) { fv = Math.abs(a) * r / dt; want = Math.atan2(z * -Math.sign(a), -x * -Math.sign(a)); } }
      const mx = d.x - ox, mz = d.z - oz, mv = Math.hypot(mx, mz) / Math.max(dt, 1e-3), step = Math.min(3, this.e > 0 ? (d.v || (this.ring ? .96 : 0)) + fv + (d.v < .05 && !this.ring ? mv : 0) : 0); if (this.e <= 0 && mv > .05 && !(c && c.a)) d.ph += mv * dt / d.L * PI * 2; if (want != null) d.yaw += wrap(want - d.yaw) * (1 - Math.exp(-dt * 9)); else if (this.e > 0) d.yaw += wrap(Math.atan2(p.x - d.x, p.z - d.z) - d.yaw) * (1 - Math.exp(-dt * 2.5));
      d.ph += step * dt / d.L * PI * 2; d.go = clamp(step * 2.2, 0, 1); const gy = G.ground(d.x, d.z); d.y += (gy - d.y) * (1 - Math.exp(-dt * 16)); const f = .16 * d.S, yf = G.ground(d.x + Math.sin(d.yaw) * f, d.z + Math.cos(d.yaw) * f), yb = G.ground(d.x - Math.sin(d.yaw) * f, d.z - Math.cos(d.yaw) * f); d.pit += (clamp(Math.atan2(yb - yf, 2 * f), -.5, .5) - d.pit) * (1 - Math.exp(-dt * 10));
      d.hop = Math.max(0, d.hop - dt * 2.4); const kt = this.e > 0 ? 2.6 * run : 0; d.kv += (kt - d.kv) * (1 - Math.exp(-dt * 3)); d.key += d.kv * dt;
      if (this.e > 0 && this.e < 3 && (d.tk = (d.tk || 0) + dt) > .16 + (3 - this.e) * .12) { d.tk = 0; if (!d.i) G.sound.play('tick', 0, .35); }
    }
    this.write(dt); this.r.u.uGlow.value = 0;
  }
  write() {
    const t = performance.now() * .001; for (const d of this.D) { const o = d.i * PP, B = this.r.B, S = d.S, go = d.go || 0, a = d.ph, sw = Math.sin(a), hop = Math.sin(PI * d.hop) * .055 * S * (d.hop > 0 ? 1 : 0) * 1.6, dn = (1 - this.awake) * -.016 * S; const root = mul(T(d.x, d.y, d.z), RY(d.yaw)), lift = Math.abs(Math.cos(a)) * .010 * S * go;
      // 体：左右へ体重を移しながら、よちよち揺れる
      const hipY = .05 * S; B[o].copy(root).multiply(T(sw * -.012 * S * go, hop + lift + dn, 0)).multiply(T(0, hipY, 0)).multiply(RZ(sw * .15 * go)).multiply(RY(sw * .10 * go)).multiply(RX(d.pit + Math.sin(a * 2) * .035 * go - .10 * Math.sin(PI * d.hop))).multiply(T(0, -hipY, 0));
      for (const s of [0, 1]) { let u = (a / (2 * PI) + (s ? .5 : 0)) % 1; if (u < 0) u++; const L = d.L; /* 前半は床に着いたまま後ろへ、後半は持ち上げて前へ */ let z, y = 0, r = 0; if (u < .5) z = L * (.25 - u); else { const q = (u - .5) * 2, e = q * q * (3 - 2 * q); z = L * (-.25 + .5 * e); y = Math.sin(PI * q) * .030 * S; r = Math.sin(PI * q) * .45 * (1 - q) * 1.6; } z *= go; y *= go; r *= go; const zz = z * 1, slope = -Math.tan(d.pit) * zz; B[o + 1 + s].copy(root).multiply(T(0, y + hop * .9 + slope, zz)).multiply(RX(d.pit + r)); }
      const ky = (d.b.by + .088) * S, kz = -.045 * S; B[o + 3].copy(B[o]).multiply(T(0, ky, kz)).multiply(RX(-.14)).multiply(RY(d.key)).multiply(T(0, -ky, -kz)); }
    void t;
  }
}
