// 物語の進み：15 冊の本、輪と鳥、本の橋、島の育ち、時刻、最後に昇る図書館
import * as THREE from 'three';
import { BookMesh } from './creatures.js';
import { MOTE, SPARK, LEAF, PETAL, DROP, FEATHER, BUBBLE, RING } from './fx.js';
export const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), TAU = Math.PI * 2, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, rnd = (a, b) => a + Math.random() * (b - a);
export const polar = (a, r, y = 0) => V(Math.sin(a) * r, y, Math.cos(a) * r);
const Q = () => new THREE.Quaternion(), M = new THREE.Matrix4();
// 本の向き：up=頁の側（局所 +y）、top=文字の上（局所 -z）
export function pose(up, top, out = Q()) { const y = up.clone().normalize(), z = top.clone().multiplyScalar(-1); z.addScaledVector(y, -z.dot(y)).normalize(); const x = y.clone().cross(z); return out.setFromRotationMatrix(M.makeBasis(x, y, z)); }
export const AREAS = ['hall', 'forest', 'sea', 'star'], HOUR = ['morning', 'noon', 'afternoon', 'night', 'dawn'], COUNT = [3, 4, 4, 4], DIR = [0, Math.PI * 1.5, Math.PI * .5, Math.PI];
export const SPOT = [null, { a: Math.PI * 1.5, d: 30.0, y: .55, R: 9.2 }, { a: Math.PI * .5, d: 30.0, y: -.55, R: 9.4 }, { a: Math.PI, d: 30.5, y: 1.7, R: 8.8 }];
const GOLD = [3.2, 2.0, .85], UPV = V(0, 1, 0);

export class Story {
  constructor(G) {
    this.G = G; const D = G.world.info.data; this.mesh = new BookMesh(G.R, G.cast, G.world.tex, 'book0', 24); this.kept = []; this.stage = 0; this.busy = false; this.slots = D.slots.map((s) => ({ p: V(s[0], s[1], s[2]), a: s[3] })); this.extra = []; this.bridges = [null, null, null, null]; this.bmesh = new BookMesh(G.R, G.cast, G.world.tex, 'book1', 66); this.ringN = 0; this.ringY = 0; this.ringV = 0; this.ringT = V(); this.ringTV = V(); this.finished = false; this.hist = [];
    const h = D.hollow[0], cb = D.coralbook[0], cl = D.clam[0], b0 = 4 * Math.PI / 6, ro = polar(b0, 1), bud = D.bud[0], bb = D.bubble[0], T = (id) => G.touch[id];
    const roof = (a) => pose(V(0, -1, 0), polar(a, 1)); const flat = (a) => pose(polar(a + Math.PI / 2, 1), polar(a, 1)); const stand = (a) => pose(polar(a, 1), UPV); // roof=屋根のように伏せる flat=閉じて寝かせる stand=背をこちらに立てる
    const P2 = T('tree2').base;
    this.B = [ // id, 段階, 図, 装丁, 触れるもの, 置き方
      { id: 'shelfbook', st: 0, art: 0, bind: 0, at: 'self', p: polar(b0 + .035, 8.17, 1.27), q: stand(b0), o: .02, stand: polar(b0, 7.0) },
      { id: 'globebook', st: 0, art: 0, bind: 5, at: 'globe', p: V(4.667, .815, -4.667), q: roof(.9), o: .60 },
      { id: 'napbook', st: 0, art: 0, bind: 4, at: 'armchair', p: V(-4.97, .555, -4.76), q: flat(4.4), o: .03 },
      { id: 'budbook', st: 1, art: 1, bind: 2, at: 'bud', p: V(bud[0], bud[1] + 1.18, bud[2]), q: roof(1.8), o: .50, hide: true, s: .92 },
      { id: 'mushbook', st: 1, art: 1, bind: 7, at: 'mush0', p: V(-30.9, 1.86, 3.7), q: roof(.7), o: .66 },
      { id: 'hollowbook', st: 1, art: 1, bind: 6, at: 'hollow', p: V(h[0], h[1] - .02, h[2]), q: pose(V(-1, .25, 0), UPV), o: .10 },
      { id: 'leafbook', st: 1, art: 1, bind: 3, at: 'tree2', p: V(P2[0] - .25, P2[1] + 2.15, P2[2] - .95), q: roof(2.2), o: .58 },
      { id: 'clambook', st: 2, art: 2, bind: 5, at: 'clam', p: V(cl[0] - .28, cl[1] + .24, cl[2] - .36), q: pose(polar(cl[3], 1).add(V(0, .9, 0)), UPV), o: .12, hide: true, s: .9 },
      { id: 'bubblebook', st: 2, art: 2, bind: 1, at: 'bubble', p: V(bb[0], bb[1] + .20, bb[2]), q: pose(V(-1, .3, .2), UPV), o: .18, float: .07 },
      { id: 'whalebook', st: 2, art: 2, bind: 4, at: 'whale', p: V(), q: Q(), o: .6, s: 4.2, ride: true },
      { id: 'coralbook', st: 2, art: 2, bind: 6, at: 'coralshelf', p: V(cb[0], cb[1], cb[2]), q: pose(polar(cb[3] + Math.PI, 1), UPV), o: .10 },
      { id: 'constbook', st: 3, art: 3, bind: 1, at: 'constellation', p: V(0, 3.0, -33.0), q: pose(V(0, .2, 1), UPV), o: .3, hide: true, ghost: true },
      { id: 'scopebook', st: 3, art: 3, bind: 6, at: 'scope', p: V(3.0, 3.30, -29.0), q: roof(2.4), o: .60 },
      { id: 'armbook', st: 3, art: 3, bind: 5, at: 'armillary', p: V(0, 4.76, -31.5), q: roof(1.1), o: .62 },
      { id: 'moonbook', st: 3, art: 3, bind: 1, at: 'moon', p: V(-2.93, 2.76, -29.55), q: roof(1.2), o: .62 },
    ]; this.B.forEach((b, i) => { b.i = i; b.state = 'wait'; b.pos = b.p.clone(); b.rot = b.q.clone(); b.open = b.o; b.sz = b.s ?? 1; b.vis = 0; b.glow = .5; b.t = Math.random() * 5; b.nap = 0; });
  }
  get n() { return this.kept.length; }
  get left() { return this.B.filter((b) => b.state === 'asleep'); }
  asleepAt(id) { return this.B.find((b) => b.state === 'asleep' && b.at === id) ?? null; }
  book(id) { return this.B.find((b) => b.id === id); }
  slotPose(k) { const s = this.slots[k], r = polar(s.a, 1), t = polar(s.a - Math.PI / 2, 1); const lean = UPV.clone().addScaledVector(r, -.16).normalize(); return { p: s.p.clone().addScaledVector(t, -.115).addScaledVector(UPV, .172).addScaledVector(r, .02), q: pose(t, lean) }; }
  // 段階 s の本を眠らせて置く
  lay(s) { for (const b of this.B) if (b.st === s && b.state === 'wait') { b.state = 'asleep'; b.vis = 0; } if (s === 2) { const c = this.G.critters; c.bubOn = true; } }
  // ---- 一冊が目ざめる ----
  wake(b) {
    if (b.state !== 'asleep' || this.busy) return false; const G = this.G, P = G.princess; this.busy = true; b.state = 'waking'; b.nap = 0; G.idle = 0; G.hero.stop(); G.birds.mode[G.guide] = 7; G.guideOn = 0; const inHall = b.st === 0, k = this.n, n = COUNT[b.st], inStage = this.kept.filter((q) => q.st === b.st).length + 1, last = inStage === n; const pre = this.react(b);
    const from = b.pos.clone(), toP = P.pos.clone().sub(from).setY(0); let d = toP.length(); toP.normalize(); const far = b.ride || d > 3.5; const hov = far ? P.pos.clone().addScaledVector(toP, -1.25).setY(P.pos.y + 1.75) : from.clone().addScaledVector(toP, Math.min(.35, d * .3)); hov.y = Math.max(P.pos.y + 1.55, Math.min(from.y + .55, P.pos.y + 2.2)); if (!far && hov.distanceTo(P.pos.clone().setY(hov.y)) < .55) hov.addScaledVector(toP, -.5);
    // 見せ場 1：姫の斜めうしろから、本が翼を広げるところ
    const side = V(toP.z, 0, -toP.x), sg = this._freeSide(P.pos, toP, side); const cp = P.pos.clone().addScaledVector(toP, 1.15).addScaledVector(side, sg * 1.25).setY(P.pos.y + 1.30); this._clip(P.pos, cp); const T0 = pre, T1 = pre + (far ? 2.1 : 1.35), T2 = T1 + .75, A = inHall ? T2 + .15 : T2 + .95; const lk = hov.clone().lerp(P.pos.clone().setY(P.pos.y + 1.15), .38);
    G.cam.play({ p: cp, l: () => (b.ride ? lk : b.pos.clone().lerp(lk, .55)), dur: A, in: .9, out: .01, fov: 52 }); P.look = b.pos; G.after(T0 * .6, () => P.play('reach', { at: b.pos })); G.after(T0 + .5, () => { P.play('cheer'); P.smile = 1; P.open = .8; });
    G.after(T0, () => { G.sound.play('wake', 0, 1); if (b.at === 'bubble') G.critters.bubOn = false; const q1 = pose(G.R.cam.position.clone().sub(hov).setY(.55), UPV), q0 = b.rot.clone(), p0 = b.pos.clone(), o0 = b.open, s0 = b.sz; this.spill(b, p0, 1); G.tw(T1 - T0, (u) => { const e = smooth(0, 1, u); b.pos.lerpVectors(p0, hov, e); b.pos.y += Math.sin(e * Math.PI) * .28; b.rot.slerpQuaternions(q0, q1, smooth(.1, .9, u)); b.open = o0 + (1.02 - o0) * smooth(.15, .85, u) + Math.sin(u * 14) * .06 * (1 - u); b.sz = s0 + (1.12 - s0) * e; b.glow = .5 + 1.2 * e; b.nap = 0; }); });
    G.after(T1, () => { this.spill(b, hov, 2); }); G.after(T1 + .1, () => { P.look = b.pos; });
    G.after(T2, () => { if (inHall) this._toSlot(b, k, [b.pos.clone()], 1.9); else { const p0 = b.pos.clone(), up = p0.clone().add(polar(SPOT[b.st].a + Math.PI, 5.5)).setY(p0.y + 5.5); this._fly(b, [p0, p0.clone().lerp(up, .4).add(V(0, -.6, 0)), up], 1.25, null); } });
    G.after(A, () => this._tree(b, k, last, inStage, !inHall)); return true;
  }
  _freeSide(p, toP, side) { const f = (s) => { const q = p.clone().addScaledVector(toP, 1.4).addScaledVector(side, s * 1.6); let k = 0; for (let i = 1; i <= 4; i++) if (this.G.nav.tag(p.x + (q.x - p.x) * i / 4, p.z + (q.z - p.z) * i / 4)) k++; return k + (Math.hypot(q.x, q.z) < 8.4 || Math.hypot(q.x, q.z) > 11 ? 1 : 0) + s * .1; }; return f(1) >= f(-1) ? 1 : -1; }
  _clip(p, c) { const r0 = Math.hypot(p.x, p.z); if (r0 < 9.2) { const r = Math.hypot(c.x, c.z); if (r > 8.1) { c.x *= 8.1 / r; c.z *= 8.1 / r; } if (r < 1.7) { c.x *= 1.7 / r; c.z *= 1.7 / r; } } }
  // 本が触れられたときの、置き場ごとの返事。始まるまでの秒数を返す
  react(b) {
    const G = this.G, X = G.things; switch (b.at) {
      case 'globe': X.spin(); return .8; case 'armchair': G.sound.play('soft'); G.fx.burst(FEATHER, b.pos, 8, { sp: .6, v: V(0, .9, 0), g: .6, drag: 1.8, s: .035, c: [.9, .86, .78], life: 2.4, spin: 3 }); return .35;
      case 'bud': X.openBud(); return 1.5; case 'mush0': X.boing(0, true); return .55; case 'hollow': G.critters.holeK = 1.6; G.sound.play('chirp'); X.hollowBirds(); return .7;
      case 'tree2': { G.sound.play('rustle'); X.shake(2, 'forest'); const p0 = b.pos.clone(), p1 = p0.clone().add(V(-.55, -1.15, -.9)); G.tw(1.5, (u) => { b.pos.lerpVectors(p0, p1, u); b.pos.x += Math.sin(u * 9) * .22 * (1 - u * .5); b.open = .8 + .15 * Math.sin(u * 9); }); return 1.5; }
      case 'clam': X.openClam(true); G.tw(.7, (u) => { b.vis = u; }); return 1.0; case 'bubble': return .35; case 'whale': X.spout(true); return 1.0; case 'coralshelf': X.coralShelf(); return .6;
      case 'constellation': return .8; case 'scope': X.scope(true); return 1.5; case 'armillary': X.arm(); return .9; case 'moon': X.moon(); return .6; default: G.world.wave(b.p.x, b.p.y, b.p.z); G.sound.play('books'); return .45; }
  }
  spill(b, p, n) { // その本の世界の粒がこぼれる
    const fx = this.G.fx; fx.burst(MOTE, p, 10 * n, { sp: .8, v: V(0, .5, 0), g: -.15, drag: 1.6, s: .06, c: GOLD, life: 1.8, swirl: 1.4 }); if (b.art === 0) fx.burst(FEATHER, p, 5 * n, { sp: .8, v: V(0, .8, 0), g: .55, drag: 1.7, s: .045, c: [.92, .89, .82], life: 2.8, spin: 3 }); else if (b.art === 1) { fx.burst(LEAF, p, 6 * n, { sp: .9, v: V(0, .9, 0), g: .7, drag: 1.5, s: .035, c: [.16, .34, .06], cj: .4, life: 2.6, spin: 5 }); fx.burst(PETAL, p, 4 * n, { sp: .8, v: V(0, .9, 0), g: .6, drag: 1.6, s: .03, c: [.85, .32, .34], life: 2.6, spin: 5 }); } else if (b.art === 2) { fx.burst(BUBBLE, p, 7 * n, { sp: .5, v: V(0, .5, 0), g: -.35, drag: 1.2, s: .07, sj: .7, life: 2.4, swirl: 1.2 }); fx.burst(DROP, p, 4 * n, { sp: .9, v: V(0, 1.6, 0), g: 4, s: .02, life: 1 }); } else fx.burst(SPARK, p, 9 * n, { sp: 1.0, v: V(0, .4, 0), drag: 1.7, s: .10, c: [2.6, 2.1, 1.3], life: 1.7, swirl: 1 });
  }
  _fly(b, pts, T, end, q1) { const G = this.G, c = new THREE.CatmullRomCurve3(pts, false, 'centripetal'), q0 = b.rot.clone(), f = V(), q = Q(); let ph = 0, lt = 0; b.nap = 0; G.tw(T, (u) => { const e = smooth(0, 1, u) * .55 + u * .45; c.getPoint(e, b.pos); c.getTangent(Math.min(e, .995), f); pose(UPV.clone().addScaledVector(f, -.25), f, q); b.rot.slerpQuaternions(q0, q, smooth(0, .25, u)); const dt = (u - lt) * T; lt = u; ph += dt * 13; b.open = .84 + .30 * Math.sin(ph); if (Math.random() < .75) G.fx.add(MOTE, b.pos, { jit: .08, s: .05, c: GOLD, life: 1.3, drag: 1, sp: .1 }); if (q1) b.rot.slerp(q1, smooth(.78, 1, u)); }, end); }
  _toSlot(b, k, start, T) { const s = this.slotPose(k), sl = this.slots[k], p0 = start[start.length - 1], a0 = Math.atan2(p0.x, p0.z), pts = [...start]; let da = Math.atan2(Math.sin(sl.a - a0), Math.cos(sl.a - a0)); if (Math.abs(da) < .5) da += (da >= 0 ? 1 : -1) * 0; const m = Math.max(2, Math.ceil(Math.abs(da) / .7)); for (let i = 1; i <= m; i++) { const u = i / (m + .6); pts.push(polar(a0 + da * u, 2.3 + (Math.hypot(p0.x, p0.z) - 2.3) * (1 - u) ** 1.5 * .8, p0.y + (s.p.y + .35 - p0.y) * u + Math.sin(u * 3.1) * .35)); } pts.push(s.p.clone().add(polar(sl.a, .42)).setY(s.p.y + .10), s.p); const G = this.G; b.state = 'fly'; G.tw(T, (u) => { b.sz = 1.12 + .10 * u; b.glow = 1.5 - .9 * u; }); this._fly(b, pts, T, () => { b.state = 'kept'; b.k = k; this.kept.push(b); b.pos.copy(s.p); b.rot.copy(s.q); const o0 = b.open; G.tw(.5, (u) => { b.open = o0 + (.10 - o0) * smooth(0, 1, u); }); G.sound.play('slot'); G.fx.burst(MOTE, s.p, 14, { sp: .7, s: .06, c: GOLD, life: 1.2, drag: 2 }); G.save(); }, s.q); }
  // 見せ場 2：木の棚へ帰る → 群れが来て輪に止まる → 輪が下がる
  _tree(b, k, last, inStage, cut) {
    const G = this.G, D = DIR[b.st], sp = b.st; const sl = this.slots[k], want = sl.a + .45; let ca = want; /* 本の収まる側から見る。書見台はよける */ if (Math.abs(Math.atan2(Math.sin(ca), Math.cos(ca))) < .42) ca = .55; const c0 = polar(ca, 6.9, 1.75), c1 = polar(ca + .16, 6.5, 2.2); const T = 6.4; G.cam.play({ cut, p: (u) => c0.clone().lerp(c1, u), l: (u) => V(0, 2.75 + .45 * smooth(.25, .7, u), 0), dur: T, in: 1.0, out: last ? .01 : 1.0, noOut: last, fov: 62, focus: V(0, 2.6, 0), shadowR: 7 });
    if (cut) { b.pos.copy(polar(D, 9.4, 2.7)); G.after(.35, () => this._toSlot(b, k, [polar(D, 9.4, 2.7), polar(D + .1, 6.4, 3.0)], 2.1)); } G.after(cut ? .9 : .4, () => { this.flockIn(b); G.sound.play('flock'); }); const hg = G.world.nature.hallGrow, g0 = hg.value, g1 = .35 + .65 * (k + 1) / 15; G.after(2.6, () => G.tw(2.4, (u) => { hg.value = g0 + (g1 - g0) * smooth(0, 1, u); }, () => { G.R.shadowDirty = true; }));
    G.after(T - .35, () => { G.grow(b.st + 1, inStage, last); }); G.after(T, () => { if (last) this._stage(b.st); else this._done(b.st, inStage); });
  }
  flockIn(b) { const G = this.G, n = 24, door = b.st === 0 ? (b.i === 1 ? Math.PI : b.i === 2 ? Math.PI * 1.5 : 0) : DIR[b.st]; const L = G.birds.arrive(b.st, n, polar(door, 19, 5.2), [polar(door, 13.6, 3.2)], 4); return L; }
  onRing(i) { const G = this.G, f = G.birds.f; this.ringN++; this.ringV -= .34; this.ringTV.x += f.pz[i] * .10; this.ringTV.z -= f.px[i] * .10; G.sound.play(this.ringN % 4 === 0 ? 'chain' : 'ring', 0, .8); G.fx.burst(MOTE, V(f.px[i], f.py[i], f.pz[i]), 5, { sp: .5, s: .05, c: GOLD, life: 1, drag: 2 }); }
  _done(st, inStage) {
    const G = this.G; this.busy = false; G.princess.look = null; G.idle = 4; if (inStage === 1 && st < 3) { const a = DIR[st + 1], s = SPOT[st + 1], d = polar(a, 1), sd = V(d.z, 0, -d.x); const p = d.clone().multiplyScalar(13.2).addScaledVector(sd, 3.0).setY(2.8), l = d.clone().multiplyScalar(s.d - 3).setY(s.y + 1.1); this.busy = true; G.cam.play({ cut: true, p: (u) => p.clone().addScaledVector(d, u * 1.0), l, dur: 3.4, fov: 44, focus: d.clone().multiplyScalar(s.d), shadowR: 11, end: () => { this.busy = false; G.idle = 4; } }); G.after(.6, () => { G.sound.play('grow'); G.fx.burst(MOTE, l, 50, { jit: 4.5, sp: .3, g: -.25, s: .16, c: [1.8, 1.5, .8], life: 2.6 }); }); }
  }
  // 段階の終わり：輪が大きく下がり、本が飛んで橋になる。空の時刻も変わる
  _stage(st) {
    const G = this.G; if (st === 3) return this._rise(); const n = st + 1, a = DIR[n], s = SPOT[n], d = polar(a, 1), sd = V(d.z, 0, -d.x), T = 9.2; const p0 = d.clone().multiplyScalar(12.4).addScaledVector(sd, 5.4).setY(4.6), p1 = d.clone().multiplyScalar(15.2).addScaledVector(sd, 6.6).setY(3.6); this.stage = n; G.save();
    G.cam.play({ cut: true, p: (u) => p0.clone().lerp(p1, smooth(0, 1, u)), l: (u) => d.clone().multiplyScalar(17.5 + 5.5 * smooth(.25, .8, u)).setY(.7 + s.y * .5), dur: T, fov: 56, focus: () => d.clone().multiplyScalar(17 + 0), shadowR: 11, end: () => { this.busy = false; G.princess.look = null; G.idle = 5; } });
    G.sound.play('chain'); G.after(.5, () => { this.lay_bridge(n, false); G.sound.play('fanfare'); }); G.after(1.0, () => G.hourTo(st, st + 1, 5.5)); G.after(5.2, () => { G.nav.open[n + 1] = 1; G.sound.level = n + 1; G.sound.play('grow'); const c = d.clone().multiplyScalar(s.d).setY(s.y + 1.2); G.fx.burst(MOTE, c, 60, { jit: 5, sp: .4, g: -.25, s: .16, c: [1.9, 1.6, .9], life: 2.8 }); this.lay(n); }); G.after(T - .5, () => { const w = Math.atan2(d.x, d.z); if (Math.hypot(G.princess.pos.x, G.princess.pos.z) < 14) { G.cam.yaw = w + Math.PI; G.cam.pitch = .2; } }); G.birds.excite = 8;
  }
  lay_bridge(n, instant) {
    const s = SPOT[n], d0 = s.d - 14.1, z1 = d0 + .25, z0 = s.R - 1.75, m = Math.round((z1 - z0) / .60), d = polar(s.a, 1), L = []; const H = (z) => { const t = clamp((d0 - .4 - z) / (d0 - .4 - (s.R - .9)), 0, 1); return smooth(0, 1, t) * s.y + .42 * Math.sin(t * Math.PI); };
    for (let i = 0; i <= m; i++) { const z = z1 - (z1 - z0) * i / m, r = s.d - z, e = .05, tilt = (H(z - e) - H(z + e)) / (2 * e); const f = d.clone().setY(tilt).normalize(), up = V(-d.x * tilt, 1, -d.z * tilt).normalize(); const p = d.clone().multiplyScalar(r).setY(H(z) - .052 + (i % 2) * .008); L.push({ p, q: pose(up, i % 2 ? f : f.clone().negate()), pos: p.clone(), rot: Q(), open: 1, t: instant ? 9 : -i * .17, dip: 0, dv: 0, g: 0, on: false, bind: (i * 5 + n * 3) % 8, art: n, seed: Math.random(), from: polar(s.a + rnd(-.5, .5), 11.5, 6 + rnd(0, 2)), side: rnd(-2.5, 2.5) }); } this.bridges[n] = L;
  }
  _rise() { // 全部の本が目ざめた。図書館が雲を抜けて昇り、夜が明ける
    const G = this.G; this.stage = 4; this.finished = true; G.save(); const far0 = V(38, 7, 44), far1 = V(30, 1.0, 38); G.cam.play({ cut: true, p: (u) => far0.clone().lerp(far1, smooth(0, 1, u)), l: (u) => V(0, 5.2 + 1.5 * u, 0), dur: 10.5, fov: 54, noOut: true, focus: V(0, 4, 0), shadowR: 16, end: () => {
      const P = G.princess, g = polar(.52, 13.4), sn = V(.866, 0, .5); P.pos.set(g.x, G.nav.height(g.x, g.z), g.z); P.yaw = 1.05; P.look = null; const p0 = P.pos.clone().addScaledVector(sn, -2.3).add(V(.55, 1.25, -.95)), p1 = P.pos.clone().addScaledVector(sn, -3.6).add(V(.9, 1.75, -1.5)), l0 = P.pos.clone().addScaledVector(sn, 3).setY(P.pos.y + 1.55); G.cam.play({ cut: true, p: (u) => p0.clone().lerp(p1, u), l: l0, dur: 8, fov: 52, end: () => { this.busy = false; G.cam.yaw = 1.05 + Math.PI; G.cam.pitch = .12; G.idle = 0; } }); G.after(1.2, () => { P.play('cheer'); P.smile = 1; P.open = .8; G.sound.play('giggle'); }); G.after(3.6, () => { P.play('twirl'); G.sound.play('cloth'); }); } });
    G.sound.play('chain'); G.after(.6, () => { G.sound.play('fanfare'); G.birds.excite = 26; G.birds.rise(); }); G.after(1.2, () => { G.sound.level = 5; G.sound.play('grow'); }); const sk = G.sky; G.after(1.0, () => { G.hourTo(3, 4, 8.5); G.tw(9.5, (u) => { const e = smooth(0, 1, u); G.lift = e; }); }); for (const b of [7, 8, 9, 10]) G.after(2 + b * .3, () => G.things.bloom(b, 0)); void sk;
    G.after(2.0, () => { for (let i = 0; i < 90; i++) G.fx.add(MOTE, polar(Math.random() * TAU, 6 + Math.random() * 12, -6 + Math.random() * 10), { v: V(0, 1.6, 0), sp: .4, s: .28, c: [2.0, 1.4, .7], life: 5, delay: Math.random() * 6 }); });
  }
  // 保存した所から続ける
  restore(ids, stage, finished) {
    const G = this.G; ids.forEach((id) => { const b = this.book(id); if (!b || b.state === 'kept') return; const k = this.kept.length, s = this.slotPose(k); b.state = 'kept'; b.k = k; b.vis = 1; b.pos.copy(s.p); b.rot.copy(s.q); b.open = .10; b.sz = 1.22; b.glow = .6; this.kept.push(b); const B = G.birds; for (let i = 0; i < 24; i++) { const j = B.add(b.st, rnd(-12, 12), rnd(12.5, 17), rnd(-12, 12), 0); if (i < 4) { const id = B._ringSpot(b.st), p = B.P[id]; B.inn[j] = 1; B.mode[j] = 3; B.dur[j] = 1e9; B.perch[j] = id; p.by = j; B.f.state[j] = 2; B.f.px[j] = p.x; B.f.py[j] = p.y; B.f.pz[j] = p.z; B.yaw[j] = p.yaw; B.pb[j] = 1; this.ringN++; } else if (i < 9) { B.inn[j] = 1; const a = rnd(0, TAU); B.f.px[j] = Math.sin(a) * 4; B.f.pz[j] = Math.cos(a) * 4; B.f.py[j] = 7.5; } } }); this.stage = stage; this.finished = finished;
    for (let s = 0; s < 4; s++) { const c = this.kept.filter((b) => b.st === s).length; for (let i = 1; i <= c; i++) G.grow(s + 1, i, c === COUNT[s], true); if (s < 3 && s < stage) { this.lay_bridge(s + 1, true); G.nav.open[s + 2] = 1; } if (s <= stage) this.lay(s); } G.world.nature.hallGrow.value = .35 + .65 * this.n / 15; G.sound.level = Math.min(5, stage + 1); this.ringY = -this.ringN * .015; if (finished) { G.lift = 1; for (const b of [7, 8, 9, 10]) G.things.bloom(b, 0); } G.setHour(HOUR[Math.min(4, stage)]);
  }
  // ふつうの本が一冊、飛び出して羽ばたいて戻る
  hop(p, out, bind, art = 0) { if (this.extra.length >= 6) return; const G = this.G; const e = { pos: p.clone(), rot: Q(), open: 0, bind, art, sz: .8, glow: .9, t: 0 }, q0 = pose(out.clone().negate(), UPV), q1 = pose(UPV.clone().addScaledVector(out, .5), out.clone().negate()), top = p.clone().addScaledVector(out, .55).add(V(0, .38, 0)); this.extra.push(e); G.tw(2.3, (u) => { const k = u < .3 ? smooth(0, .3, u) : u > .72 ? 1 - smooth(.72, 1, u) : 1; e.pos.lerpVectors(p, top, k); e.pos.y += Math.sin(u * 22) * .025 * k; e.rot.slerpQuaternions(q0, q1, k); e.open = k * (.85 + .28 * Math.sin(u * 40)); e.vis = Math.min(1, u * 12, (1 - u) * 12); }, () => { this.extra.splice(this.extra.indexOf(e), 1); }); G.after(.6, () => G.fx.burst(MOTE, top, 8, { sp: .5, s: .05, c: GOLD, life: 1.4, drag: 1.5 })); }
  flap(b, strong = 1) { if (b.fl) return; b.fl = 1; const s = this.slotPose(b.k), out = polar(this.slots[b.k].a, 1); this.G.tw(1.1, (u) => { const k = Math.sin(u * Math.PI); b.pos.copy(s.p).addScaledVector(out, .16 * k * strong).addScaledVector(UPV, .06 * k); b.open = .10 + k * (.55 + .35 * Math.sin(u * 26)); b.glow = .6 + k * 1.2; }, () => { b.pos.copy(s.p); b.open = .10; b.glow = .6; b.fl = 0; }); }
  target() { // 次に触ってほしい本
    const L = this.left; if (!L.length) return null; const P = this.G.princess.pos; let b = null, bd = 1e9; for (const q of L) { const s = this.standOf(q), d = Math.hypot(s.x - P.x, s.z - P.z) + q.i * .4; if (d < bd) { bd = d; b = q; } } return b; }
  standOf(b) { if (b.stand) return b.stand; const t = b.at === 'constellation' ? this.G.touch[['star0', 'star1', 'star2'][Math.max(0, this.G.things.lit.indexOf(0))]] : this.G.touch[b.at]; return V(...t.stand); }
  posOf(b) { if (b.ghost) { const i = Math.max(0, this.G.things.lit.indexOf(0)); return this.G.critters.con[i].p; } return b.pos; }
  update(dt) {
    const G = this.G, m = this.mesh, C = G.critters, t = G.time; let n = 0;
    // 輪：止まった鳥の重さだけ下がる
    const want = -this.ringN * .015; this.ringV += ((want - this.ringY) * 42 - this.ringV * 4.2) * dt; this.ringY += this.ringV * dt; for (const k of ['x', 'z']) { this.ringTV[k] += (-this.ringT[k] * 26 - this.ringTV[k] * 2.0) * dt; this.ringT[k] = clamp(this.ringT[k] + this.ringTV[k] * dt, -.08, .08); } const rg = G.world.node('ring'); rg.position.y = 4.75 + this.ringY; rg.rotation.set(this.ringT.x, 0, this.ringT.z); G.birds.ringY = this.ringY; for (const id of G.birds.ring) { const p = G.birds.P[id]; p.y = 4.79 + this.ringY - this.ringT.x * p.z * 1 + this.ringT.z * p.x; }
    for (const b of this.B) {
      const au = C.aura[b.i]; if (b.state === 'wait') { C.glow.set(au, 0, -50, 0, .01, 0, 0, 0, 0); continue; } if (b.state === 'asleep' && !(b.hide)) b.vis = Math.min(1, b.vis + dt * 1.2); if (b.state === 'waking' || b.state === 'fly') b.vis = Math.min(1, b.vis + dt * 4);
      if (b.ride && (b.state === 'asleep')) { const w = C.whale.mesh; b.pos.set(0, 1.12, .6).applyQuaternion(w.quaternion).add(w.position); b.rot.copy(w.quaternion).multiply(FLIP); }
      let x = b.pos.x, y = b.pos.y, z = b.pos.z, o = b.open; if (b.state === 'asleep') { b.t += dt; const c = (b.t % 2.3) / 2.3, sh = c < .32 ? Math.sin(c / .32 * Math.PI) : 0; const w = Math.sin(b.t * 46) * sh * b.sz; x += w * .006; z += Math.cos(b.t * 41) * sh * .006 * b.sz; y += Math.abs(Math.sin(b.t * 21)) * sh * .012 * b.sz + (b.float ? Math.sin(t * 1.2) * b.float : 0); o += sh * .07 + .02 * Math.sin(b.t * 1.7); b.glow = .75 + sh * .8; if (!b.hide && Math.random() < dt * 2.6) G.fx.add(Math.random() < .3 ? SPARK : MOTE, b.pos, { jit: .14 * b.sz, v: V(0, .22, 0), sp: .10, s: .045 * Math.sqrt(b.sz), c: GOLD, life: 1.8, swirl: .7 }); }
      if (b.vis > .01) { const s = b.sz * smooth(0, 1, b.vis); m.put(n++, { x, y, z }, o, b.rot, .205 * s, .30 * s, .052 * s, b.bind, b.glow, 0, b.i * .137, b.art); }
      const k = b.state === 'kept' ? .10 + (b.glow - .6) * .3 : b.state === 'asleep' ? (b.ghost ? 0 : b.hide ? .30 : .34 + .14 * Math.sin(b.t * 2.7)) : .55; C.glow.set(au, x, y, z, (b.state === 'kept' ? .32 : .55) * Math.max(1, b.sz * .8), 1.5, .85, .32, k);
    }
    for (const e of this.extra) m.put(n++, e.pos, e.open, e.rot, .17 * e.sz * e.vis, .25 * e.sz * e.vis, .045 * e.sz, e.bind, e.glow, 0, .3, e.art); m.commit(n);
    // 橋の本
    let j = 0; const P = G.princess.pos; for (const L of this.bridges) if (L) for (let i = 0; i < L.length; i++) { const b = L[i]; b.t += dt; const u = clamp(b.t / 1.35, 0, 1); if (b.t < 0) continue; if (u < 1) { const e = smooth(0, 1, u); b.pos.lerpVectors(b.from, b.p, e); b.pos.y += Math.sin(e * Math.PI) * 1.4; const sd = Math.sin(e * Math.PI) * b.side; b.pos.x += b.q.x * 0 + sd * (Math.abs(b.p.z) > Math.abs(b.p.x) ? 1 : 0); b.pos.z += sd * (Math.abs(b.p.x) > Math.abs(b.p.z) ? 1 : 0); b.open = .85 + .3 * Math.sin(b.t * 17) * (1 - e) + .15 * e; b.g = 1.4 * (1 - u * .6); if (Math.random() < .3) G.fx.add(MOTE, b.pos, { s: .06, c: GOLD, life: 1 }); } else { if (!b.on) { b.on = true; if (b.t < 3) { G.sound.play('page'); b.dv = -.9; } } const d = Math.hypot(P.x - b.p.x, P.z - b.p.z), w = d < .5 ? -.034 : d < 1.1 ? -.010 : 0; if (d < .42 && !b.in) { b.in = 1; b.g = 1.1; G.sound.play('pagestep'); G.fx.burst(MOTE, V(P.x, P.y + .03, P.z), 4, { sp: .5, v: V(0, .5, 0), s: .04, c: GOLD, life: 1 }); } else if (d > .6) b.in = 0; b.dv += ((w - b.dip) * 120 - b.dv * 9) * dt; b.dip += b.dv * dt; b.pos.copy(b.p); b.pos.y += b.dip + Math.sin(t * .9 + i * .7) * .006; b.open = 1.0; b.g = Math.max(.22, b.g - dt * .7); } this.bmesh.put(j++, b.pos, b.open, b.q, .74, .64, .085, b.bind, b.g, 0, b.seed, b.art); } this.bmesh.commit(j);
  }
}
const FLIP = Q().setFromAxisAngle(V(0, 0, 1), Math.PI); void RING;
