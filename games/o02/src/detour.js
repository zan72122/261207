// 寄り道：割れないけれど、行き先（または運ぶもの）をまちがえた失敗。ひつじ／あつい石／池／めんどり／にせもの
import { InstancedMesh, Matrix4, Quaternion, Vector3, Euler, CylinderGeometry, SphereGeometry, CircleGeometry, BufferGeometry, BufferAttribute, DynamicDrawUsage, Color, DoubleSide } from 'three';
import { TAU, clamp, mix, damp, ss, hyp, rnd, pick, V3, Spring, ease, Builder, trs, shells, lin } from './util.js';
import { soft, fur } from './mats.js';
import { ground, pondE, POND, NEST, BED, SLAB } from './world.js';
import { TYPES } from './egg.js';
import { EYE, KIND } from './actors.js';
import { FAIL } from './fails.js';

const M = new Matrix4(), M2 = new Matrix4(), Q = new Quaternion(), Q2 = new Quaternion(), HP = new Vector3(), P = new Vector3(), S = new Vector3(), E = new Euler(), C = new Color();
export const KIN = { nest: 0, wool: 1, pants: 2, captain: 3 }; // ヒナの育ち
const BACK = [[0, 1.42, 0.02], [-0.4, 1.32, -0.5], [0.42, 1.31, -0.46]]; // ひつじの背中の3つの席。新しい子が、いつも手前の0番

// 毛糸玉のような毛のチョッキ（めえヒナ）
function woolGeo() {
  const p = [], c = [], f = [], ix = [], w = lin(0xfff6ea), lo = lin(0xd9b9bd); const ball = (x, y, z, rx, ry, rz, a, b, cut) => { const o = p.length / 3; for (let j = 0; j <= b; j++) for (let i = 0; i < a; i++) { const u = (i / a) * TAU, v = (j / b) * Math.PI, k = 1 + 0.06 * Math.sin(u * 5 + j) * Math.sin(v), Y = Math.cos(v); p.push(x + Math.sin(v) * Math.cos(u) * rx * k, y + Y * ry, z + Math.sin(v) * Math.sin(u) * rz * k); const t = ss(-1, 0.3, Y); for (let q = 0; q < 3; q++) c.push(mix(lo[q], w[q], t)); f.push(Y > cut ? 0.35 : 1); } for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) { const A = o + j * a + i, B = o + j * a + ((i + 1) % a); ix.push(A, B, A + a, B, B + a, A + a); } };
  ball(0, 0.335, -0.045, 0.335, 0.265, 0.36, 22, 14, 2); ball(0, 0.865, -0.02, 0.15, 0.105, 0.14, 12, 8, 2); ball(-0.13, 0.82, -0.05, 0.095, 0.075, 0.09, 10, 6, 2); ball(0.13, 0.82, -0.05, 0.095, 0.075, 0.09, 10, 6, 2);
  const g = new BufferGeometry(); g.setAttribute('position', new BufferAttribute(new Float32Array(p), 3)); g.setAttribute('color', new BufferAttribute(new Float32Array(c), 3)); g.setAttribute('aFur', new BufferAttribute(new Float32Array(f), 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
}

export function makeDetour(X) {
  const { G, scene, eggs, chicks, yolks, hen, sheep, snd, fx, flowers, flagS, E3, F, W, after, punch, react, arc, face, roomy, cheer, landYolk, piece, newEgg, toBed, bedSlot, gy, rip, save, cz, slow, CONF, FLW, EB, carr, refill, act, toScreen, ppu, CAP, slot } = X;
  const mk = (g, m, n, cast = true) => { const q = new InstancedMesh(g, m, n); q.frustumCulled = false; q.castShadow = cast; q.receiveShadow = true; q.instanceMatrix.setUsage(DynamicDrawUsage); q.count = 0; q.visible = false; q.cap = n; scene.add(q); return q; };
  const B0 = new Builder(); B0.add(new CylinderGeometry(0.036, 0.03, 0.34, 8), trs([0, -0.17, 0]), 0xf59a2b); for (let i = 0; i < 3; i++) B0.add(new SphereGeometry(1, 9, 6), trs([(i - 1) * 0.07, -0.345, 0.1 - Math.abs(i - 1) * 0.02], [0, (i - 1) * 0.5, 0], [0.036, 0.032, 0.115]), 0xffa62b);
  const legM = mk(B0.geo(), soft({ roughness: 0.45 }), 12);
  const wo = { len: 0.075, dens: 26, thick: 0.9 }, wg = woolGeo(), woolM = mk(wg, fur(wo), 14), woolS = mk(shells(wg, 6), fur({ ...wo, shell: true }), 14, false);
  const B1 = new Builder(); B1.add(new CylinderGeometry(0.022, 0.028, 1.34, 7), trs([0, 0.5, 0]), 0xb98457, { low: 0x8a5f3d }); { const g = new CircleGeometry(0.44, 26, 0.3, TAU - 0.6), q = g.attributes.position; for (let v = 0; v < q.count; v++) { const x = q.getX(v), y = q.getY(v); q.setZ(v, 0.2 * (1 - (x * x + y * y) / 0.19)); } g.computeVertexNormals(); B1.add(g, trs([0, 0.86, 0.02], [0, 0, Math.PI / 2]), 0x86d06c, { low: 0x58ab5c }); }
  const sailM = mk(B1.geo(), soft({ side: DoubleSide, roughness: 0.6 }), 4);
  const boats = [], look = { x: 0, y: 0, z: 0, st: 'x', t2: 9 };
  const see = (x, y, z) => { Object.assign(look, { x, y, z, st: 'home', t2: 0 }); G.look = look; return look; };
  // 拍。はじめては全部、2回目からは短い版
  const log = (k, n) => { G.flog.push([k, n, +G.rt.toFixed(3)]); if (G.flog.length > 60) G.flog.shift(); };
  const plan = (k, first) => { const b = FAIL[k].beat; return (n, f) => { const t = b[n][first ? 0 : 1]; if (t !== null) after(t, f); return t; }; };
  const begin = (k) => { const i = ['sheep', 'stone', 'pond', 'hen', 'joke'].indexOf(k), first = !flagS.got[i]; G.last = k; G.miss = (G.miss || 0) + 1; G.idle = -4; log(k, 'start'); act('to.' + k); snd.hush(FAIL[k].hush); return first; };
  const shot = (k, first, x, y, z, amt) => punch(x, y, z, FAIL[k].cam[first ? 0 : 1] - 0.75, amt), ochi = (k) => log(k, 'punch');
  const found = (k, wait = 0.7) => { const i = ['sheep', 'stone', 'pond', 'hen', 'joke'].indexOf(k); after(wait, () => { if (!flagS.open(i)) return; const p = flagS.world(i); snd.play('flag'); fx.burst('star', p.x, p.y - 0.3, p.z + 0.3, 12, 2.6, { s: 0.1, life: 1, g: 2, cols: CONF, delay: 0.35 }); act('grow.flag_small'); save(); if (flagS.got.every((v) => v)) after(1.5, () => { act('link.small_all'); snd.play('fan'); for (let q = 0; q < 5; q++) after(q * 0.15, () => { const w = flagS.world(q); flagS.m[q].spin = 0.0001; fx.burst('petal', w.x, w.y, w.z + 0.3, 10, 3.2, { s: 0.09, life: 2.4, g: 2.4, drag: 1.2, floor: 1, cols: CONF }); }); }); }); };
  const laughAll = (k, x, y, z) => { log(k, 'laugh'); react('laugh', see(x, y, z)); X.feather(); G.idle = 0; };
  // 次の一手への誘い：本物のたまごが光ってはね、巣の空きが脈うつ
  const guide = (k) => { if (G.phase !== 'play') return; log(k, 'guide'); if (carr.length || G.runner) return; const e = eggs.find((e) => (e.st === 'bed' || e.st === 'rest') && !e.joke); if (!e) { refill(); return; } for (let i = 0; i < 2; i++) after(i * 0.5, () => { if (e.st !== 'bed' && e.st !== 'rest') return; e.hv = 2.7; snd.play('peep'); fx.burst('star', e.x, e.y + 0.5, e.z, 6, 2.2, { s: 0.085, life: 0.7, g: 3, cols: [0xffe26a, 0xffffff] }); }); G.pulse = 1.6; G.idle = 5; };
  // たまごを弧で運ぶ
  const hopTo = (e, tx, ty, tz, H, T, done, o = {}) => { const a = { x: e.x, y: e.y, z: e.z, t: 0, q: e.q.clone() }; e.st = 'show'; e.piv = 0; e.t = 0; e.f = (e, d) => { a.t += d; const u = clamp(a.t / T), v = (q) => (typeof q === 'function' ? q() : q); e.x = mix(a.x, v(tx), u); e.z = mix(a.z, v(tz), u); e.y = mix(a.y, v(ty), u) + H * 4 * u * (1 - u); e.q.slerpQuaternions(a.q, Q.identity(), ease.io(u)); if (o.spin) e.q.multiply(Q2.setFromEuler(E.set(0, 0, o.spin * TAU * u))); if (u >= 1) { e.f = null; done(e); } }; };
  const stand = (e, fn) => { e.f = (e, d) => { const a = e.tx.step(d), b = e.tz.step(d); fn(e, d); e.q.setFromEuler(E.set(a, e.yaw || 0, b)); }; };
  const knockIn = (e, i) => { e.tx.kick(rnd(-5, 5)); e.tz.kick((i % 2 ? 1 : -1) * 6); e.ring = Math.min(1, e.ring + 0.3); e.glow = 0.3 + 0.2 * i; snd.play('knock', i * 3); snd.play('peep'); };
  const shell = (e, cup) => { const i = eggs.indexOf(e); if (i >= 0) eggs.splice(i, 1); if (e.type === 6) G.goldOut = 0; e.q.identity(); piece('cap', e, (cup || -1) * -rnd(2.2, 3), 6, -rnd(0.6, 1.2)); if (cup) piece('cup', e, cup * rnd(1.9, 2.6), 3, 0.9); fx.burst('petal', e.x, e.y + 0.3, e.z, 14, 5, { s: 0.09, life: 2.6, g: 2.8, drag: 1.1, lo: 0.6, floor: 1, cols: CONF }); fx.burst('star', e.x, e.y + 0.3, e.z, 9, 4.6, { s: 0.11, life: 0.8, g: 4, cols: [0xffe26a, 0xffffff, TYPES[e.type].chick] }); };

  // ── ひつじが おかあさん
  const riders = () => chicks.L.filter((c) => c.on === 'sheep');
  const backAt = (o, v) => { const b = BACK[o.seat ?? 0], q = (o.sb ||= [...b]), k = 1 - Math.exp(-7 * (G.dt || 0.016)); for (let i = 0; i < 3; i++) q[i] += (b[i] - q[i]) * k; sheep.body.updateWorldMatrix(true, false); return v.set(...q).applyMatrix4(sheep.body.matrixWorld); };
  const ride = (c, i, sb) => { c.on = 'sheep'; c.seat = i; c.sb = sb; c.st = 'ride'; c.pos = (c) => { backAt(c, P); c.x = P.x; c.y = P.y - 0.16; c.z = P.z; c.yt = sheep.yaw * 0.6 + (c.lookY || 0); }; };
  function toSheep(e) {
    const all = () => [...riders(), ...eggs.filter((q) => q.seat !== undefined)]; if (all().length > 2) { const o = riders()[0]; if (!o) return false; offSheep(o); } const front = all().find((q) => q.seat === 0); if (front) { front.seat = [1, 2].find((i) => !all().some((q) => q.seat === i)); if (front.sq && front.eye) { front.sq.kick(5); front.eye = EYE.happy; front.eT = 1; } }
    const first = begin('sheep'), T = plan('sheep', first), V = V3(); e.seat = 0; e.sb = null; sheep.calm = first ? 8.4 : 4.2; sheep.hp.t = 0; sheep.yt = 0.28; sheep.sp = 0.55; shot('sheep', first, sheep.x, 1.25, sheep.z, first ? 0.95 : 0.7); snd.play('swish', 0.7);
    const at = (dy) => () => { backAt(e, V); return V.y + dy; };
    hopTo(e, () => backAt(e, V).x, at(0.2), () => V.z, 0.9, T('land', () => {}), (e) => { snd.play('mofu'); sheep.sq.kick(-4.5); for (let k = 0; k < 9; k++) fx.add('puff', e.x + rnd(-0.4, 0.4), e.y - 0.15, e.z + rnd(-0.2, 0.4), { s: 0.06, grow: 0.13, vx: rnd(-1.3, 1.3), vy: rnd(0.6, 1.6), vz: rnd(0, 0.8), g: 1.5, drag: 2, life: 0.9 }); e.tz.kick(3); stand(e, (e) => { backAt(e, V); e.x = V.x; e.y = V.y + 0.2; e.z = V.z; }); see(e.x, e.y, e.z); sheep.setEye(EYE.open, 9, EYE.flat); });
    T('notice', () => { sheep.lookAt = e; snd.play('blink'); hen.setEye(EYE.shock, 1.2); hen.open.kick(9); });
    T('huh', () => { sheep.setEye(EYE.shock, 0.6, EYE.oh); snd.play('huh'); });
    T('sit', () => { sheep.sit = 1; sheep.setEye(EYE.happy, 3, EYE.smile); snd.play('warm'); for (let k = 0; k < 7; k++) after(k * 0.2, () => fx.add('heart', sheep.x + rnd(-0.7, 0.7), 1.5, sheep.z + 0.5, { s: 0.11, vy: 1.2, g: 0, life: 1.2, col: 0xff7d9d, spin: 2 })); });
    ['k1', 'k2', 'k3'].forEach((n, k) => T(n, () => { if (!eggs.includes(e)) return; knockIn(e, k); sheep.sq.kick(2.5); }));
    let c; T('out', () => { if (!eggs.includes(e)) return; slow([[0.05, 0.05], [0.3, 0.5]]); if (first) snd.hush(1.5); snd.play('crack', 0.6); snd.play('hatch', 2); shell(e, -1); const st = e.seat, sb = e.sb; e.seat = undefined; c = chicks.add(e.x, e.y, e.z, { type: e.type, kin: KIN.wool, st: 'ride', eye: EYE.tight, eT: 0.35, grow: 0.25, gold: e.type === 6 }); ride(c, st, sb); c.sq.kick(9); G.hatched++; act('grow.chick_wool'); after(0.36, () => { c.eye = EYE.star; c.eT = 1.2; }); sheep.setEye(EYE.open, 9, EYE.flat); });
    T('ma', () => { c.lookY = 0.7; sheep.lookAt = c; c.eye = EYE.open; c.eT = 0; c.bl = 0; snd.play('blink'); log('sheep', 'ma'); });
    T('punch', () => { ochi('sheep'); c.lookY = 0.4; chicks.jump(c, 4.4); c.eye = EYE.happy; c.eT = 2.4; snd.play('mee'); fx.burst('note', c.x, c.y + 0.9, c.z, 4, 2.4, { s: 0.15, life: 1.2, g: -0.3, drag: 1.2, cols: CONF, lo: 0.8 }); sheep.setEye(EYE.shock, 0.45, EYE.oh); hen.setEye(EYE.shock, 1.2); hen.open.x = 1; after(0.42, () => { sheep.setEye(EYE.happy, 2.6, EYE.laugh); sheep.jump(3); snd.play('baa', 0.95); if (first) { hen.jump(4.2); hen.flapT = 0.8; snd.play('shock'); } }); });
    T('laugh', () => { sheep.lookAt = null; laughAll('sheep', sheep.x, 1.6, sheep.z); fx.burst('heart', sheep.x, 1.9, sheep.z, 10, 3.2, { r: 0.4, s: 0.12, life: 1.5, g: -0.6, drag: 1.3, lo: 0.4, hi: 1.2, col: 0xff7d9d }); flowers.ring(sheep.x, sheep.z, pick(FLW), 7, 1.15, 1.7); found('sheep'); save(); });
    T('end', () => { sheep.sit = 0; sheep.calm = 0.8; sheep.yt = -0.9; sheep.setEye(EYE.open, 0); c.lookY = 0; guide('sheep'); });
    return true;
  }
  const offSheep = (c) => { c.on = null; c.pos = null; c.st = 'air'; c.vx = rnd(-1.4, 1.4); c.vz = 1.7; c.vy = 3.4; c.tx = c.x; c.tz = c.z + 1.4; c.eye = EYE.happy; c.eT = 1; snd.play('mee'); };

  // ── あしの はえた たまご
  function toStone(e) {
    const first = begin('stone'), T = plan('stone', first), n = eggs.filter((q) => q.st === 'show' && q.stone).length, sd = sheep.x > SLAB.x ? 1 : -1, tx = SLAB.x + clamp((e.x - SLAB.x) * -sd, 0.15, 0.8) * -sd + (n ? 0.5 : 0), tz = clamp(e.z, SLAB.z - 0.35, SLAB.z + 0.4); e.stone = 1; shot('stone', first, tx, 0.92, tz, 1.32); G.noChase = G.t + FAIL.stone.beat.run[first ? 0 : 1] + 0.2; if (!hen.busy && !hen.base && !hen.tw && hen.act !== 'lay' && G.phase === 'play') { hen.act = null; G.stay = G.noChase; hen.go(SLAB.x - 2.25, SLAB.z + 0.35, () => { hen.yt = 1.2; }, first ? 4.6 : 6.5); } sheep.tx = sd > 0 ? 2.0 : -2.7; sheep.tz = -0.15; sheep.wait = 0; sheep.sp = 1.7; sheep.calm = 0; after(2.5, () => (sheep.sp = 0.55));
    hopTo(e, tx, SLAB.y + EB * e.s, tz, 0.35, T('land', () => {}), (e) => { e.piv = 1; snd.play('pop', 0.8); snd.play('sizzle', first ? 1.5 : 0.5); fx.ring(tx, SLAB.y + 0.05, tz, 0.8, 0.35, 0xffe0b0); see(tx, 0.9, tz); stand(e, (e, d) => { e.y = SLAB.y + (EB + 0.33 * (e.lg || 0)) * e.s + (e.up || 0); if (!e.lg && e.t > 0.3) { e.tz.kick(rnd(-1, 1) * 28 * d); } if (rnd() < d * 9) fx.add('puff', tx + rnd(-0.4, 0.4), SLAB.y + 0.1, tz + rnd(0, 0.4), { s: 0.05, grow: 0.14, life: 1.1, g: -1, vy: 0.5, drag: 0.8 }); if (e.dance) { const u = G.t * 13; e.up = Math.abs(Math.sin(u)) * 0.2; e.yaw = 0.5 * Math.sin(u * 0.5); if (Math.floor(u / Math.PI) !== e.fs) { e.fs = Math.floor(u / Math.PI); snd.play('step', e.fs % 2); fx.add('puff', e.x + (e.fs % 2 ? 0.15 : -0.15), SLAB.y + 0.05, e.z + 0.1, { s: 0.05, grow: 0.12, life: 0.6, g: -0.8, vy: 0.4 }); } } }); });
    T('notice', () => { e.crack = 0.5; e.bl = 2; snd.play('tinycrack'); for (let k = 0; k < 6; k++) fx.add('water', e.x + rnd(-0.4, 0.4), e.y + 0.5, e.z + 0.3, { s: 0.055, vx: rnd(-1.5, 1.5), vy: 1.9, life: 0.7 }); });
    T('ma', () => { e.tx.v = e.tz.v = 0; e.bl = 0; snd.play('blink'); log('stone', 'ma'); });
    T('punch', () => { ochi('stone'); e.crack = 0.5; e.lgT = 1; e.legs = 1; e.up = 0; snd.play('pop', 1.5); snd.play('up', 0.25); slow([[0.12, 0.25]]); e.tz.kick(5); fx.burst('star', e.x, SLAB.y + 0.2, e.z, 9, 3.4, { s: 0.09, life: 0.6, g: 4, cols: [0xffffff, 0xffe26a] }); hen.setEye(EYE.shock, 1.4); hen.open.x = 1; hen.jump(4); hen.flapT = 0.7; snd.play('shock'); sheep.setEye(EYE.shock, 1.2, EYE.oh); for (const c of chicks.L) { c.eye = EYE.shock; c.eT = 1.2; chicks.jump(c, 3); } });
    T('dance', () => { e.dance = 1; snd.play('atchi'); });
    T('laugh', () => { cz.at = 0.8; laughAll('stone', e.x, e.y, e.z); found('stone', 1.2); });
    T('run', () => { e.dance = 0; e.stone = 0; e.up = 0; log('stone', 'guide'); startRun(e, 10); });
    return true;
  }
  function startRun(e, T) { e.st = 'run'; e.piv = 1; e.t = 0; e.f = null; e.T = T; e.lgT = 1; e.legs = 1; e.vy = 3.6; e.air = 0; e.hop = e.hop || 0; e.wx = e.wz = 0; e.rest = 0; e.gx = -1.7; e.gz = 1.0; snd.play('swish'); cz.hold = Math.min(cz.hold, 0.3); G.runner = e; }
  const nextWay = (e) => { for (let i = 0; i < 20; i++) { const o = { x: rnd(-3.4, 3.2), z: rnd(-1.6, 4.2) }; if (hyp(o.x - e.x, o.z - e.z) < 2 || hyp(o.x - e.x, o.z - e.z) > 5) continue; const a = o.x, b = o.z; G.avoid(o, 0.5); if (hyp(a - o.x, b - o.z) < 0.05) { e.gx = a; e.gz = b; return; } } e.gx = rnd(-2.5, 2.5); e.gz = 0.9; };
  function running(e, d) {
    e.t += d; const home = e.t > e.T, a = e.tx.step(d), b = e.tz.step(d); e.rs = (e.rs || 0) - d; if (home) { e.gx = BED.x + 1.9; e.gz = BED.z - 0.1; } if (!G.runner || G.runner.st !== 'run') G.runner = e;
    const dx = e.gx - e.x, dz = e.gz - e.z, q = hyp(dx, dz); let mv = 0;
    if (e.rs > 0) { e.yaw = damp(e.yaw || 0, 0, 9, d); } // ふりかえって足ぶみ：ここがつかまえどき
    else if (q > (home ? 0.4 : 0.25) && e.t < e.T + 7) { const sp = home ? 1.7 : 2.35; mv = 1; e.x += (dx / q) * sp * d; e.z += (dz / q) * sp * d; const t = Math.atan2(dx, dz); let w = t - (e.yaw || 0); while (w > Math.PI) w -= TAU; while (w < -Math.PI) w += TAU; e.yaw = (e.yaw || 0) + w * (1 - Math.exp(-9 * d)); }
    else if (home) { e.legs = 1; e.lgT = 0; e.st = 'rest'; e.fq = e.q.clone(); e.t = 0; e.yaw = 0; e.piv = 0; if (G.runner === e) G.runner = null; toBed(e); snd.play('ahh'); for (let i = 0; i < 6; i++) after(i * 0.12, () => fx.add('puff', e.x + rnd(-0.3, 0.3), e.y + 0.5, e.z, { s: 0.05, grow: 0.14, life: 1, g: -0.8, vy: 0.5 })); return; }
    else { nextWay(e); e.rs = rnd(0.75, 1.15); snd.play('peep'); }
    const o = { x: e.x, z: e.z }; if (!home) G.avoid(o, 0.45); e.x = damp(e.x, o.x, 20, d); e.z = damp(e.z, o.z, 20, d); e.hop += d * (mv ? 17 : 12); const f = Math.floor(e.hop / Math.PI); if (f !== e.fs) { e.fs = f; snd.play('step', f % 2); if (mv) fx.add('puff', e.x, gy(e.x, e.z) + 0.05, e.z, { s: 0.04, grow: 0.12, life: 0.5, g: -0.4, vy: 0.3 }); }
    e.vy -= 14 * d; e.up = Math.max(0, (e.up || 0) + e.vy * d); if (e.up <= 0) e.vy = 0; const g = gy(e.x, e.z); e.gyy = damp(e.gyy ?? g, g, 14, d); e.y = e.gyy + (EB + 0.33 * (e.lg || 0)) * e.s + Math.abs(Math.sin(e.hop)) * 0.09 + e.up; e.q.setFromEuler(E.set(mv * 0.2 + a, e.yaw || 0, 0.13 * Math.sin(e.hop) + b, 'YXZ')); E.order = 'XYZ';
    for (const q of eggs) if (q !== e && (q.st === 'run' || q.st === 'show' && q.stone)) { const ax = e.x - q.x, az = e.z - q.z, m = hyp(ax, az) || 0.01; if (m < 1.2) { e.x += (ax / m) * (1.2 - m) * Math.min(1, 6 * d); e.z += (az / m) * (1.2 - m) * Math.min(1, 6 * d); } }
    see(e.x, e.y, e.z); if (G.phase === 'play' && !(G.noChase > G.t) && !hen.busy && !hen.act && (e.hc = (e.hc || 0) - d) < 0) { e.hc = 0.45; hen.go(clamp(e.x - Math.sin(e.yaw) * 1.3, -5, 5), clamp(e.z - Math.cos(e.yaw) * 1.3, -2.4, 1.7), null, 3.1); }
    let i = 0; for (const c of chicks.L) if (c.st === 'walk' && i < 9) { const k = 1.0 + i * 0.42; c.run = 1; c.fol = 0; c.wait = 0; c.tx = e.x - Math.sin(e.yaw) * k + Math.sin(i * 2.4) * 0.3; c.tz = e.z - Math.cos(e.yaw) * k + Math.cos(i * 2.4) * 0.3; i++; }
    if (hyp(e.x - sheep.x, e.z - sheep.z) < 1.7 && sheep.y <= 0 && rnd() < d * 3) { sheep.jump(2.6); sheep.setEye(EYE.shock, 0.6, EYE.oh); }
  }
  // めんどりが歩く時は、ひつじがよける。ひつじが背中で温めている時は、めんどりがよける
  const apart = (d) => { const dx = hen.x - sheep.x, dz = hen.z - sheep.z, q = hyp(dx, dz) || 0.01, R = 1.95; if (q >= R || hen.base || hen.tw) return; const v = (R - q) * Math.min(1, 10 * d), ux = dx / q, uz = dz / q; if (sheep.sit || sheep.calm > 1 || eggs.some((e) => e.seat !== undefined)) { hen.x += ux * v; hen.z += uz * v; } else { sheep.x = clamp(sheep.x - ux * v, -3, 2.6); sheep.z = clamp(sheep.z - uz * v - v * 0.3, -1.3, 0.5); sheep.tx = sheep.x; sheep.tz = sheep.z; } };
  const stopRun = (e) => { if (G.runner === e) G.runner = null; for (const c of chicks.L) c.run = 0; if (!hen.busy && G.phase === 'play') hen.go(...hen.home, () => { hen.yt = 0.6; refill(); }, 4.6); };
  function caught(e) { stopRun(e); e.piv = 0; e.up = 0; G.caught++; G.miss = 0; snd.play('catch'); snd.play('giggle', 1.35); fx.burst('star', e.x, e.y, e.z, 12, 3.8, { s: 0.12, life: 0.8, g: 4, cols: [0xffe26a, 0xffffff, 0xffa8c4] }); hen.jump(3.6); hen.flapT = 0.6; hen.setEye(EYE.happy, 1); for (const c of chicks.L) { chicks.jump(c, 2.8); c.eye = EYE.happy; c.eT = 1; } }
  // 足のあるたまごは割れない。落ちても足で着地して、また走る
  function onFeet(e, where) { if (!e.legs) return false; if (where === 'pond') return toPond(e); e.y = Math.max(e.y, gy(e.x, e.z) + EB); snd.play('boing', 1.4); snd.play('giggle', 1.4); startRun(e, 5.5); e.lg = Math.max(e.lg || 0, 0.6); const o = { x: e.x, z: e.z }; G.avoid(o, 0.5); e.x = o.x; e.z = o.z; act('to.feet'); return true; }

  // ── たまごの おふね
  const boatAt = (b) => { const a = b.a; return [POND.x + Math.cos(a) * 1.08, POND.z + Math.sin(a) * 0.52]; };
  function launch(c, type, sd, a) { const b = { c, type, sd, a: a ?? rnd(TAU), v: 0, vt: 0.34, t: 0, sail: 0, x: c.x, z: c.z, roll: 0, k: 0 }; boats.push(b); c.on = 'boat'; c.st = 'ride'; c.pos = (c) => { c.x = b.x; c.z = b.z; c.y = -0.13 + 0.1 + b.bob; c.yt = b.yaw + (c.lookY || 0); c.tilt = b.roll; }; return b; }
  function ashore(b) { boats.splice(boats.indexOf(b), 1); const c = b.c; c.on = null; c.pos = null; c.tilt = 0; if (!chicks.L.includes(c)) return; const x = POND.x - 1.0, z = POND.z - 1.95; c.st = 'air'; c.vy = 5; const T = 0.95; c.vx = (x - c.x) / T; c.vz = (z - c.z) / T; c.tx = x; c.tz = z - 0.5; piece('cup', { type: b.type, sd: b.sd, x: b.x, y: 0.1, z: b.z, q: new Quaternion(), s: 1.1 }, 0, 2, 0); snd.play('splash', 0.4); snd.play('toot', 0.6); }
  function toPond(e) {
    if (boats.length >= 2) ashore(boats[0]); const first = begin('pond'), T = plan('pond', first), o = boats[0], tx = o ? POND.x + (o.x > POND.x ? -0.95 : 0.95) : clamp(e.x, POND.x - 1.0, POND.x + 1.0), tz = clamp(e.z, POND.z - 0.45, POND.z + 0.45); shot('pond', first, tx, 0.75, tz - 0.1, first ? 1.2 : 0.8); e.lgT = 0; e.legs = 0; if (o) { o.vt = 0; o.wait = 1; o.c.eye = EYE.shock; o.c.eT = 1; }
    hopTo(e, tx, 0.05, tz, o ? 0.7 : 0.3, T('land', () => {}), (e) => { snd.play('splash', 0.35); snd.play('bubble'); rip(tx, tz, 1.3); fx.ring(tx, -0.08, tz, 1.1, 0.6, 0xe8ffff); fx.burst('water', tx, 0, tz, 10, 2.8, { s: 0.06, life: 0.8, g: 10, lo: 0.8, hi: 1.4 }); see(tx, 0.4, tz); e.tz.kick(3); let r = 0; stand(e, (e, d) => { r = damp(r, e.rock ? 1 : 0.3, 3, d); e.x = tx + 0.12 * r * Math.sin(G.t * 1.7); e.z = tz; e.y = 0.05 + 0.05 * Math.sin(G.t * 3.1); e.tz.t = 0.32 * r * Math.sin(G.t * 1.9); if (rnd() < d * 2.2) rip(e.x, e.z, 0.4); }); });
    T('notice', () => { hen.setEye(EYE.shock, 1.2); hen.open.x = 1; snd.play('cluck', 3); if (!hen.busy && G.phase === 'play') { hen.act = null; G.stay = G.t + FAIL.pond.beat.end[0]; hen.go(POND.x - 2.35, POND.z - 1.35, () => { hen.yt = 0.9; hen.flapT = 1.4; hen.jump(3); }, 5); } });
    T('rock', () => { e.rock = 1; snd.play('lull'); for (let k = 0; k < 5; k++) after(k * 0.28, () => fx.add('note', e.x + rnd(-0.4, 0.4), 0.9, e.z, { s: 0.12, vx: rnd(-0.4, 0.4), vy: 0.8, g: -0.1, drag: 0.6, life: 1.3, col: pick(CONF), spin: 2 })); });
    ['k1', 'k2'].forEach((n, k) => T(n, () => { if (!eggs.includes(e)) return; knockIn(e, k); rip(e.x, e.z, 0.9); }));
    let c, b; T('out', () => { if (!eggs.includes(e)) return; slow([[0.05, 0.05], [0.3, 0.5]]); if (first) snd.hush(1.4); snd.play('crack', 0.6); snd.play('hatch', 4); shell(e, 0); fx.burst('water', e.x, 0, e.z, 12, 3.6, { s: 0.06, life: 0.9, g: 10, lo: 0.8, hi: 1.4 }); rip(e.x, e.z, 1.4); c = chicks.add(e.x, 0.1, e.z, { type: e.type, kin: KIN.captain, st: 'ride', eye: EYE.tight, eT: 0.35, grow: 0.25, gold: e.type === 6 }); b = launch(c, e.type, e.sd, Math.atan2((e.z - POND.z) / 0.52, (e.x - POND.x) / 1.08)); b.fx = [e.x, e.z]; c.sq.kick(8); G.hatched++; act('grow.chick_boat'); after(0.36, () => { c.eye = EYE.star; c.eT = 1; }); after(first ? 0.55 : 0.2, () => { c.hat = 1; c.sq.kick(-4); snd.play('pop', 1.4); }); });
    T('ma', () => { c.eye = EYE.open; c.eT = 0; c.lookY = -0.9; snd.play('blink'); after(0.3, () => { c.lookY = 0.9; }); log('pond', 'ma'); });
    T('punch', () => { ochi('pond'); c.lookY = 0; c.eye = EYE.happy; c.eT = 2.6; chicks.jump(c, 3.4); snd.play('toot'); b.vt = 1.5; b.fx = null; b.st = 1; rip(b.x, b.z, 1.6); for (let k = 0; k < 6; k++) after(k * 0.07, () => fx.add('puff', b.x, 1.5, b.z, { s: 0.07, grow: 0.24, vx: rnd(-0.3, 0.3), vy: 1.3, g: -0.4, life: 1.2 })); hen.setEye(EYE.shock, 0.7); hen.jump(4.4); hen.flapT = 1; });
    T('laugh', () => { laughAll('pond', b.x, 0.8, b.z); flowers.ring(POND.x, POND.z, pick(FLW), 8, 2.3, 2.9); fx.burst('petal', b.x, 1.2, b.z, 16, 4, { s: 0.085, life: 2.4, g: 2.6, drag: 1.3, floor: 1, cols: CONF }); found('pond'); save(); });
    T('end', () => { b.vt = 0.34; if (o) o.wait = 0; G.stay = 0; guide('pond'); });
    return true;
  }

  // ── うんだ人に かえす：1こが 3こに
  const henFree = () => !hen.busy && !hen.walk && !hen.tw && !hen.base && hen.act !== 'faint' && hen.act !== 'lay' && hen.y < 0.05 && G.phase === 'play' && !yolks.L.some((y) => y.par === hen);
  const PATH = [[-2.35, 1.0], [-1.25, 0.95], [0.1, 0.9], [1.5, 0.75], [-2.7, 3.7]];
  function toHen(e) {
    if (!henFree()) return false; const first = begin('hen'), T = plan('hen', first), V = V3(), top = () => { hen.headTop(M); return V.setFromMatrixPosition(M); }; hen.busy = 1; hen.act = null; hen.do('sit'); hen.yt = 0.45; shot('hen', first, hen.x + 0.9, 1.2, hen.z + 0.5, first ? 0.9 : 0.65);
    hopTo(e, () => top().x, () => V.y + 0.42, () => V.z, 0.7, T('land', () => {}), (e) => { snd.play('pop', 0.7); hen.sq.kick(-4); hen.setEye(EYE.shock, 1); hen.open.x = 0.6; see(hen.x + 0.3, 3, hen.z + 0.6); stand(e, (e, d) => { top(); e.x = V.x; e.y = V.y + 0.42; e.z = V.z; e.tz.kick(rnd(-1, 1) * 22 * d); }); });
    T('ma', () => { hen.setEye(EYE.open, 1); snd.play('blink'); log('hen', 'ma'); });
    // 見物のヒナは、たまごが並ぶ道をあけて横から見る
    let ci = 0; for (const c of chicks.L) if (c.st === 'walk' && c.x < 0.9 && c.z < 2.2 && ci < 10) { c.fol = 0; c.run = 1; c.wait = 0; c.tx = -0.1 + (ci % 5) * 0.72; c.tz = -0.55 - Math.floor(ci / 5) * 0.7; ci++; after(1.5, () => { c.run = 0; c.wait = 4; c.face = Math.atan2(hen.x - c.x, hen.z + 0.8 - c.z); after(4, () => { c.face = undefined; }); }); }
    T('notice', () => { hen.setEye(EYE.happy, 1.4); snd.play('cluck', 2); hen.flapT = 0.5; hopTo(e, () => hen.x + 0.1, 0.42, () => hen.z + 0.05, 1.1, first ? 0.55 : 0.38, (e) => { e.s0 = e.s; e.hide = 1; e.f = () => {}; }, { spin: 1 }); after(first ? 0.2 : 0.05, () => hen.jump(5.6)); });
    T('sit', () => { hen.warmT = 1; hen.sq.kick(-5); snd.play('straw'); snd.play('strain', first ? 1.25 : 0.7); hen.setEye(EYE.tight, 9); hen.strain = 1; });
    T('stop', () => { hen.strain = 0; hen.setEye(EYE.open, 1); snd.play('blink'); });
    T('punch', () => {
      ochi('hen');       hen.strain = 0; hen.setEye(EYE.tight, 1.1); const out = eggs.filter((q) => q !== e && (q.st === 'rest' || q.st === 'bed')).length, n = out > 5 ? 1 : out > 4 ? 2 : 3; eggs.splice(eggs.indexOf(e), 1); if (e.type === 6) G.goldOut = 0; const L = [], used = new Set(eggs.filter((q) => q.st === 'bed' || q.st === 'lay').map((q) => q.slot)); hen.warmT = 0;
      const free = PATH.filter(([x, z]) => !eggs.some((q) => hyp(q.x - x, q.z - z) < 0.85) && !yolks.L.some((q) => !q.par && hyp(q.x - x, q.z - z) < 0.8)); for (let k = 0; k < n; k++) after(k * 0.24, () => {
        const q = newEgg({ type: k ? X.nextType() : e.type, st: 'bed', x: hen.x + 0.3, y: 0.7, z: hen.z + 0.4, big: k ? 0 : e.big, s: k ? 1 : e.s0 || 1 }); L.push(q); hen.jump(3.6 + k * 0.5); hen.flapT = 0.35; snd.play('pop', 1 + k * 0.25); snd.play('lay2', k); fx.burst('petal', q.x, 0.7, q.z, 9, 3.6, { s: 0.08, life: 1.4, g: 3, drag: 1, cols: CONF });
        const sp = k ? free.shift() : null, bs = sp ? -1 : [2, 1, 0].find((i) => !used.has(i)); if (bs !== undefined && bs >= 0) used.add(bs); const to = sp || (bs !== undefined ? bedSlot(bs) : free.shift() || X.clearSpot(-2.9 + rnd(0.4), 3.4)); q.hopping = 1;
        hopTo(q, to[0], gy(to[0], to[1]) + EB * q.s, to[1], 1.5, 0.62, (q) => { q.st = 'rest'; q.t = 0; q.fq = null; q.hopping = 0; q.tz.kick(5); snd.play('straw'); if (!sp) toBed(q); }, { spin: -1 }); }); hen.born = L; act('link.hen3');
    });
    T('count', () => { hen.setEye(EYE.shock, 0.8); hen.open.x = 1; hen.jump(4.6); hen.flapT = 0.8; snd.play('shock'); });
    T('laugh', () => { laughAll('hen', hen.x, 1.2, hen.z); found('hen'); save(); });
    T('end', () => { hen.busy = 0; if (hen.act === 'sit') hen.act = null; hen.setEye(EYE.open, 0); (hen.born || []).forEach((q, k) => after(k * 0.22, () => { if (q.st === 'rest' || q.st === 'bed') { q.hv = 2.8; snd.play('place', k); fx.burst('star', q.x, q.y + 0.4, q.z, 5, 2.2, { s: 0.08, life: 0.6, g: 3, cols: [0xffe26a, 0xffffff] }); } })); log('hen', 'guide'); G.pulse = 1.8; });
    return true;
  }

  // ── かくれんぼ きみまる：からをかぶって、寝床のたまごに混ざる
  const jokeEgg = () => eggs.find((e) => e.joke);
  function disguise(s) {
    if (G.phase !== 'play' || jokeEgg() || (G.sinceJoke = (G.sinceJoke ?? 2) + 1) < 6) return false; if (!eggs.some((e) => e.st === 'bed' && !e.joke)) return false; const L = yolks.L.filter((y) => y.st === 'home' && !y.par && !y.gold && (y.kind === KIND.grass || y.kind === KIND.wall) && y.r <= 1.2); if (!L.length || yolks.L.length < 2) return false;
    const y = pick(L), [x, z] = bedSlot(s), g = ground(x, z) + 0.14; G.sinceJoke = 0; W.flatten(y.x, y.z, 0.95 * y.r, 0); W.keep && W.keep(); const e = newEgg({ type: y.type, st: 'show', slot: s, gx: x, gz: z, x, y: g + EB, z, s: 1, joke: y, ring: 0.9, hide: 1, tell: 1.6 }); e.f = () => {}; face(y, EYE.happy, EYE.smile); snd.play('up', 0.3); y.sq.kick(8);
    const mx = mix(y.x, x, 0.55), mz = mix(y.z, z, 0.55) - 0.3; arc(y, mx, () => gy(mx, mz), mz, 0.8, 0.55, () => { snd.play('boing', 1.5); y.sq.kick(-8); arc(y, x, () => g + 0.05, z, 1.5, 0.75, () => { // ぱくっ、と からをかぶる
      y.st = 'shell'; y.roll = 0; y.pitch = 0; y.hat = -1; y.sk = 0; e.hide = 0; e.st = 'bed'; e.t = 0; e.gap = 1; e.gapT = 0; e.tz.kick(6); snd.play('pop', 1.2); snd.play('kusu'); fx.burst('star', x, 1, z, 6, 2.4, { s: 0.08, life: 0.6, cols: [0xffe26a, 0xffffff] }); act('link.joke_in'); }); });
    return true;
  }
  function burstOut(e, H = 2.2) { // からが はじけて、黄身の子が飛び出す
    const y = e.joke, i = eggs.indexOf(e); if (i >= 0) eggs.splice(i, 1); e.q.identity(); piece('cap', e, rnd(-1.6, 1.6), 7.5, rnd(-0.3, 0.8)); piece('cup', e, rnd(-1.5, 1.5), 2.2, 1.6); y.parent = null; y.x = e.x; y.y = e.y - 0.2; y.z = e.z; y.r = y.r0 || y.r; y.kind = KIND.grass; y.st = 'home'; y.t2 = 0; y.sq.kick(10); face(y, EYE.happy, EYE.laugh, 1.6); snd.play('bah'); snd.play('pop', 0.9); fx.burst('star', y.x, y.y + 0.4, y.z, 16, 5.4, { s: 0.13, life: 0.9, g: 3, drag: 1, cols: [0xffe26a, 0xffffff, 0xffa8c4] }); fx.burst('petal', y.x, y.y + 0.5, y.z, 18, 5, { s: 0.09, life: 2.4, g: 2.8, drag: 1.2, floor: 1, cols: CONF });
    const [hx, hz] = roomy(clamp(y.x - 1.1, -3.4, 2.6), clamp(y.z + 1.6, 0.2, 4), y); arc(y, hx, () => gy(hx, hz), hz, H, 0.95, () => { landYolk(y, 'grass', 1); }); return y;
  }
  function boo(e) { // 巣に着いた。みんなが喜びかけて……
    const first = begin('joke'), T = plan('joke', first), full = eggs.filter((q) => q.st === 'nest'), free = [...Array(CAP()).keys()].filter((i) => !full.some((q) => q.slot === i)), hid = (i) => { const [x, z] = slot(i); return full.filter((q) => { const [a, b] = slot(q.slot); return b > z + 0.1 && Math.abs(a - x) < 0.75; }).length; };
    const i = free.sort((a, b) => hid(a) - hid(b))[0] ?? 0; let [x, z] = slot(i), g = 0.19 + EB; e.slot = i; e.jn = 1; if (hid(i) && full.length) { g += 0.52; x = mix(x, NEST.x, 0.6); z = mix(z, NEST.z, 0.5); } // 見えない所しか空いていなければ、みんなの上にのる
 hopTo(e, x, g, z, 0.55, T('land', () => {}), (e) => { e.piv = 1; snd.play('place', G.count); snd.play('straw'); e.tz.kick(3); hen.flapT = 0.4; hen.setEye(EYE.happy, 1); if (!hen.busy && !hen.base && !hen.tw && hen.act !== 'lay') { hen.act = null; G.stay = G.t + FAIL.joke.beat.end[0]; hen.go(NEST.x - 2.75, NEST.z - 0.55, () => { hen.yt = 0.9; }, 7.5); } else hen.jump(2.6); for (const c of chicks.L) if (rnd() < 0.6) chicks.jump(c, 2.6); see(x, 0.8, z); shot('joke', first, NEST.x - 0.2, 1.05, NEST.z + 0.2, 0.95); stand(e, (e) => { e.x = x; e.y = g; e.z = z; }); });
    T('stop', () => { snd.hush(FAIL.joke.hush); hen.setEye(EYE.open, 2); hen.flapT = 0; sheep.setEye(EYE.open, 2, EYE.flat); for (const c of chicks.L) { c.eye = EYE.open; c.eT = 0; } });
    T('giggle', () => { snd.play('kusu'); for (let k = 0; k < 6; k++) after(k * 0.08, () => e.tz.kick(k % 2 ? 4 : -4)); });
    T('ma', () => { e.gapT = 0.55; snd.play('blink'); log('joke', 'ma'); });
    T('punch', () => { if (!eggs.includes(e)) return; ochi('joke'); slow([[0.06, 0.05], [0.4, 0.45]]); const y = burstOut(e, 2.5); cz.shake = 0.5; fx.rays(x, 1.5, z - 0.5, 8, 1.1, 0.8); react('shock', y, 1, 'joke'); G.style = 'smash'; y.said = 1; });
    T('end', () => guide('joke')); found('joke', 5); X.feather(); return true;
  }
  function find(e) { log('joke', 'found'); G.last = 'found'; snd.hush(0.8); punch(e.x + 0.6, 0.9, e.z, 1.6, 0.6); const y = burstOut(e, 1.6); snd.play('catch'); react('laugh', y); hen.setEye(EYE.happy, 1); found('joke', 1.4); }

  // ── はねの下の おしくらまんじゅう
  function huddle() {
    if (!henFree() || G.dance > 0 || G.runner || G.hud) return false; const L = chicks.L.filter((c) => c.st === 'walk').sort((a, b) => hyp(a.x - hen.x, a.z - hen.z) - hyp(b.x - hen.x, b.z - hen.z)).slice(0, 18); act('touch.hen_stroke'); G.huds = (G.huds || 0) + 1; hen.act = null; hen.do('sit'); hen.busy = 1; hen.warmT = 1; hen.yt = 0.35; hen.setEye(EYE.happy, 9); snd.play('warm'); hen.lift = 0; G.idle = 0;
    const H = (G.hud = { L, t: 0, n: 0, x: hen.x, z: hen.z, out: 0 }); if (L.length) punch(hen.x + 0.9, 1.15, hen.z + 0.4, 6.5, 0.72); L.forEach((c, i) => { const m = Math.max(1, Math.min(L.length, 11)), k = i % 11, r = i < 11 ? 0.74 : 0.42, a = 0.35 + (k % 2 ? -1 : 1) * Math.ceil(k / 2) * (TAU / Math.max(7, m)); c.st = 'tuck'; c.run = c.fol = 0; c.tx = hen.x + Math.sin(a) * r; c.tz = hen.z + Math.cos(a) * r * 0.92; c.ta = a; c.inn = 0; c.eye = EYE.happy; c.eT = 1; c.td = 0.1 + i * 0.09; });
    return true;
  }
  function endHuddle(q) { const H = G.hud; if (!H) return; G.hud = null; hen.warmT = 0; hen.busy = 0; hen.lift = 0; hen.base = 0; if (hen.act === 'sit') hen.act = null; hen.setEye(EYE.open, 0); for (const c of H.L) if (c.st === 'tuck') { const a = c.ta, v = q ? 1.2 : rnd(1.8, 2.8); c.st = 'air'; c.vx = Math.sin(a) * v + 0.9; c.vz = Math.cos(a) * v; c.vy = rnd(3.4, 4.6); { const T = (2 * c.vy) / 11, o = { x: c.x + c.vx * T, z: c.z + c.vz * T }; G.avoid(o, 0.35); c.vx = (o.x - c.x) / T; c.vz = (o.z - c.z) / T; } /* 寝床のたまごの上には降りない */ c.y += 0.05; c.eye = EYE.happy; c.eT = 1.2; c.tx = c.x + c.vx; c.tz = c.z + c.vz; c.wait = rnd(0.4, 1.6); } if (q) return; snd.play('boing', 1.1); hen.jump(3); hen.flapT = 0.7; snd.play('giggle', 1.2); fx.burst('feather', H.x, 1.2, H.z, 10, 3.2, { s: 0.13, life: 2.2, g: 1.6, drag: 1.8, floor: 1 }); fx.burst('heart', H.x, 1.6, H.z, 8, 3, { s: 0.11, life: 1.3, g: -0.6, drag: 1.3, lo: 0.4, col: 0xff7d9d }); }
  function huddling(d) { const H = G.hud; H.t += d; const n = H.L.filter((c) => c.st === 'tuck' && c.inn).length; if (n > H.n) { hen.sq.kick(4); snd.play('chirp', n % 8, 0.12); snd.play('mofu', 0.4); H.n = n; } hen.lift = damp(hen.lift, n ? 0.16 + n * 0.035 : 0, 6, d); hen.base = Math.max(0.0001, hen.lift + 0.02 * Math.sin(G.rt * 2.6)); const all = n >= H.L.filter((c) => c.st === 'tuck').length || H.t > 3.4; if (all) H.s = (H.s || 0) + d; if (H.s > 0.5 && !H.z1) { H.z1 = 1; for (const c of H.L) { c.eye = EYE.sleep; c.eT = 9; } hen.setEye(EYE.sleep, 9); if (H.L.length) snd.play('lull'); for (let i = 0; i < 6; i++) after(i * 0.4, () => G.hud === H && fx.add('heart', hen.x + rnd(-0.6, 0.6), 2.1 + hen.lift, hen.z + 0.4, { s: 0.11, vy: 0.8, g: 0, life: 1.4, col: 0xff9db5, spin: 1.4 })); } if (H.s > (H.L.length ? 3.4 : 1.2)) endHuddle(); }

  // ── スプーンの下に何があるか → 行き先
  const over = (c) => {
    const e = c.egg, u = ppu(), f = (o, h) => { const q = toScreen(o.x, h, o.z); return hyp(q[0] - c.sx, q[1] - c.sy) / u; }, a = toScreen(e.x, e.y, e.z), b = toScreen(e.x, e.y - 0.5, e.z);
    // 指・たまごの中心・たまごの底の、どれかが石（池）の上に見えていれば乗ったことにする。まん中ほど小さい値
    const on = (h, x, z, rx, rz) => { let m = hyp((e.x - x) / rx, (e.z - z) / rz); for (const [sx, sy] of [[c.sx, c.sy], a, b]) if (X.hit(sx, sy, h, HP)) m = Math.min(m, hyp((HP.x - x) / rx, (HP.z - z) / rz)); return m; };
    const s = sheep.y < 0.6 ? f(sheep, 1.0) : 9, st = on(SLAB.y, SLAB.x, SLAB.z, 1.42, 1.02), pd = on(-0.05, POND.x, POND.z, POND.rx, POND.rz);
    if (s < 1.05 && (st > 1 || s < 0.68)) return 'sheep'; if (f(hen, 1.1) < 1.0) return 'hen'; if (st < 1) return 'stone'; if (pd < 1) return 'pond'; return null; };
  // めんどりが忙しい時：頭でぽんとはじいて、空いている所へ
  function notNow(e) { const [x, z] = X.clearSpot(clamp(e.x + 1.6, -3.1, 3), clamp(e.z + 1.4, 0.8, 1.2), e); act('to.ground'); hen.sq.kick(4); hen.open.kick(8); snd.play('cluck', 3); snd.play('boing', 1.4); hopTo(e, x, gy(x, z) + EB * e.s, z, 1.3, 0.6, (e) => { e.st = 'rest'; e.t = 0; e.fq = null; e.tz.kick(5); snd.play('straw'); }, { spin: -1 }); e.hopping = 1; after(0.7, () => (e.hopping = 0)); return true; }
  // お手本の手が来た時の「おいで」
  function beckon(i) { if (i === 0) { sheep.jump(2.2); sheep.sq.kick(4); sheep.setEye(EYE.happy, 1.2, EYE.oh); snd.play('baa', 1.1); } if (i === 1) { snd.play('sizzle', 0.4); for (let k = 0; k < 8; k++) fx.add('puff', SLAB.x + rnd(-0.6, 0.6), SLAB.y + 0.08, SLAB.z + rnd(-0.3, 0.4), { s: 0.05, grow: 0.16, life: 1.1, g: -1, vy: 0.6, t: -k * 0.05 }); } if (i === 2) { rip(POND.x, POND.z, 1.2); snd.play('bubble'); } if (i === 3) { hen.jump(3); hen.flapT = 0.4; hen.setEye(EYE.happy, 1); snd.play('cluck', 2); } }
  const go = (w, e) => { if (G.phase !== 'play') return false; e.way = w; if (e.joke) { act('to.joke_out'); log('joke', 'start'); const y = burstOut(e, 1.9); react('shock', y, 0.6, 'joke'); found('joke', 3.4); return true; } return w === 'sheep' ? toSheep(e) : w === 'stone' ? toStone(e) : w === 'pond' ? toPond(e) : toHen(e); };
  // 近くへ来ると、行き先のほうが「おいで」をする
  function invite(c, d) { const w = c.egg && c.egg.st === 'carry' ? over(c) : null; if (w && w !== c.inv) { c.inv = w; if (w === 'sheep') { sheep.sq.kick(3); sheep.setEye(EYE.open, 0.8, EYE.oh); snd.play('huh', 0.5); } if (w === 'hen') { hen.setEye(EYE.happy, 0.8); hen.wing.kick(5); snd.play('cluck', 1); } if (w === 'stone') snd.play('sizzle', 0.3); if (w === 'pond') { rip(c.x, c.z, 0.9); snd.play('bubble'); } } if (!w) c.inv = null; if (w === 'stone' && rnd() < d * 10) fx.add('puff', c.x + rnd(-0.6, 0.6), SLAB.y + 0.1, c.z + rnd(-0.3, 0.3), { s: 0.04, grow: 0.12, life: 0.9, g: -1, vy: 0.5 }); if (w === 'pond' && rnd() < d * 3) rip(c.x, c.z, 0.5); if (w === 'sheep') sheep.calm = Math.max(sheep.calm, 0.5); }

  function step(d) {
    if (hen.walk || G.runner) apart(d); if (rnd() < d * 1.1) fx.add('puff', SLAB.x + rnd(-0.9, 0.9), SLAB.y + 0.06, SLAB.z + rnd(-0.5, 0.5), { s: 0.035, grow: 0.1, life: 1.5, g: -0.5, vy: 0.35, drag: 0.6 }); /* 石はいつも、うっすら湯気 */
    look.t2 += d; if (look.t2 > 2.2 && G.look === look) G.look = null;
    hen.strainK = damp(hen.strainK || 0, hen.strain ? 1 : 0, hen.strain ? 1.6 : 20, d); if (hen.strain) { hen.tilt.t = 0.07 * hen.strainK * Math.sin(G.rt * 55); hen.sq.t = -0.18 * hen.strainK; if (rnd() < d * 14 * hen.strainK) fx.add('water', hen.x + rnd(-0.4, 0.4), 2.1, hen.z + 0.4, { s: 0.055, vx: rnd(-1.6, 1.6), vy: 1.7, life: 0.6 }); } else if (hen.busy && !hen.act) { hen.tilt.t = 0; hen.sq.t = 0; } if (hen.busy && !hen.strain && hen.strainK > 0.01) { hen.sq.t = 0; hen.tilt.t = 0; }
    if (G.hud) huddling(d); const pt = G.phase === 'party' || G.dance > 0;
    if (pt && G.beat !== undefined) { const b0 = Math.floor(G.beat); if (b0 !== G.b1) { G.b1 = b0; for (const c of chicks.L) if (c.st === 'ride') { chicks.jump(c, 3); c.eye = EYE.happy; c.eT = 0.6; if (b0 % 4 === (c.on === 'sheep' ? 1 : 3) && c === chicks.L.find((q) => q.on === c.on)) snd.play(c.on === 'sheep' ? 'mee' : 'toot', 0.5); } } }
    for (const b of boats) if (!chicks.L.includes(b.c)) { boats.splice(boats.indexOf(b), 1); break; }
    let n = 0; for (const [j, b] of boats.entries()) { b.t += d; if (b.fx) { b.x = b.fx[0]; b.z = b.fx[1]; b.v = 0; b.yaw = damp(b.yaw ?? 0, 0, 4, d); } else { b.v = damp(b.v, b.wait ? 0 : pt ? 0.9 : b.vt || 0.34, b.wait ? 5 : 1.5, d); const o = boats[1 - j]; let gap = 1; if (o && !o.fx) { const da = ((o.a - b.a) % TAU + TAU) % TAU; if (da < 2.4) gap = 0.12; else if (da > TAU - 2.4) gap = 2.2; } b.a += (b.v * gap * d) / 0.85; const [x, z] = boatAt(b), [x2, z2] = boatAt({ a: b.a + 0.1 }); const k = b.st ? 2.4 : 9; b.x = damp(b.x, x, k, d); b.z = damp(b.z, z, k, d); let w = 1.15 * Math.sin(Math.atan2(x2 - x, z2 - z)) - (b.yaw || 0); /* いつも顔がこちらを向く */ while (w > Math.PI) w -= TAU; while (w < -Math.PI) w += TAU; b.yaw = (b.yaw || 0) + w * (1 - Math.exp(-3 * d)); b.k += b.v * d; if (b.k > 0.35) { b.k = 0; rip(b.x - Math.sin(b.yaw) * 0.3, b.z - Math.cos(b.yaw) * 0.3, 0.35 + b.v * 0.3); if (b.v > 1) fx.burst('water', b.x, -0.05, b.z, 3, 1.8, { s: 0.045, life: 0.5, g: 9, lo: 0.6, hi: 1.2 }); } }
      b.bob = 0.03 * Math.sin(G.rt * 2.7 + j * 2); b.roll = 0.07 * Math.sin(G.rt * 1.9 + j) * (1 + b.v); b.sail = damp(b.sail, b.fx ? 0 : 1, 6, d); Q.setFromEuler(E.set(0.05 * Math.sin(G.rt * 1.5 + j), b.yaw || 0, b.roll, 'YXZ')); E.order = 'XYZ'; E3.cup.push(M.compose(P.set(b.x, 0.2 + b.bob, b.z), Q, S.setScalar(1.16)), b.type, b.sd); if (b.sail > 0.03 && n < 4) { M2.compose(P.set(0, -0.15, -0.31), Q2.identity(), S.setScalar(ease.back(clamp(b.sail)) * 0.95)).premultiply(M); sailM.setMatrixAt(n++, M2); }
      for (const y of yolks.L) if (y.fl && y.st === 'home') { const dx = y.x - b.x, dz = y.z - b.z, q = hyp(dx, dz); if (q < 1.0 && q > 0.01) { y.x = clamp(y.x + (dx / q) * d * 1.6, POND.x - 1.35, POND.x + 1.35); y.z = clamp(y.z + (dz / q) * d * 1.0, POND.z - 0.72, POND.z + 0.75); } if (b.v > 0.8 && !pt) { y.fl[0] = b.x - Math.sin(b.yaw) * (1 + 0.8 * (y.note % 3)); y.fl[1] = b.z - Math.cos(b.yaw) * (1 + 0.8 * (y.note % 3)); } } }
    sailM.count = n; sailM.visible = n > 0; if (n) sailM.instanceMatrix.needsUpdate = true;
  }
  // たまごの足と、ヒナの着ているもの
  let ln = 0, wn = 0; const leg = (e, d) => { e.lg = damp(e.lg || 0, e.lgT || 0, 12, d); if (e.lg < 0.03) return; const cr = e.st === 'carry'; for (const s of [-1, 1]) { if (ln >= legM.cap) return; const sw = cr ? -1.25 + 0.42 * Math.sin(G.rt * 11 + (s > 0 ? Math.PI : 0)) : e.st === 'run' || e.dance ? 0.85 * Math.sin((e.dance ? G.t * 13 : e.hop) + (s > 0 ? Math.PI : 0)) : e.st === 'fall' ? 0.6 * Math.sin(G.rt * 22 + s) : 0; M.compose(P.set(s * 0.16, cr ? -0.3 : -0.46, cr ? 0.26 : 0), Q.setFromEuler(E.set(sw, 0, s * 0.1)), S.setScalar(e.lg)).premultiply(e.m); legM.setMatrixAt(ln++, M); } };
  const dress = () => { for (const c of chicks.L) { if (!c.m) continue; if (c.kin === KIN.wool && wn < woolM.cap) { woolM.setMatrixAt(wn, c.m); woolS.setMatrixAt(wn++, c.m); } if (c.kin === KIN.pants) E3.cup.push(M.compose(P.set(0, 0.42, -0.02), Q.identity(), S.set(0.9, 0.7, 0.96)).premultiply(c.m), c.type, 0.3); } };
  const end = () => { dress(); legM.count = ln; legM.visible = ln > 0; if (ln) legM.instanceMatrix.needsUpdate = true; for (const m of [woolM, woolS]) { m.count = wn; m.visible = wn > 0; if (wn) m.instanceMatrix.needsUpdate = true; } ln = wn = 0; };
  // 続きから
  const restore = (c, w) => { if (w === 1) { const u = new Set(riders().map((q) => q.seat)), i = [0, 1, 2].find((i) => !u.has(i)); if (i !== undefined) ride(c, i); } if (w === 2 && boats.length < 2) { const b = launch(c, c.type, 0.3, boats.length * Math.PI); [b.x, b.z] = boatAt(b); b.sail = 1; b.yaw = 0; } };
  return { over, notNow, beckon, go, invite, step, end, leg, running, caught, onFeet, stopRun, disguise, boo, find, burstOut, huddle, endHuddle, restore, boats, riders, startRun, log, guide };
}
