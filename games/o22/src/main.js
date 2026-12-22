import * as THREE from 'three';
import { Stage } from './stage.js';
import { U, merge } from './geo.js';
import * as PR from './props.js';
import { E, EL, HOUSES, SW, TS, ground, top, LEVER } from './land.js';
import { Animal } from './animals.js';
import { Parade, STEP, GAP } from './parade.js';
import { Score, SPB, PARTS, song } from './music.js';
import { Sound, prepare } from './audio.js';
import { Garden, Confetti, Sparks, Life, Bird, archSpots, PARTY } from './fx.js';
import { clamp, lerp, ss, damp, TAU, ok } from './util.js';

const canvas = document.getElementById('c'), st = new Stage(canvas), V = new THREE.Vector3(), W = new THREE.Vector3(), O = {};
PR.setStage(st);
const spots = archSpots(st.lamps); PR.reserve(spots);
const houses = PR.buildHouses(st), gates = [PR.buildGate(E.a1, st, [PR.C.red, PR.C.orange, PR.C.yellow]), PR.buildGate(E.a3, st, [PR.C.blue, PR.C.sky, PR.C.white])], lever = PR.buildLever(st), tower = PR.tower(st), trees = PR.trees(st), arrows = [0, 1, 2].map(i => PR.buildArrow(st, i));
{ const m = new THREE.Mesh(merge([gates[0].static, gates[1].static, PR.viaduct(), PR.lampPosts(st), PR.curbs(), trees.static]), st.clay); m.castShadow = m.receiveShadow = true; m.name = 'static'; st.world.add(m); }
const garden = new Garden(st, spots), confetti = new Confetti(st), sparks = new Sparks(st), life = new Life(st), bird = new Bird(st), snd = new Sound(), score = new Score();
const PART = { bear: 'drum', rabbit: 'xylo', duck: 'flute', cat: 'accord', penguin: 'tri', elephant: 'tuba', frog: 'wood', fox: 'horn' };
const NCOL = { drum: PARTY[0], xylo: PARTY[6], flute: PARTY[2], accord: PARTY[1], tri: PARTY[7], tuba: PARTY[5], wood: PARTY[3], horn: PARTY[1], box: PARTY[2] };
const zoo = {}, band = {}; // 種類→見た目 / パート→見た目

// ── 1本の時計。音が出ている間は AudioContext の時刻だけを正とし、画面はそれに寄り添う
const clock = {
  beat: 0, anchor: null,
  audioBeat() { return this.anchor && snd.on ? this.anchor.beat + (snd.ctx.currentTime - this.anchor.ct) / SPB : null; },
  timeOf(step) { return this.anchor.ct + (step / 4 - this.anchor.beat) * SPB; },
  advance(dt) {
    const p = this.beat;
    // 画面を離れて戻った直後など、音がまた動き出すまで少しだけ待つ（同じ基準のまま続ける）
    if (!snd.on && this.anchor && (this.grace = (this.grace || 0) + dt) < .8) return 0;
    if (snd.on) this.grace = 0;
    this.beat += dt / SPB;
    if (snd.on) { if (!this.anchor) this.anchor = { ct: snd.ctx.currentTime + .05, beat: p }; const lat = Math.min(.25, (snd.ctx.outputLatency || snd.ctx.baseLatency || 0)), tg = this.audioBeat() - lat / SPB, er = tg - this.beat; if (er > .5) this.beat = tg; else this.beat = Math.max(p, this.beat + er * Math.min(1, dt * 4)); }
    else if (!document.hidden) this.anchor = null;
    return this.beat - p;
  },
};
const stat = { late: 0, maxErr: 0, notes: {}, last: {} };
const showQ = [];
function conduct() { // 先読みして音を予約（描画が重くてもずれない）
  if (document.hidden) return; const ab = clock.audioBeat() ?? clock.beat;
  score.run(ab, .55, (e, step) => {
    const w = e.part === 'box' ? 1 : band[e.part]?.w, live = e.part === 'box' || (w && w.mode !== 'pop'); if (!live) return;
    if (clock.anchor && snd.on) { const t = clock.timeOf(step); if (snd.play(e.part, e.m, t, e.dur, e.v)) { stat.notes[e.part] = (stat.notes[e.part] || 0) + 1; const g = (t - clock.anchor.ct) / SPB * 4 + clock.anchor.beat * 4; stat.maxErr = Math.max(stat.maxErr, Math.abs(g - Math.round(g))); } }
    if (e.part !== 'box') band[e.part].a.note(step / 4, e.m); showQ.push([step / 4, e.part, e.m]);
  });
}
setInterval(() => { conduct(); }, 60);
const chordNote = k => { const c = score.chordAt(Math.max(0, clock.beat * 4)); return c.root + 24 + c.t[((k % c.t.length) + c.t.length) % c.t.length] + 12 * Math.floor(k / c.t.length); };

// ── 行進
const parade = new Parade({
  pass(w, a, b, i) { const q0 = parade.loc(a), q1 = parade.loc(b); const f = (x, full) => { if (full) { confetti.burst(x.x, x.y + 2.7, x.z, 40, 2.4); sparks.twinkle(x.x, x.y + 2.6, x.z, 16, 2.4); } else if (x.p > .5 && Math.random() < .55) confetti.burst(x.x, x.y + 2.5, x.z, x.p >= 1 ? 3 : 1, 1.2); }; if (q0 === q1) garden.pass(q0.e, a - q0.d, b - q0.d, f); else { garden.pass(q0.e, a - q0.d, 1e9, f); garden.pass(q1.e, -1, b - q1.d, f); } },
  out(w) { const a = zoo[w.kind]; w.d ??= 0; parade.surf(w, w.d, w.lat, O); confetti.burst(O.x, O.y + 1.6, O.z, 26, 2.6); sparks.puff(O.x, O.y + .1, O.z, 7); snd.fx('thud', 60, .5); snd.level(a.part, .5, .1); a.hop(2.6); },
  join(w, n) { const a = zoo[w.kind]; snd.level(a.part, 1, .25); a.hop(3.4); parade.surf(w, w.d, w.lat, O); confetti.burst(O.x, O.y + 1.8, O.z, 46, 3.4); sparks.twinkle(O.x, O.y + 1.4, O.z, 22, 2.6); [0, 1, 2, 3, 4].forEach((k, i) => snd.fx('box', chordNote(k + 2), .7, i * .07)); parade.members.forEach((m, i) => setTimeout(() => zoo[m.kind]?.hop(2.3), i * 90)); joinT = 2.5; },
  land(g) { const q = gates[parade.gates.indexOf(g)]; snd.fx('thud', 60, .9); sparks.puff(q.c.x, q.c.y, q.c.z, 8, 1.3); sparks.twinkle(q.c.x, q.c.y + .3, q.c.z, 12, 2); },
});
// 動物は遊んでいる裏で先に1体ずつ作っておき、登場の瞬間にひっかからないようにする
const stock = {}, show = (a, v) => { for (const m of [a.g, ...a.feet, ...a.legs]) m.visible = v; };
function stockUp() { const h = houses.find(h => !stock[h.kind] && !zoo[h.kind]); if (h) show(stock[h.kind] = new Animal(h.kind, st), false); }
const addAnimal = (kind, w) => { const a = stock[kind] || new Animal(kind, st); show(a, true); zoo[kind] = a; band[a.part] = { a, w }; a.w = w; return a; };
addAnimal('bear', parade.members[0]); snd.level('drum', 1);
{ // 起動時の道あと：くまが歩いてきたところに少しだけ花
  for (const s of [E.b3, E.c3]) garden.pass(s, s === E.b3 ? s.len - 5 : 0, s === E.b3 ? 1e9 : .3); }
let joinT = 0;

// ── 家とぜんまい
function windHouse(h, amt = 1) {
  if (h.busy > 0) return; h.wind += amt; h.spinV += 9 * amt; h.sqV += 1.7; h.pulse = 1; const k = Math.floor(h.wind); for (let i = 0; i < 4; i++) snd.fx('tick', 76 + k * 4, .8, i * .045); snd.fx('xylo', chordNote(k + 1), .7, .04);
  W.set(h.x, h.y + h.keyY + .3, h.z); sparks.twinkle(W.x, W.y, W.z, 8, 1.8, PARTY[2]);
  if (h.wind >= 3 - 1e-6) release(h);
}
function release(h) {
  helper.first = false; h.wind = 0; h.busy = 2.2; h.openT = 1; h.unwind = 2.2; h.sqV += 3; snd.fx('pop', 60, .9, .12); [0, 1, 2, 3].forEach(i => snd.fx('box', chordNote(3 + i), .8, .12 + i * .08));
  if (h.state === 0) { h.state = 1; const w = parade.call(h.def); if (!zoo[h.kind]) addAnimal(h.kind, w); }
  else { const a = zoo[h.kind]; for (let i = 0; i < 3; i++) setTimeout(() => sparks.balloon(h.x + (i - 1) * .3, h.y + h.keyY + .5, h.z, PARTY[(h.i + i * 2) % 7]), i * 260); confetti.burst(h.x + Math.sin(h.yaw) * 1.2, h.y + 1.1, h.z + Math.cos(h.yaw) * 1.2, 46, 3.6); if (a.w.mode === 'march') { a.twirl = true; a.hop(4.6); } a.solo = 8; snd.level(a.part, 1.55, .1); day.push += 6; }
}
function updateHouses(dt, t) {
  for (const h of houses) {
    h.busy = Math.max(0, (h.busy || 0) - dt); if (h.busy <= 0) h.openT = 0; h.open = damp(h.open, h.openT, h.openT ? 14 : 4, dt); h.leaves.forEach((l, i) => { l.rotation.y = (i ? 1 : -1) * h.open * 1.9; });
    h.sqV += (-h.squash * 150 - h.sqV * 9) * dt; h.squash += h.sqV * dt; const s = clamp(h.squash, -.16, .2), dance = .012 * Math.sin(TAU * clock.beat) * (h.state ? 1.4 : .6); h.body.scale.set(.94 * (1 - (s + dance) * .6), .94 * (1 + s + dance), .94 * (1 - (s + dance) * .6)); h.body.rotation.z = h.wind > 0 && h.state === 0 ? Math.sin(t * 9) * .012 * h.wind : 0;
    h.spinV *= Math.exp(-dt * 4.5); h.spin += h.spinV * dt; if (h.unwind > 0) { h.unwind -= dt; h.spin -= dt * 13 * clamp(h.unwind); } else if (h.state) h.spin -= dt * .35; h.key.rotation.y = h.spin;
    h.pulse = Math.max(0, h.pulse - dt * 2.4); const hint = helper.target === h ? .30 + .30 * Math.sin(t * 5) : 0, idle = h.state === 0 ? .10 + .08 * Math.sin(t * 2.4 + h.i) : 0; h.km.userData.pulse.value = Math.max(idle, hint) + h.pulse * .8; h.key.scale.setScalar(1.12 + (h.state === 0 ? .06 * Math.sin(t * 2.4 + h.i) : 0) + (helper.target === h ? .1 * Math.abs(Math.sin(t * 4)) : 0) + h.pulse * .14); h.mat.userData.pulse.value = h.pulse * .10;
  }
}

// ── 分かれ道
const switches = SW.map((s, i) => ({ i, sw: parade.sw[i], gate: i === 1 ? null : parade.gates[i === 0 ? 0 : 1], model: i === 1 ? null : gates[i === 0 ? 0 : 1], drag: null, pv: 0, pulse: 0, kind: 'switch' }));
const leverA = v => lerp(-.62, .62, v); // 0=高い道 1=遠回り
function flip(s, want) {
  if (!parade.toggle(s.i, want)) { snd.fx('tick', 72, .6); return false; } s.pulse = 1; s.kick = 1; snd.fx('tick', 80, 1); snd.fx('wood', 72, .8, .03); [0, 2].forEach((k, i) => snd.fx('xylo', chordNote(k + (s.sw.want ? 0 : 3)), .6, .05 + i * .09));
  arrowTwinkle(s); return true;
}
const arrowTwinkle = s => { const a = arrows[s.i].g.position; sparks.twinkle(a.x, a.y + .3, a.z, 12, 1.8, PARTY[1]); };
let lvV = 1;
function updateSwitches(dt, t) {
  for (const s of switches) {
    s.pulse = Math.max(0, s.pulse - dt * 1.8); s.kick = Math.max(0, (s.kick || 0) - dt * 2.2); const hint = helper.target === s ? .24 + .24 * Math.sin(t * 5) : 0, a = arrows[s.i], tg = a.ang[s.sw.want]; if (a.cur === null) a.cur = tg; let d = tg - a.cur; d = Math.atan2(Math.sin(d), Math.cos(d)); a.cur += d * (1 - Math.exp(-dt * 7)); a.ar.rotation.y = a.cur; a.mat.userData.pulse.value = .12 + hint + s.pulse * .7; a.ar.scale.setScalar(1 + .06 * Math.sin(t * 3) + s.pulse * .15);
    if (s.model) { const g = s.gate; let v = g.v; if (s.drag && !g.wait && !parade.busy(g)) v = clamp(lerp(v, s.drag.v, .9), 0, 1); s.pv = s.drag ? damp(s.pv, v, 16, dt) : Math.abs(s.pv - v) < .002 ? v : damp(s.pv, v, 18, dt); const wob = g.wait ? .010 * Math.max(0, Math.sin(t * 16)) * (parade.busy(g) ? (.2 + s.kick) : 1) : 0; s.model.set(clamp(s.pv + (parade.occupied(g.e, g.e.gate.s0 - .4, g.e.gate.s1 + .4) ? 0 : wob), 0, 1)); s.model.mat.userData.pulse.value = hint * .5 + s.pulse * .16; }
    else { const v = s.drag ? s.drag.v : s.sw.want; lvV = damp(lvV, v, s.drag ? 22 : 11, dt); lever.arm.rotation.z = leverA(lvV) + Math.sin(t * 2) * .02; lever.mat.userData.pulse.value = hint * .7 + s.pulse * .25 + .03; }
  }
  // 光る道しるべ：今つながっている道だけ明るく流れる
  st.beatU.value = clock.beat; for (const s of parade.sw) for (const [e, k] of [[s.a, 0], [s.b, 1]]) { const p = st.paths[e.id]; p.on.value = damp(p.on.value, s.want === k ? 1 : 0, 5, dt); }
}

// ── 1日の流れ
const day = { t: 0, phase: 'grow', hold: 0, push: 0, fest: 0, nextFire: 0, cycle: 0 };
const GROW = [0, 0, .06, .17, .30, .43, .56, .70, .80];
score.pick = b => day.cycle && day.t < .5 ? day.cycle % 2 : day.t > .62 ? 2 : day.t > .33 ? 1 : 0;
function updateDay(dt, t) {
  const n = parade.members.length; let tg = day.t;
  if (day.phase === 'grow') { tg = GROW[n]; if (n >= 8) { day.phase = 'dusk'; day.hold = 0; } day.t += clamp(tg - day.t, -dt / 24, dt / 24); }
  else { const boost = day.push > 0 ? 3 : 1; day.push = Math.max(0, day.push - dt);
    if (day.phase === 'dusk') { day.t = Math.min(1, day.t + dt / 45 * boost); if (day.t >= 1) { day.phase = 'fest'; day.hold = 0; day.fest++; } }
    else if (day.phase === 'fest') { day.hold += dt; if (day.hold > 165) { day.phase = 'dawn'; } }
    else if (day.phase === 'dawn') { day.t = Math.max(0, day.t - dt / 50); if (day.t <= 0) { day.phase = 'day'; day.hold = 0; day.cycle++; } }
    else if (day.phase === 'day') { day.hold += dt * boost; if (day.hold > 100) day.phase = 'dusk'; } }
  if (Math.abs(day.t - st.T) > .0004 || day.t === 0 !== (st.T === 0) || (day.t === 1) !== (st.T === 1)) st.setTime(day.t);
  if (st.night > .8 && n >= 8 || day.phase === 'fest') { day.nextFire -= dt; if (day.nextFire < 0) { day.nextFire = 1.5 + Math.random() * 2.6; const top = Math.min(.9, Math.max(.5, (cam.top + 1) / 2 + .1)); sparks.firework(st.cam, (Math.random() * 2 - 1) * .82, lerp(cam.top + .06, .93, Math.random())); snd.fx('boom', 60, .22, .1); snd.fx('box', chordNote(6 + Math.floor(Math.random() * 3)), .3, .05); } confetti.acc = (confetti.acc || 0) + dt * 5; while (confetti.acc > 1) { confetti.acc--; confetti.rain(1); } }
}

// ── 視点：ジオラマごと回す
const cam = { yaw: .25, v: 0, pitch: .62, pt: .62, D: 50, top: .5, ay: 0, key: '' };
function frameCam(dt) {
  cam.pitch = damp(cam.pitch, cam.pt, 5, dt); const key = cam.pitch.toFixed(3) + st.w + 'x' + st.h; if (key !== cam.key) {
    cam.key = key; const c = st.cam, sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), th = Math.tan(c.fov * Math.PI / 360), as = st.w / st.h; let lo = 20, hi = 200, y0 = 0;
    const ext = (D, ty) => { let xm = 0, b = 9, tp = -9; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU, x = Math.cos(a) * 14.6, z = Math.sin(a) * 14.6; for (const y of [.3, -.6]) { const dz = D - ((y - ty) * sp + z * cp), v = ((y - ty) * cp - z * sp) / dz / th; xm = Math.max(xm, Math.abs(x) / dz / th / as); b = Math.min(b, v); tp = Math.max(tp, v); } } { const y = 8, dz = D - (y - ty) * sp; tp = Math.max(tp, (y - ty) * cp / dz / th); } return [xm, b, tp]; };
    for (let k = 0; k < 22; k++) { const D = (lo + hi) / 2; y0 = 0; for (let j = 0; j < 4; j++) { const e = ext(D, y0); y0 += (e[1] + .955) * th * D / cp; } const e = ext(D, y0); if (e[0] > .985 || e[2] > .82) lo = D; else hi = D; } cam.D = hi; cam.ay = y0; cam.top = ext(hi, y0)[2]; c.near = Math.max(1, hi - 26); c.far = hi + 60; c.position.set(0, y0 + sp * hi, cp * hi); c.lookAt(0, y0, 0); c.userData.D = hi; c.updateProjectionMatrix(); c.updateMatrixWorld();
  }
  st.world.rotation.y = cam.yaw; st.world.updateMatrixWorld(); st.skyU.par.value = Math.sin(cam.yaw) * .12;
}
let idle = 0, tickAcc = 0;
function updateView(dt) {
  const held = [...ptr.values()].some(p => p.mode === 'spin');
  if (!held) { cam.v *= Math.exp(-dt * 2.1); let auto = 0; if (idle > 5) { auto = .05; if (helper.target && idle > 7) { const p = targetPos(helper.target, V), a = Math.atan2(p.x, p.z) + cam.yaw, d = Math.atan2(Math.sin(a), Math.cos(a)); auto = Math.abs(d) > .5 ? -Math.sign(d) * .22 : 0; } } cam.av = damp(cam.av || 0, auto, 1.5, dt); cam.yaw += (cam.v + cam.av) * dt; } else cam.av = 0;
  const q = Math.floor(cam.yaw / (TAU / 48)); if (q !== cam.q) { if (cam.q !== undefined && (held || Math.abs(cam.v) > .25) && performance.now() - (cam.qt || 0) > 45) { snd.fx('tick', 84, .32); cam.qt = performance.now(); } cam.q = q; }
}
const loc2ndc = (p, out) => out.copy(p).applyMatrix4(st.world.matrixWorld).project(st.cam);
const px = (p) => { loc2ndc(p, W); return [(W.x * .5 + .5) * st.w, (-W.y * .5 + .5) * st.h]; };

// ── さわる：ぜんまい・橋・レバーは「仕掛け」、ほかは全部「島を回す」。押した瞬間にどちらかへ決め、最後まで混ざらない
const ptr = new Map(), ray = { o: new THREE.Vector3(), d: new THREE.Vector3() };
function setRay(x, y) { st.world.rotation.y = cam.yaw; st.world.updateMatrixWorld(); V.set(x / st.w * 2 - 1, 1 - y / st.h * 2, .5).unproject(st.cam); ray.o.copy(st.cam.position); ray.d.copy(V).sub(ray.o).normalize(); const inv = W, m = MI.copy(st.world.matrixWorld).invert(); ray.o.applyMatrix4(m); ray.d.transformDirection(m); return inv; }
const MI = new THREE.Matrix4();
const seaHit = () => { const t = (.2 - ray.o.y) / ray.d.y; return ray.d.y < -.02 ? [ray.o.x + ray.d.x * t, ray.o.z + ray.d.z * t] : null; };
function landT() { for (let t = cam.D - 20; t < cam.D + 26; t += .12) { const x = ray.o.x + ray.d.x * t, y = ray.o.y + ray.d.y * t, z = ray.o.z + ray.d.z * t; if (Math.abs(x) < TS && Math.abs(z) < TS && y < Math.max(0, ground(x, z))) return t; if (y < -1) return t; } return 1e9; }
const sph = (x, y, z, r) => { const ax = x - ray.o.x, ay = y - ray.o.y, az = z - ray.o.z, t = ax * ray.d.x + ay * ray.d.y + az * ray.d.z, d = Math.sqrt(Math.max(0, ax * ax + ay * ay + az * az - t * t)); return [d - r, t - Math.sqrt(Math.max(0, r * r - d * d))]; };
function gimmickBalls(g) {
  if (g.key) return [[g.x, g.y + g.keyY + .28, g.z, .78], [g.x, g.y + .95, g.z, 1.0]];
  const l = [], a = arrows[g.i].g.position; l.push([a.x, a.y, a.z, .5]);
  if (g.i === 1) { l.push([LEVER.x, lever.g.position.y + .4, LEVER.z, .75]); lever.arm.localToWorld(V.set(0, 1.36, 0)); st.world.worldToLocal(V); l.push([V.x, V.y, V.z, .62]); }
  else for (const L of g.model.leaves) { for (const k of [.25, .6, .95]) { V.copy(L.tips[0]).add(L.tips[1]).multiplyScalar(k / 2).applyQuaternion(L.m.quaternion).add(L.H); l.push([V.x, V.y, V.z, .72]); } for (const p of L.posts) l.push([p.x, p.y - .3, p.z, .42], [p.x, p.y - 1.2, p.z, .42]); }
  return l;
}
function pick(x, y) {
  setRay(x, y); const tl = landT(), h = seaHit(), rr = h ? Math.hypot(h[0], h[1]) : 99, rim = rr > 12.8 && rr < 16.2, perPx = 2 * Math.tan(st.cam.fov * Math.PI / 360) * cam.D / st.h; let best = null, bs = 1e9;
  for (const g of [...houses, ...switches]) for (const b of gimmickBalls(g)) { const [d, t] = sph(...b); if (t > tl + .5) continue; const m = d * 1; if (m > (rim ? 0 : 20 * perPx)) continue; const sc = Math.max(0, d) * 8 + (d < 0 ? d * .5 : 0) + t * .5; if (sc < bs) { bs = sc; best = g; } }
  return { g: best, rim, h, tl, rr };
}
function targetPos(g, v) { if (g.key) return v.set(g.x, g.y + g.keyY + .85, g.z); if (g.i === 1) { lever.arm.localToWorld(v.set(0, 1.62, 0)); return st.world.worldToLocal(v); } const p = g.model.leaves[0].posts[1]; return v.set(p.x, p.y + .72, p.z); }
const rot = (e) => [e.clientX, e.clientY];
function down(e) {
  e.preventDefault(); snd.unlock(); idle = 0; helper.touched(); try { canvas.setPointerCapture(e.pointerId); } catch (_) { /* 取得できなくても続ける */ }
  const [x, y] = rot(e), k = pick(x, y), p = { x, y, x0: x, y0: y, t0: performance.now(), move: 0, g: k.g, rim: k.rim, vy: 0 };
  if (k.g) { p.mode = 'gimmick'; if (k.g.key) { windHouse(k.g); p.acc = 0; } else { const s = k.g; let a, b; if (s.i === 1) { const f = v => { const an = leverA(v); V.set(-Math.sin(an) * 1.36, .3 + Math.cos(an) * 1.36, 0); lever.g.localToWorld(V); st.world.worldToLocal(V); return px(V); }; a = f(0); b = f(1); } else { const L = s.model.leaves[0], q = L.m.quaternion.clone(), f = an => { L.m.quaternion.setFromAxisAngle(L.ax, an); V.copy(L.tips[0]).applyQuaternion(L.m.quaternion).add(L.H); return px(V); }; a = f(0); b = f(1.22); L.m.quaternion.copy(q); } p.ax = [b[0] - a[0], b[1] - a[1]]; const l2 = p.ax[0] ** 2 + p.ax[1] ** 2, mn = 70 * 70; const l = Math.max(l2, mn) / Math.sqrt(l2 || 1); p.ax = p.ax.map(v => v / Math.sqrt(l2 || 1) / l); p.base = s.sw.want; if (!s.drag) { s.drag = { v: p.base }; p.own = true; } s.pulse = Math.max(s.pulse, .4); } }
  else { p.mode = 'spin'; p.ang = k.rr > 7.5 && k.rr < 26 && k.h ? Math.atan2(k.h[0], k.h[1]) + cam.yaw : null; cam.v = 0; }
  ptr.set(e.pointerId, p);
}
function moveP(e) {
  const p = ptr.get(e.pointerId); if (!p) return; e.preventDefault(); idle = 0; const [x, y] = rot(e), dx = x - p.x, dy = y - p.y, now = performance.now(), dt = Math.max(.004, (now - (p.t || p.t0)) / 1000); p.x = x; p.y = y; p.move += Math.hypot(dx, dy); p.t = now;
  if (p.mode === 'gimmick') { if (p.g.key) { p.acc += Math.hypot(dx, dy); if (p.acc > 85) { p.acc = 0; windHouse(p.g); } } else if (p.own) p.g.drag.v = clamp(p.base + (x - p.x0) * p.ax[0] + (y - p.y0) * p.ax[1]); return; }
  if (p.move < 5) return; let d = 0; setRay(x, y); const h = seaHit(), rr = h ? Math.hypot(h[0], h[1]) : 99, n = [...ptr.values()].filter(q => q.mode === 'spin' && now - (q.t || 0) < 120).length || 1;
  // ふち近くはつかんだ場所が指についてくる。まんなかは左右のなぞりで回す
  const a = h ? Math.atan2(h[0], h[1]) + cam.yaw : 0;
  if (p.ang !== null && h && rr > 5 && rr < 30) d = clamp(Math.atan2(Math.sin(a - p.ang), Math.cos(a - p.ang)), -.35, .35); else d = dx / Math.min(st.w, st.h * 1.4) * 4.2;
  if (p.ang !== null && h) p.ang = a;
  d /= n; cam.yaw += d; cam.v = lerp(cam.v, clamp(d / dt, -5, 5), .35); if (!p.rim) cam.pt = clamp(cam.pt + dy / st.h * .9, .46, .86);
}
function up(e) {
  const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(e.pointerId); const now = performance.now();
  if (p.mode === 'gimmick') { if (!p.g.key && p.own) { const s = p.g, v = s.drag.v, net = Math.hypot(p.x - p.x0, p.y - p.y0), away = Math.abs(v - p.base), prog = ((p.x - p.x0) * p.ax[0] + (p.y - p.y0) * p.ax[1]) * (p.base ? -1 : 1); s.drag = null; if (e.type === 'pointercancel') return; if (net < 16 || away > .26 || (net > 40 && prog > -.3)) flip(s, 1 - p.base); else snd.fx('tick', 72, .6); } return; }
  if (now - (p.t || 0) > 90) cam.v = 0; if (p.move < 14 && now - p.t0 < 600 && e.type !== 'pointercancel') { cam.v = 0; tapWorld(p.x0, p.y0); }
}
function tapWorld(x, y) { // 仕掛けでない所も、触れば何か起きる
  setRay(x, y); const tl = landT(); let best = null, bt = 1e9; for (const k in zoo) { const a = zoo[k], p = a.g.position, [d, t] = sph(p.x, p.y + .85, p.z, .95); if (d < .1 && t < bt && t < tl + .6) { bt = t; best = a; } }
  if (best) { best.hop(3.8); if (Math.random() < .35) { best.twirl = true; best.jv = 4.8; } const m = { drum: 36, tri: 96, wood: 79 }[best.part]; [0, 2, 3].forEach((k, i) => snd.fx(best.part, m ?? chordNote(k) - (best.part === 'tuba' ? 36 : best.part === 'horn' || best.part === 'accord' ? 12 : 0), .8, i * .11)); const p = best.g.position; for (let i = 0; i < 3; i++) sparks.note(p.x + (i - 1) * .3, p.y + 1.9, p.z, PARTY[i * 2]); sparks.twinkle(p.x, p.y + 1.6, p.z, 8, 1.8); return; }
  let [d, t] = sph(0, tower.y + 1.9, 0, 1.6); if (d < 0 && t < tl + 1) { tower.kick = 1; [0, 1, 2, 3, 4, 5].forEach((k, i) => snd.fx('box', chordNote(k), .7, i * .06)); sparks.twinkle(0, tower.y + 3.4, 0, 20, 3); confetti.burst(0, tower.y + 3.2, 0, 24, 3.4); return; }
  for (const T of trees.list) for (const q of T.l) { const [d2, t2] = sph(q[0], ground(q[0], q[1]) + .95 * q[2], q[1], .6 * q[2]); if (d2 < .08 && t2 < tl + .8) { snd.fx('wood', 72, .5); snd.fx('box', chordNote(2 + Math.floor(Math.random() * 4)), .5, .05); T.shake = { q, t: 0, i: T.l.indexOf(q) }; confetti.burst(q[0], ground(q[0], q[1]) + 1.4 * q[2], q[1], 7, 1.6); return; } }
  const hx = ray.o.x + ray.d.x * tl, hz = ray.o.z + ray.d.z * tl, r = Math.hypot(hx, hz); if (tl < 1e8 && r < 13.3) { const y = ground(hx, hz); if (y < .05) { snd.fx('splash', 60, .8); snd.fx('box', chordNote(4), .3, .06); for (let i = 0; i < 9; i++) sparks.puffs.add({ x: hx, y: .1, z: hz, vx: (Math.random() - .5) * 2, vy: 2 + Math.random() * 1.5, vz: (Math.random() - .5) * 2, g: 7, l: .7, s: .3 }); } else { snd.fx('box', chordNote(Math.floor(r) % 6), .55); sparks.twinkle(hx, y + .1, hz, 7, 1.3); } }
}
canvas.addEventListener('pointerdown', down, { passive: false }); canvas.addEventListener('pointermove', moveP, { passive: false }); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, up); for (const n of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(n, e => { e.preventDefault(); if (n === 'touchend') snd.unlock(); }, { passive: false });
window.addEventListener('blur', () => { for (const p of ptr.values()) if (p.own && p.g.drag) p.g.drag = null; ptr.clear(); });

// ── 案内役の小鳥：次に楽しいところを示し、長く放っておかれたら自分でやってみせる
const helper = {
  target: null, wait: 0, t: 0, first: true, peckN: 0, act: 0,
  touched() { this.act = 0; this.peckN = 0; },
  suggest() {
    for (const w of parade.waiting) { if (w.mode !== 'wait') continue; const s = switches.find(q => q.sw.a === w.home.edge || q.sw.b === w.home.edge); if (s && s.sw.want !== (s.sw.a === w.home.edge ? 0 : 1)) { const cur = s.sw.want ? s.sw.b : s.sw.a; if (!parade.waiting.some(q => q.home.edge === cur)) return s; } }
    const rest = houses.filter(h => h.state === 0); if (rest.length && parade.waiting.length < 3) return rest.find(h => h.wind > 0) || rest.find(h => h.edge === E.c3) || rest.find(h => { const s = switches.find(q => q.sw.a === h.edge || q.sw.b === h.edge); return !s || (s.sw.want ? s.sw.b : s.sw.a) === h.edge; }) || rest[0]; return null;
  },
  update(dt, t) {
    this.t += dt; const on = idle > (this.first ? 1.5 : 6); let g = null; if (on) { g = this.suggest(); if (!g && idle > 30) { if (!this.play || this.t > this.playT) { this.play = Math.random() < .5 ? switches[Math.floor(Math.random() * 3)] : houses[Math.floor(Math.random() * 7)]; this.playT = this.t + 40; } g = this.play; } }
    if (g !== this.target) { this.target = g; this.peckN = 0; this.act = 0; }
    if (g) { targetPos(g, bird.to); if (bird.arrived) { this.act += dt; if (bird.peck <= 0 && this.act > .5) { this.pk = (this.pk || 0) - dt; if (this.pk <= 0) { bird.peck = 1; this.pk = 2.2; const d = bird.p; sparks.twinkle(d.x, d.y, d.z, 3, .9, PARTY[2]); } } if (idle > 24 && this.act > 4) { if (g.key) { bird.peck = 1; windHouse(g); this.act = 3; if (g.busy > 0) { this.first = false; this.act = -9; this.playT = 0; } } else { bird.peck = 1; flip(g); this.act = -9; this.playT = 0; } } } }
    else { const a = t * .12; bird.to.set(0, tower.y + 3.86, 0); if (Math.sin(t * .11) > .5) bird.to.set(Math.cos(a * 4) * 6, 5.5, Math.sin(a * 4) * 6); }
  },
};

// ── 毎こま
let T0 = performance.now(), time = 0, slow = 0, frames = 0, panT = 0;
function logic(dt, raw = dt) {
  time += dt; idle += dt; const p = clock.beat, db0 = clock.advance(Math.min(raw, 1)); let left = db0, b = p; const n = Math.max(1, Math.min(60, Math.ceil(db0 / .2)));
  for (let i = 0; i < n; i++) { const db = left / (n - i); left -= db; b += db; const h = dt / n; parade.update(b, db, h); for (const k in zoo) { const a = zoo[k]; a.update(a.w, parade, b, h, O); if (a.solo > 0) { a.solo -= db; if (a.solo <= 0) snd.level(a.part, 1, .4); } } }
  updateHouses(dt, time); updateDay(dt, time); garden.update(dt, time); confetti.update(dt); joinT = Math.max(0, joinT - dt);
  while (showQ.length && showQ[0][0] <= clock.beat) { const [bt, part, m] = showQ.shift(); if (clock.beat - bt > .5) continue; if (part === 'box') { tower.kick = Math.max(tower.kick || 0, .25); if (Math.floor(bt * 4) % 16 === 0) sparks.note(.6 * Math.sin(bt), tower.y + 2.2, .6 * Math.cos(bt), NCOL.box); continue; } const a = band[part]?.a; if (!a || a.w.mode === 'pop') continue; if (bt - (a.lastN ?? -9) >= (a.solo > 0 ? .5 : 1.9)) { a.lastN = bt; const q = a.g.position; sparks.note(q.x, q.y + 2.05, q.z, NCOL[part]); } }
}
function visuals(dt) {
  U.uTime.value = time; updateView(dt); frameCam(dt); updateSwitches(dt, time); helper.update(dt, time); bird.update(dt, time, clock.beat); sparks.update(dt, time); life.update(dt, time, sparks, snd); st.jewelBeat(clock.beat * 4, dt);
  tower.kick = Math.max(0, (tower.kick || 0) - dt * 2); tower.drum.rotation.y = clock.beat * TAU / 16; tower.star.rotation.y = clock.beat * Math.PI / 4; tower.star.scale.setScalar(1 + .05 * Math.sin(TAU * clock.beat) + tower.kick * .12); tower.sm.userData.pulse.value = tower.kick * .5 + st.night * .4;
  Object.values(zoo).forEach((a, i) => a.w.feet.forEach((f, k) => { const q = a.surfO[k], pop = a.w.mode === 'pop' ? 0 : 1; if (q.x !== undefined) life.shadow(i * 2 + k, q.x, q.y, q.z, Math.abs(f.lat) < .7 ? q.slope : 0, a.w.yaw, .66 * pop * (1 - f.h * 1.8) / (1 + a.jump)); }));
  for (const T of trees.list) if (T.shake) { const s = T.shake; s.t += dt; const [x, z, sc, r] = s.q, k = Math.sin(s.t * 26) * Math.exp(-s.t * 5) * .16; T.m.getMatrixAt(s.i, MI); MI.compose(V.set(x, ground(x, z) - .04, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(k, r, k * .6, 'YXZ')), W.setScalar(sc)); T.m.setMatrixAt(s.i, MI); T.m.instanceMatrix.needsUpdate = true; if (s.t > 1.2) T.shake = null; }
  panT -= dt; if (panT < 0 && snd.on) { panT = .2; for (const k in band) { loc2ndc(band[k].a.g.position, W); snd.pan(k, W.x); } }
}
let auto = true, ema = 16, tick = 0;
function frame(now) {
  requestAnimationFrame(frame); if (!auto) return; const raw = (now - T0) / 1000; T0 = now; const dt = clamp(raw, .001, .1); prepare(snd.on ? 5 : 9); if (++tick % 14 === 0) stockUp();
  if (st.w !== window.innerWidth || st.h !== window.innerHeight) st.resize();
  conduct(); logic(dt, raw); visuals(dt); st.render();
  // 重い端末では解像度を少しずつ下げる
  if (raw < .2) { ema = lerp(ema, raw * 1000, .04); if (++frames > 90) { if (ema > 23 && st.pr > 1) { st.pr = Math.max(1, st.pr - .25); st.resize(); frames = 0; } else if (ema > 30 && !slow) { slow = 1; st.sun.shadow.mapSize.set(1024, 1024); st.sun.shadow.map?.dispose(); st.sun.shadow.map = null; frames = 0; } } }
}
document.addEventListener('visibilitychange', () => { if (!snd.ctx) return; if (document.hidden) snd.ctx.suspend().catch(() => {}); else { T0 = performance.now(); snd.ctx.resume().catch(() => {}); } });
canvas.addEventListener('webglcontextlost', e => e.preventDefault()); canvas.addEventListener('webglcontextrestored', () => { st.envT = -9; st.resize(); st.setTime(st.T, true); });
window.addEventListener('resize', () => st.resize());
requestAnimationFrame(n => { T0 = n; frame(n); });

// 検証用の窓口（遊びには使わない）
window.__game = {
  state: () => ({ beat: clock.beat, audio: snd.on, day: day.t, phase: day.phase, members: parade.members.map(m => m.kind + ':' + m.mode), waiting: parade.waiting.map(w => w.kind + ':' + w.mode), want: parade.sw.map(s => s.want), gates: parade.gates.map(g => +g.v.toFixed(2)), hold: parade.hold, flowers: garden.grown, slots: garden.slots.length, arches: garden.arches.map(a => +a.p.toFixed(2)), settled: confetti.settled, yaw: cam.yaw, pitch: cam.pitch, laps: parade.laps, voices: snd.voices, maxV: snd.maxV, stat, idle, target: helper.target && (helper.target.kind + (helper.target.key ? '' : helper.target.i)), pr: st.pr, ema, D: cam.D, info: st.r.info.render }),
  screen: n => { const h = houses.find(h => h.kind === n); if (h) return px(new THREE.Vector3(h.x, h.y + h.keyY + .25, h.z)); if (n === 'lever') return px(new THREE.Vector3(LEVER.x, lever.g.position.y + .4, LEVER.z)); if (n[0] === 'g') { const g = gates[+n[1]], L = g.leaves[0]; return px(L.tips[0].clone().multiplyScalar(.6).applyQuaternion(L.m.quaternion).add(L.H)); } if (zoo[n]) return px(zoo[n].g.position.clone().setY(zoo[n].g.position.y + .9)); },
  pick: (x, y) => { const k = pick(x, y); return { g: k.g && (k.g.kind + (k.g.key ? '' : k.g.i)), rim: k.rim }; },
  auto: v => { auto = v; T0 = performance.now(); }, step: (sec, h = 1 / 30) => { for (let t = 0; t < sec; t += h) { conduct(); logic(h); visuals(h); } st.render(); }, look: (n, a, d, h = .4, up = .7) => { const p = typeof n === 'string' ? (zoo[n] ? zoo[n].g.position : houses.find(q => q.kind === n)) : n, c = st.cam; W.set(p.x, p.y + up, p.z); st.world.updateMatrixWorld(); W.applyMatrix4(st.world.matrixWorld); c.near = .5; c.position.set(W.x + Math.sin(a) * d, W.y + h * d, W.z + Math.cos(a) * d); c.lookAt(W); c.updateProjectionMatrix(); c.updateMatrixWorld(); st.render(); cam.key = ''; }, view: (y, p) => { cam.yaw = y; cam.pt = cam.pitch = p ?? cam.pt; cam.v = 0; },
  // 実際に描かれている面へ真上から線を落として、靴底とのすき間を測る
  footGaps: () => { switches.forEach(s => s.model?.set(s.gate.v)); st.world.updateMatrixWorld(true); const rc = new THREE.Raycaster(), t = [st.land, ...Object.values(st.paths).map(p => p.mesh), ...gates.flatMap(g => g.leaves.map(l => l.m)), st.world.getObjectByName('static')], out = [], up = new THREE.Vector3(0, -1, 0); for (const k in zoo) { const a = zoo[k]; if (a.w.mode === 'pop') continue; a.w.feet.forEach((f, i) => { if (f.up || a.jump > 0) return; const p = a.feet[i].getWorldPosition(new THREE.Vector3()); rc.set(p.clone().setY(p.y + .5), up); rc.far = 3; const h = rc.intersectObjects(t, false)[0]; out.push([k, h ? +(p.y - h.point.y).toFixed(4) : 9, a.w.mode, +(a.w.d - (a.w.home ? 0 : parade.loc(a.w.d).d)).toFixed(2), a.w.home ? a.w.home.edge.id : parade.loc(a.w.d).e.id]); }); } return out; },
  clearance: () => { st.world.updateMatrixWorld(true); const rc = new THREE.Raycaster(), t = [st.land, ...Object.values(st.paths).map(p => p.mesh), st.world.getObjectByName('static'), ...houses.map(h => h.mesh)], up = new THREE.Vector3(0, 1, 0), out = []; for (const e of EL) for (let s = .1; s < e.len; s += .25) for (const l of [-.55, 0, .55]) { e.at(s, l, O); V.set(O.x, O.y + .12, O.z).applyMatrix4(st.world.matrixWorld); rc.set(V, up); rc.far = 6; const h = rc.intersectObjects(t, false)[0]; if (h) out.push([e.id, +s.toFixed(1), l, +(h.distance + .12).toFixed(2), h.object === st.world.getObjectByName('static') ? 'static' : houses.find(q => q.mesh === h.object)?.kind || h.object.name, ...h.point.toArray().map(v => +v.toFixed(2))]); } return out; },
  march: (sec, h = .05) => { for (let i = 0; i < sec / h; i++) { const p = clock.beat, db = clock.advance(h); parade.update(clock.beat, db, h); } for (const k in zoo) zoo[k].update(zoo[k].w, parade, clock.beat, .02, O); },
  sim: (sec, h, each) => { const sh = st.setTime; for (let i = 0; i < sec / h; i++) { conduct(); logic(h); each?.(i); } },
  wind: n => { const h = houses.find(h => h.kind === n); for (let i = 0; i < 3; i++) windHouse(h); }, flip: i => flip(switches[i]), quiet: v => { idle = v; }, setDay: (t, ph) => { day.t = t; if (ph) day.phase = ph; }, _: { st, parade, zoo, garden, confetti, clock, snd, score, houses, switches, gates, top, helper, bird, sparks, life, cam },
};
