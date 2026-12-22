// 育つもの・舞うもの：花、花のアーチ、積もる紙吹雪、音符、きらめき、花火、ほたる、小鳥、船、雲
import * as THREE from 'three';
import { P, G, merge, sculpt, star, uber, U } from './geo.js';
import { ok, lerp, clamp, ss, rng, TAU, damp } from './util.js';
import { E, EL, HOUSES, LEVER, HW, ground, top, onBridge, pathDist } from './land.js';
import { C } from './props.js';
const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = new THREE.Vector3(), V = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), EU = new THREE.Euler(), o = {}, col = new THREE.Color();
const put = (m, i, x, y, z, q, sx, sy = sx, sz = sx) => { M.compose(V.set(x, y, z), q, S.set(sx, sy, sz)); m.setMatrixAt(i, M); };
const inst = (g, mat, n, par, cast = false) => { const m = new THREE.InstancedMesh(g, mat, n); m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.frustumCulled = false; m.castShadow = cast; m.receiveShadow = cast; const z = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) m.setMatrixAt(i, z); par.add(m); return m; };
const nq = {}, near = (x, z, m) => HOUSES.some(h => { h.edge.at(h.js, h.lat, nq); return Math.hypot(nq.x - x, nq.z - z) < m; });
export const PARTY = [ok(.70, .19, 15), ok(.80, .16, 65), ok(.90, .16, 98), ok(.78, .17, 145), ok(.76, .13, 215), ok(.70, .15, 300), ok(.82, .13, 350), ok(.96, .02, 90)];

// アーチの場所（木より先に決める）
export function archSpots(lamps) {
  const l = []; for (const e of EL) { let n = 0; for (let s = .9; s < e.len - .8 && n < 3; s += .15) { e.at(s, 0, o); const c = { x: o.x, y: o.y, z: o.z, yaw: Math.atan2(o.tx, o.tz) }; if (onBridge(e, s, .75) || Math.abs(o.slope) > .3 || l.some(a => Math.hypot(a.x - c.x, a.z - c.z) < 2.7)) continue; let good = true; for (const lt of [-1.08, 1.08]) { e.at(s, lt, o); if (pathDist(o.x, o.z, e) < .9 || ground(o.x, o.z) < .55 || near(o.x, o.z, .8) || HOUSES.some(h => Math.hypot(h.x - o.x, h.z - o.z) < 1.2) || lamps.some(q => Math.hypot(q.x - o.x, q.z - o.z) < .5) || Math.hypot(LEVER.x - o.x, LEVER.z - o.z) < 1.1) good = false; } if (!good) continue; l.push({ e, s, ...c, p: 0, pv: 0 }); n++; } } return l;
}
export class Garden {
  constructor(stage, spots) {
    this.stage = stage; const R = rng(31), w = stage.world, mat = this.mat = uber({ side: THREE.DoubleSide }), stem = (h = .3) => P(G.cyl(.014, .018, h, 5), ok(.62, .15, 140), { at: [0, h / 2, 0] }), lf = (h) => P(G.sph(.06, 6, 4), ok(.68, .15, 138), { s: [.5, .16, 1.2], at: [.05, h, .02], rot: [.3, .6, .4] });
    const petals = (n, r, c, y, t = .5, sz = [.6, .28, 1.15]) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU; return P(G.sph(.075, 6, 4), c, { s: sz, e: .22, r: .6, rot: [-t, a, 0, 'YXZ'], at: [Math.sin(a) * r, y, Math.cos(a) * r] }); });
    const fl = [
      merge([stem(.3), lf(.12), petals(8, .085, C.white, .31, .25), P(G.sph(.055, 7, 4), C.yellow, { at: [0, .325, 0], s: [1, .6, 1], e: .2 })]),
      merge([stem(.34), lf(.14), P(G.lathe([[0, 0], [.07, .02], [.1, .08], [.09, .16], [.105, .21]], 12), (x, y, z) => ok(.68, .19, 18 + 20 * Math.abs(Math.sin(Math.atan2(z, x) * 1.5))), { at: [0, .32, 0], e: .22 })]),
      merge([stem(.36), petals(6, .07, ok(.66, .17, 300), .36, .8), P(G.sph(.045, 6, 4), C.yellow, { at: [0, .38, 0], e: .2 }), lf(.13)]),
      merge([stem(.28), lf(.1), petals(6, .08, ok(.80, .14, 355), .29, .35), petals(6, .045, ok(.88, .09, 5), .315, .7), P(G.sph(.035, 6, 4), C.yellow, { at: [0, .34, 0] })]),
      merge([stem(.24), petals(5, .06, ok(.70, .14, 245), .25, .3), P(G.sph(.035, 6, 4), C.cream, { at: [0, .27, 0] }), [[.1, .16, .04], [-.08, .19, .07]].map(q => petals(5, .045, ok(.76, .12, 235), q[1], .3, [.45, .22, .8]).map(g => g.translate(q[0], 0, q[2])))]),
    ];
    this.slots = []; for (const e of EL) for (const sd of [-1, 1]) for (let s = .25; s < e.len - .1; s += .25) { const ss_ = s + (R() - .5) * .16, lt = sd * (.88 + R() * R() * .95); e.at(ss_, lt, o); if (onBridge(e, ss_, .15) || pathDist(o.x, o.z, e) < .86 || near(o.x, o.z, .62) || HOUSES.some(h => Math.hypot(h.x - o.x, h.z - o.z) < 1.08) || Math.hypot(LEVER.x - o.x, LEVER.z - o.z) < .95 || stage.lamps.some(q => Math.hypot(q.x - o.x, q.z - o.z) < .22)) continue; const y = ground(o.x, o.z); if (y < .52 || Math.abs(y - o.y) > .55) continue; const c = Math.floor(ss_ / 2.6 + e.id.charCodeAt(0) * 1.7 + e.id.charCodeAt(1)) % 5; this.slots.push({ e, s: ss_, x: o.x, y: y - .015, z: o.z, k: R() < .72 ? c : Math.floor(R() * 5), sz: .85 + R() * .5, rot: R() * TAU, g: 0, v: 0, t: 0, n: 0 }); }
    const cnt = [0, 0, 0, 0, 0]; for (const q of this.slots) q.i = cnt[q.k]++; this.fm = fl.map((g, i) => inst(g, mat, Math.max(1, cnt[i]), w, true)); this.fm.forEach(m => { m.castShadow = false; });
    this.by = new Map(EL.map(e => [e, this.slots.filter(q => q.e === e).sort((a, b) => a.s - b.s)])); this.live = new Set();
    // アーチ：下から順にのびる
    this.arches = spots; const K = 26, per = spots.length;
    this.K = K; this.vine = inst(P(G.cyl(.045, .05, 1, 7), ok(.60, .11, 110), {}), stage.clay, per * K, w, true);
    const lg = []; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; lg.push(P(G.sph(.11, 5, 4), i % 2 ? ok(.70, .16, 138) : ok(.62, .15, 145), { s: [.55, .22, 1], at: [Math.cos(a) * .08, (i % 3 - 1) * .05, Math.sin(a) * .08], rot: [.5 * Math.sin(a * 2), -a + Math.PI / 2, .3], r: .75 })); }
    this.leaf = inst(merge(lg), mat, per * K, w, true); this.bloom = inst(merge([petals(6, .085, new THREE.Color(1, 1, 1), 0, .35), P(G.sph(.05, 6, 4), new THREE.Color(1.1, .95, .5), { at: [0, .025, 0], e: .3 })]), mat, per * K, w, false);
    this.arches.forEach((a, ai) => { a.it = []; const cs = Math.cos(a.yaw), sn = Math.sin(a.yaw); for (let i = 0; i < K; i++) { const pt = u => { const t = Math.PI * u, c = Math.cos(t), s = Math.sin(t), lx = 1.08 * Math.sign(c) * Math.abs(c) ** .72; return [lx, 2.95 * s ** .72]; }; const u0 = i / K, u1 = (i + 1) / K, p0 = pt(u0), p1 = pt(u1), mx = (p0[0] + p1[0]) / 2, my = (p0[1] + p1[1]) / 2, dx = p1[0] - p0[0], dy = p1[1] - p0[1]; const gl = ground(a.x + cs * mx, a.z - sn * mx), gy = lerp(gl - .03, a.y, ss(0, 1, my / 1.2)); a.it.push({ x: a.x + cs * mx, y: gy + my, z: a.z - sn * mx, ox: mx, len: Math.hypot(dx, dy) * 1.25, q: new THREE.Quaternion().setFromUnitVectors(UP, V.set(cs * dx, dy, -sn * dx).normalize()).clone(), or: 1 - Math.abs(2 * (i + .5) / K - 1), id: ai * K + i, r: R(), fd: (i % 2 ? 1 : -1) * .13 }); this.bloom.setColorAt(ai * K + i, PARTY[[0, 6, 2, 5, 4, 1][(i + ai) % 6]].clone().lerp(PARTY[7], .15)); } });
  }
  // 誰かが道 e を s0→s1 と歩いた：わきの花が育つ
  pass(e, s0, s1, on) {
    for (const q of this.by.get(e)) { if (q.s <= s0) continue; if (q.s > s1) break; q.n++; q.t = Math.min(1.25, .42 + q.n * .10); q.v += 1.6; this.live.add(q); }
    for (const a of this.arches) if (a.e === e && a.s > s0 && a.s <= s1) { const was = a.p; a.p = Math.min(1, a.p + 1 / 11); on?.(a, was < 1 && a.p >= 1); }
  }
  update(dt, t) {
    if (this.live.size) { const touched = new Set(); for (const q of this.live) { q.v += (q.t - q.g) * 90 * dt; q.v *= Math.exp(-9 * dt); q.g += q.v * dt; if (Math.abs(q.v) < .004 && Math.abs(q.t - q.g) < .003) { q.g = q.t; this.live.delete(q); } const s = Math.max(0, q.g) * q.sz * 1.7; put(this.fm[q.k], q.i, q.x, q.y, q.z, Q.setFromAxisAngle(UP, q.rot), s); touched.add(q.k); } touched.forEach(k => { this.fm[k].instanceMatrix.needsUpdate = true; }); }
    let ch = false; this.arches.forEach(a => { if (Math.abs(a.p - a.pv) < 1e-4 && a.done) return; a.pv = Math.abs(a.p - a.pv) < .002 ? a.p : damp(a.pv, a.p, 2.2, dt); a.done = a.pv === a.p; ch = true; for (const i of a.it) { const g = clamp((a.pv * 1.18 - i.or) * 7), b = clamp((a.pv * 1.18 - i.or - .10) * 6), pop = x => x <= 0 ? 0 : x * (1 + .5 * Math.sin(Math.PI * x)); put(this.vine, i.id, i.x, i.y, i.z, i.q, Math.min(1, g * 1.6), g > 0 ? i.len : 0, Math.min(1, g * 1.6)); put(this.leaf, i.id, i.x, i.y, i.z, Q2.copy(i.q).multiply(Q.setFromAxisAngle(UP, i.r * 6)), pop(g) * (1.05 + i.r * .3)); Q.setFromEuler(EU.set(i.fd > 0 ? Math.PI / 2 : -Math.PI / 2, a.yaw, 0, 'YXZ')); put(this.bloom, i.id, i.x + Math.sin(a.yaw) * i.fd, i.y, i.z + Math.cos(a.yaw) * i.fd, Q, pop(b) * (.95 + i.r * .45) * (i.id % 3 === 2 ? .7 : 1.1)); } });
    if (ch) for (const m of [this.vine, this.leaf, this.bloom]) m.instanceMatrix.needsUpdate = true;
  }
  get grown() { return this.slots.filter(q => q.n > 0).length; }
}
export class Confetti { // 落ちた紙はその場所の地面の高さに積もって残る
  constructor(stage, n = 1500) {
    this.n = n; this.i = 0; this.m = inst(P(new THREE.PlaneGeometry(.13, .09, 2, 1), new THREE.Color(1, 1, 1), { r: .55, e: .12, l: .5 }), uber({ side: THREE.DoubleSide }), n, stage.world); this.m.receiveShadow = true; this.p = Array.from({ length: n }, (_, i) => { this.m.setColorAt(i, PARTY[i % 8]); return { on: 0 }; }); this.fall = new Set(); this.R = rng(99); this.settled = 0; this.dirty = false;
  }
  drop(x, y, z, vx, vy, vz) {
    const R = this.R; if (this.fall.size > 420) return; const p = this.p[this.i], id = this.i; this.i = (this.i + 1) % this.n; if (p.on === 2) this.settled--; Object.assign(p, { on: 1, id, x, y, z, vx, vy, vz, a: R() * TAU, b: R() * TAU, wa: (R() - .5) * 9, wb: 3 + R() * 7, s: .8 + R() * .5, ly: null, t: 0 }); this.fall.add(p);
  }
  burst(x, y, z, n, v = 3.2) { const R = this.R; for (let i = 0; i < n; i++) { const a = R() * TAU, u = .35 + R() * .65; this.drop(x, y, z, Math.cos(a) * v * u * .62, v * (1 + R() * .9), Math.sin(a) * v * u * .62); } }
  rain(n) { const R = this.R; for (let i = 0; i < n; i++) { const e = EL[Math.floor(R() * EL.length)]; e.at(R() * e.len, (R() - .5) * 2.6, o); this.drop(o.x, o.y + 6 + R() * 2, o.z, 0, -.5, 0); } }
  update(dt) {
    if (!this.fall.size && !this.dirty) return; this.dirty = false;
    for (const p of this.fall) {
      p.t += dt; p.vy -= 7 * dt; const k = Math.exp(-dt * (p.vy < 0 ? 5 : 1.6)); p.vy *= k; p.vx *= Math.exp(-dt * 1.4); p.vz *= Math.exp(-dt * 1.4); p.x += (p.vx + Math.sin(p.b) * .5) * dt; p.z += (p.vz + Math.cos(p.a) * .4) * dt; p.y += p.vy * dt; p.a += p.wa * dt; p.b += p.wb * dt;
      if (p.vy < 0 && (p.ly === null || p.t > p.nt)) { const g = top(p.x, p.z); p.ly = g.y < 0 || Math.hypot(p.x, p.z) > 13.2 ? -.01 : g.y; p.pa = g.path; p.nt = p.t + .3; }
      if (p.ly !== null && p.y <= p.ly + .02) {
        const g = top(p.x, p.z), sea = g.y < .03 || Math.hypot(p.x, p.z) > 13.2; this.fall.delete(p); p.on = 2; this.settled++;
        if (sea) put(this.m, p.id, 0, 0, 0, Q.identity(), 0); // 海に落ちた紙はとける
        else { const e = .12, nx = g.path ? 0 : ground(p.x - e, p.z) - ground(p.x + e, p.z), nz = g.path ? 0 : ground(p.x, p.z - e) - ground(p.x, p.z + e); Q.setFromUnitVectors(UP, V.set(nx, 2 * e, nz).normalize()); Q2.setFromEuler(EU.set(-Math.PI / 2, 0, p.a)); p.y = g.y + .012 + (p.id % 7) * .0016; put(this.m, p.id, p.x, p.y, p.z, Q.multiply(Q2), p.s); }
      } else { Q.setFromEuler(EU.set(p.b, p.a, p.b * .4)); put(this.m, p.id, p.x, p.y, p.z, Q, p.s); }
    }
    this.m.instanceMatrix.needsUpdate = true; this.m.instanceColor.needsUpdate = false;
  }
}
class Pool { constructor(g, mat, n, par) { this.m = inst(g, mat, n, par); for (let i = 0; i < n; i++) this.m.setColorAt(i, PARTY[i % 7]); this.p = Array.from({ length: n }, () => ({ t: 9, l: 1 })); this.i = 0; this.any = true; }
  add(q) { const i = this.i; this.i = (i + 1) % this.p.length; Object.assign(this.p[i], { t: 0, l: 1, vx: 0, vy: 0, vz: 0, g: 0, s: 1, ph: Math.random() * 6 }, q); if (q.c) { this.m.setColorAt(i, q.c); this.m.instanceColor.needsUpdate = true; } this.any = true; }
  update(dt, fn) { this.m.visible = this.any; if (!this.any) return; this.any = false; this.p.forEach((p, i) => { if (p.t > p.l) { if (!p.z0) { p.z0 = 1; put(this.m, i, 0, 0, 0, Q.identity(), 0); this.any = true; } return; } p.z0 = 0; this.any = true; p.t += dt; p.vy -= p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; fn(p, i, clamp(p.t / p.l), this.m); }); this.m.instanceMatrix.needsUpdate = true; } }
export class Sparks {
  constructor(stage) {
    this.stage = stage; const n1 = merge([P(G.sph(.1, 12, 8), new THREE.Color(1, 1, 1), { s: [1.2, .85, .7], rot: [0, 0, .35], e: -.35 }), P(G.cyl(.02, .02, .36, 6), new THREE.Color(1, 1, 1), { at: [.1, .19, 0], e: -.35 }), P(G.box(.16, .06, .04, .02), new THREE.Color(1, 1, 1), { at: [.165, .34, 0], rot: [0, 0, -.5], e: -.35 })]);
    this.notes = new Pool(n1, uber(), 60, stage.world); this.dots = new Pool(P(G.ext(star(4, .12, .04), .03, .01), new THREE.Color(1, 1, 1), { e: -.9 }), uber(), 150, stage.world); this.puffs = new Pool(P(G.sph(.2, 10, 8), C.white, { r: 1, l: .4 }), uber(), 60, stage.world); this.fire = new Pool(P(new THREE.IcosahedronGeometry(.17, 0), new THREE.Color(1, 1, 1), { e: -1.4, r: 1 }), uber(), 720, stage.scene); this.balls = new Pool(merge([P(G.sph(.28, 18, 14), new THREE.Color(1, 1, 1), { s: [1, 1.18, 1], r: .25, l: .3, e: .25 }), P(G.cone(.05, .07, 8), new THREE.Color(1, 1, 1), { at: [0, -.35, 0] }), P(G.cyl(.006, .006, .6, 4), C.white, { at: [0, -.66, 0] })]), uber(), 14, stage.world); this.flash = 0; this.fc = new THREE.Color(); this.quat = new THREE.Quaternion();
  }
  note(x, y, z, c) { this.notes.add({ x, y, z, vx: (Math.random() - .5) * .35, vy: .85, vz: (Math.random() - .5) * .35, l: 1.9, s: 1.15, c }); }
  twinkle(x, y, z, n, v = 1.6, c) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, b = Math.random() * 1.2 - .1; this.dots.add({ x, y, z, vx: Math.cos(a) * Math.cos(b) * v, vy: Math.sin(b) * v + .8, vz: Math.sin(a) * Math.cos(b) * v, g: 2.2, l: .7 + Math.random() * .6, s: .8 + Math.random() * .8, c: c || PARTY[Math.floor(Math.random() * 7)] }); } }
  puff(x, y, z, n, v = .9) { for (let i = 0; i < n; i++) { const a = Math.random() * TAU; this.puffs.add({ x, y, z, vx: Math.cos(a) * v, vy: .4 + Math.random() * .5, vz: Math.sin(a) * v, l: .8, s: .6 + Math.random() * .6 }); } }
  balloon(x, y, z, c) { this.balls.add({ x, y, z, vy: .75, l: 16, s: 1, c }); }
  firework(cam, x, y) { const d = cam.userData.D + 24; V.set(x, y, .5).unproject(cam).sub(cam.position).normalize(); const f = d / Math.max(.2, V.dot(cam.getWorldDirection(new THREE.Vector3()))); const cx = cam.position.x + V.x * f, cy = cam.position.y + V.y * f, cz = cam.position.z + V.z * f, c = PARTY[Math.floor(Math.random() * 7)], c2 = PARTY[Math.floor(Math.random() * 8)], n = 110, v = 5 + Math.random() * 2.5, k = Math.random(); for (let i = 0; i < n; i++) { const u = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - u * u), a = i * 2.39996, w = k < .3 ? (i % 2 ? .55 : 1) : 1; this.fire.add({ x: cx, y: cy, z: cz, vx: Math.cos(a) * r * v * w, vy: u * v * w, vz: Math.sin(a) * r * v * w, g: .9, l: 1.7 + Math.random() * .7, s: 1.15, c: i % 2 ? c : c2, dr: 1 }); } this.flash = 1; this.fc.copy(c); }
  update(dt, t) {
    const q = this.quat.copy(this.stage.world.quaternion).invert().multiply(this.stage.cam.quaternion);
    this.notes.update(dt, (p, i, k, m) => put(m, i, p.x + Math.sin(t * 3 + p.ph) * .12, p.y, p.z, Q.copy(q).multiply(Q2.setFromAxisAngle(V.set(0, 0, 1), Math.sin(t * 4 + p.ph) * .25)), p.s * ss(0, .15, k) * (1 - ss(.7, 1, k))));
    this.dots.update(dt, (p, i, k, m) => put(m, i, p.x, p.y, p.z, Q.copy(q).multiply(Q2.setFromAxisAngle(V.set(0, 0, 1), p.t * 4)), p.s * (1 - k) * (.7 + .3 * Math.sin(p.t * 22))));
    this.puffs.update(dt, (p, i, k, m) => { p.vx *= Math.exp(-dt * 3); p.vz *= Math.exp(-dt * 3); put(m, i, p.x, p.y, p.z, Q.identity(), p.s * Math.sin(Math.PI * Math.min(1, k * .9 + .1))); });
    this.fire.update(dt, (p, i, k, m) => { const e = Math.exp(-dt * 1.5); p.vx *= e; p.vy *= e; p.vz *= e; put(m, i, p.x, p.y, p.z, Q.identity(), p.s * (1 - k * k) * (k > .6 ? .6 + .4 * Math.sin(p.t * 40 + p.ph) : 1)); });
    this.balls.update(dt, (p, i, k, m) => put(m, i, p.x + Math.sin(t * .9 + p.ph) * .35, p.y, p.z + Math.cos(t * .7 + p.ph) * .3, Q.setFromEuler(EU.set(Math.sin(t + p.ph) * .12, 0, Math.cos(t * 1.2 + p.ph) * .12)), p.s * ss(0, .04, k) * (1 - ss(.92, 1, k))));
    this.flash = Math.max(0, this.flash - dt * 2.2); U.uFlash.value.copy(this.fc).multiplyScalar(this.flash * this.flash * .16);
  }
}
export class Life { // 放っておいても動くもの：船・くじら・雲・ほたる・ちょう・接地の影
  constructor(stage) {
    this.stage = stage; const w = stage.world, mk = (g, par = w) => { const m = new THREE.Mesh(Array.isArray(g) ? merge(g) : g, stage.clay); m.castShadow = true; m.receiveShadow = true; par.add(m); return m; };
    const sail = new THREE.Shape(); sail.moveTo(0, 0); sail.quadraticCurveTo(.5, .25, .02, 1); sail.closePath(); const sail2 = new THREE.Shape(); sail2.moveTo(0, 0); sail2.quadraticCurveTo(-.32, .2, -.02, .8); sail2.closePath();
    this.boat = mk([P(G.sph(.42, 20, 12), (x, y) => y > -.06 ? C.cream : C.red, { s: [.5, .42, 1.1], at: [0, .06, 0], r: .5 }), P(G.box(.36, .04, .8, .02), C.woodL, { at: [0, .13, 0] }), P(G.cyl(.02, .02, 1.05, 8), C.woodD, { at: [0, .62, 0] }), P(G.ext(sail, .02, .006), C.white, { at: [0, .24, .03], rot: [0, -Math.PI / 2, 0], s: .8 }), P(G.ext(sail2, .02, .006), C.pink, { at: [0, .24, -.02], rot: [0, -Math.PI / 2, 0], s: .8 }), P(G.cone(.06, .14, 4), C.yellow, { at: [0, 1.14, .05], rot: [Math.PI / 2, 0, 0] })]);
    const bl = ok(.62, .11, 245); this.whale = mk([sculpt([{ p: [0, 0, 0], r: [.34, .28, .5], c: bl }, { a: [0, .02, -.4], b: [0, .26, -.78], r: .15, r2: .05, c: bl, k: .1 }, { p: [.16, .30, -.84], r: [.17, .035, .09], rz: .3, c: bl, k: .04 }, { p: [-.16, .30, -.84], r: [.17, .035, .09], rz: -.3, c: bl, k: .04 }, { p: [.34, -.08, .08], r: [.16, .035, .1], rz: -.4, c: bl, k: .05 }, { p: [-.34, -.08, .08], r: [.16, .035, .1], rz: .4, c: bl, k: .05 }], { cell: .045, rough: .3, paint: [{ p: [0, -.24, .12], r: [.32, .2, .48], c: C.white }] }), [1, -1].map(s => P(G.sph(.036, 10, 8), C.dark, { r: .1, at: [s * .27, .05, .30] })), [1, -1].map(s => P(G.sph(.05, 10, 8), C.pink, { s: [.4, .7, 1], at: [s * .285, -.03, .22] }))]);
    this.wh = { a: 1, t: 0, next: 6 };
    const cl = [0, 1, 2].map(k => sculpt([[-.9, 0, .5], [-.3, .28, .68], [.42, .18, .6], [1, -.02, .42], [.05, -.12, .6], [-1.35, -.08, .3]].map(([x, y, r], i) => ({ p: [x * (1 + k * .15), y * (1 + ((i + k) % 3) * .3), (i % 2 - .5) * .3], r, c: C.white, k: .25 })), { cell: .14, rough: 1 }));
    cl.forEach(g => { const a = g.attributes.aFx; for (let i = 0; i < a.count; i++) a.setY(i, 0); }); this.clouds = [[-17, 4, -18, 2.2, 0], [15, 6, -22, 2.6, 1], [2, 1.5, -25, 2.2, 2], [-13, -7, 10, 1.9, 1], [12, -8, 9, 2.1, 0], [0, -9, 12, 1.8, 2], [22, -3, -10, 2, 2]].map(([x, y, z, s, k]) => { const m = new THREE.Mesh(cl[k], stage.clay); m.position.set(x, y, z); m.scale.setScalar(s); stage.scene.add(m); m.userData = { x, y, z, s }; return m; });
    this.fly = inst(P(G.sph(.055, 8, 6), ok(.93, .16, 105), { e: 2 }), stage.clay, 46, w); const R = rng(61); this.fp = Array.from({ length: 46 }, () => { const a = R() * TAU, r = 2.5 + R() * 9; return [Math.cos(a) * r, 0, Math.sin(a) * r, R() * 9]; }).map(p => (p[1] = Math.max(ground(p[0], p[2]), 0) + .8 + R() * 1.2, p));
    // ちょうちょ：左右の羽
    const wing = P(G.sph(.12, 10, 6), new THREE.Color(1, 1, 1), { s: [1, .08, .8], at: [.1, 0, 0], r: .6, e: .3 }); this.bf = inst(wing, uber({ side: THREE.DoubleSide }), 20, w); for (let i = 0; i < 20; i++) this.bf.setColorAt(i, PARTY[[6, 2, 4, 5, 1][(i >> 1) % 5]]);
    const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d'), g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.5, 'rgba(255,255,255,.6)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64);
    this.sh = inst(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: ok(.28, .07, 290), alphaMap: new THREE.CanvasTexture(cv), transparent: true, opacity: .42, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), 20, w); this.sh.renderOrder = 5;
  }
  shadow(i, x, y, z, slope, yaw, s) { Q.setFromEuler(EU.set(-Math.atan(slope), yaw, 0, 'YXZ')); put(this.sh, i, x, y + .02, z, Q, s, 1, s * 1.15); this.sh.instanceMatrix.needsUpdate = true; }
  update(dt, t, sparks, snd) {
    const a = t * .045, r = 12.55; this.boat.position.set(Math.cos(a) * r, .05 + Math.sin(t * 1.3) * .04, Math.sin(a) * r); this.boat.rotation.set(Math.sin(t * 1.1) * .06, -a, Math.sin(t * .9) * .09);
    const W = this.wh; W.t += dt; if (W.t > W.next) { W.t = 0; W.next = 11 + Math.random() * 9; let q = a + 2 + Math.random() * 2.5; W.a = q; W.sp = false; } const k = W.t / 4.2; if (k < 1) { const q = W.a + k * .42, y = Math.sin(Math.PI * k); this.whale.visible = true; this.whale.position.set(Math.cos(q) * 12.55, -.62 + y * .95, Math.sin(q) * 12.55); this.whale.rotation.set(-(Math.cos(Math.PI * k)) * .55, -q, 0, 'YXZ'); if (k > .42 && !W.sp) { W.sp = true; for (let i = 0; i < 9; i++) sparks.puffs.add({ x: this.whale.position.x, y: .6, z: this.whale.position.z, vx: (Math.random() - .5) * 1.1, vy: 2.2 + Math.random(), vz: (Math.random() - .5) * 1.1, g: 5, l: .9, s: .35 }); } } else this.whale.visible = false;
    for (const c of this.clouds) { const u = c.userData; let x = u.x + t * .16; x = ((x + 34) % 68 + 68) % 68 - 34; c.position.x = x; c.position.y = u.y + Math.sin(t * .25 + u.x) * .4; c.scale.setScalar(u.s * ss(34, 28, Math.abs(x))); }
    const n = U.uNight.value; this.fly.visible = n > .05; if (this.fly.visible) { this.fp.forEach((p, i) => put(this.fly, i, p[0] + Math.sin(t * .5 + p[3]) * .8, p[1] + Math.sin(t * .8 + p[3] * 2) * .4, p[2] + Math.cos(t * .4 + p[3]) * .8, Q.identity(), n * (.5 + .5 * Math.sin(t * 2.2 + p[3] * 5)))); this.fly.instanceMatrix.needsUpdate = true; }
    this.bf.visible = n < .9; if (this.bf.visible) { for (let i = 0; i < 10; i++) { const b = i * 2.4 + t * (.10 + i * .008), R = 5 + (i % 4) * 1.9 + Math.sin(t * .6 + i) * .9, x = Math.cos(b) * R, z = Math.sin(b) * R, y = Math.max(ground(x, z), .2) + 1.5 + Math.sin(t * 1.7 + i * 2) * .35 + (i % 3) * .4, fl = Math.sin(t * 13 + i) * .95; for (let s = 0; s < 2; s++) { Q.setFromEuler(EU.set(0, -b + (s ? Math.PI : 0), fl * 1, 'YXZ')); put(this.bf, i * 2 + s, x, y, z, Q, (1 - n) * 1.1); } } this.bf.instanceMatrix.needsUpdate = true; }
  }
}
export class Bird { // 案内役の小鳥。つぎに触ると楽しいところへ飛んでいく
  constructor(stage) {
    const f = ok(.78, .12, 225), y = C.yellow, clay = stage.clay, mk = (g, p) => { const m = new THREE.Mesh(g, clay); m.castShadow = true; p.add(m); return m; }; this.g = new THREE.Group(); stage.world.add(this.g);
    this.b = mk(merge([sculpt([{ p: [0, .22, 0], r: [.2, .19, .22], c: f }, { p: [0, .42, .08], r: .165, c: f, k: .08 }, { a: [0, .22, -.18], b: [0, .30, -.40], r: .06, r2: .045, c: ok(.60, .14, 250), k: .05 }, { a: [0, .40, .2], b: [0, .385, .33], r: .05, r2: .012, c: C.orange, k: .015 }], { cell: .03, paint: [{ p: [0, .16, .12], r: [.16, .14, .16], c: C.white }] }), [1, -1].map(s => P(G.sph(.032, 10, 8), INK, { r: .1, at: [s * .085, .455, .205] })), [1, -1].map(s => P(G.sph(.03, 8, 6), C.pink, { s: [1, .7, .4], at: [s * .125, .39, .19] }))]), this.g);
    this.w = [1, -1].map(s => { const m = mk(P(G.sph(.17, 12, 8), ok(.62, .14, 248), { s: [1, .16, .62], at: [s * .15, 0, -.02] }), this.g); m.position.set(s * .15, .28, 0); return m; });
    this.p = new THREE.Vector3(0, 7.2, 0); this.to = new THREE.Vector3(0, 7.2, 0); this.fly = 0; this.t = 0; this.g.scale.setScalar(1.35); this.peck = 0;
  }
  update(dt, t, beat) {
    const d = V.copy(this.to).sub(this.p), L = d.length(); const v = Math.min(5.5, L * 2.2); if (L > .02) this.p.addScaledVector(d, Math.min(1, v * dt / L)); this.fly = damp(this.fly, L > .25 ? 1 : 0, 8, dt); if (L > .3) this.yaw = Math.atan2(d.x, d.z); else this.yaw = damp(this.yaw || 0, Math.atan2(this.p.x, this.p.z), 3, dt);
    this.peck = Math.max(0, this.peck - dt * 3.2); this.g.position.copy(this.p); this.g.position.y += this.fly * (Math.sin(t * 7) * .08 + Math.min(1.3, L * .25)) + (1 - this.fly) * Math.abs(Math.sin(Math.PI * beat)) * .07; let q = this.yaw - this.g.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); this.g.rotation.y += q * (1 - Math.exp(-dt * 8)); this.b.rotation.x = -this.fly * .1 + Math.sin(this.peck * Math.PI) * .9;
    const f = this.fly > .1 ? Math.sin(t * 24) * .9 * this.fly : -1.0; this.w.forEach((w, i) => { w.rotation.z = (i ? -1 : 1) * f; });
  }
  get arrived() { return this.p.distanceTo(this.to) < .3; }
}
const INK = ok(.25, .04, 310);
