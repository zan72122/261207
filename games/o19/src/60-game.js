/* ============================================================
   60-game  遊び・時計・指・保存・描画の輪
   ============================================================ */
const G2 = {
  items: [], shelf: [], fly: [], segs: [], next: 0, ev: [], energy: .55, tod: .15, dayLen: 260, T: 0, idle: 0, n: 0, tierN: 0, ptr: new Map(), vis: [], pins: [], hopT: 3, seedN: 1, target: null, everTouched: false, hintT: 5
};
const WARM = ok(.80, .13, 65);
const S2 = { tier: [1, 0, 0, 0, 0, 0], hub: .8, beat: 0, key: 0, keyHop: 0, keyV: 0, skyA: 0, pins: G2.pins, T: 0 };
const NOW = () => performance.now() / 1000 + (G2.warp || 0);
const x = new X();
let renderer, scene, camera, sunL, hemi, camBase, DPR = 1.35;

/* ---------- 時計：段の位置 pos(t) は区間ごとに一定の速さ ---------- */
const segAt = t => { const s = G2.segs; let k = s.length - 1; while (k > 0 && s[k].t > t) k--; return s[k]; };
const posAt = t => { const s = segAt(t); return s.p + (t - s.t) * s.r; };
function stepRate(k) { const base = 3.12, slow = lerp(1, .90, nightness()), up = 1 + .24 * clamp(G2.energy); const intro = k < 5 ? lerp(.35, 1, k / 5) : 1; return base * slow * up * intro; }
const nightness = () => { const d = mod(G2.tod, 4); return clamp(1 - abs(d - 2) / .9); };
function clock(now) {
  if (!G2.segs.length) { G2.segs.push({ t: now, p: G2.pos0 || -.6, r: 1.3 }); G2.next = Math.ceil(G2.pos0 || 0); }
  let last = G2.segs[G2.segs.length - 1]; if (now - last.t > 1.2) { const p = Math.floor(last.p) + .5; G2.segs = [last = { t: now, p, r: stepRate(p) }]; G2.next = Math.ceil(p); G2.ev.length = 0; }
  for (let g = 0; g < 8; g++) { last = G2.segs[G2.segs.length - 1]; const T = last.t + (G2.next - last.p) / last.r; if (T > now + .13) break; const r = stepRate(G2.next); G2.segs.push({ t: T, p: G2.next, r }); if (G2.segs.length > 12) G2.segs.shift(); beat(G2.next, T, 1 / r); G2.next++; }
}
function beat(k, T, sd) {
  const step = mod(k, STEPS), rot = Math.floor(k / STEPS); if (step === 0 && mod(rot, 4) === 0) Music.key = KEYS[mod(Math.round(G2.tod), 4)];
  Music.backing(step, rot, T, sd, G2.n); const L = G2.items.filter(i => i.mode === 'disc' && i.step === step), dens = 1 / (1 + .030 * G2.n) / (1 + .16 * max(0, L.length - 1));
  for (const it of L) Music.phrase(KINDS[it.k].id, it.lane, step, rot, T, sd, dens, it.x * .085);
  G2.ev.push([T, () => { S2.beat = step % 6 === 0 ? 1 : step % 2 === 0 ? .55 : .2; for (const it of L) if (it.mode === 'disc') perform(it); for (const s of G2.shelf) if (s.it && L.some(q => q.k === s.it.k) && s.it.h > 1.5) { s.it.h = 0; s.it.soft = 1; } if (step === 0) onTurn(rot); for (const v of G2.vis) if (step % 2 === 0 && v.g % 2 === (step / 2) % 2) v.vy = .9 + .5 * G2.energy; }]);
}
/* 針が触れた瞬間の見せ場 */
function perform(it, strong = 1) {
  it.h = 0; it.flash = 1; const c = it.c1, top = KINDS[it.k].top; G2.ring(it.x, it.z, c, strong);
  FX.burst(it.x, .55 + top * .35, it.z, 5 + strong * 3, 1.25, [c, it.c2, ok(.95, .1, 88)], { size: .15, life: .8, g: .9 });
  const p = G2.pins.find(q => q.it === it); if (p) { p.g = 1; const q = Stage.comb[p.tooth]; q.v = 7.5; }
}
G2.rings = []; G2.ring = (a, b, c, s = 1) => { G2.rings.push({ x: a, z: b, c, t: 0, s }); if (G2.rings.length > 30) G2.rings.shift(); };
function onTurn(rot) {
  const nt = nightness(); if (G2.n >= 8 && (nt > .5 || rot % 4 === 0)) { const m = nt > .5 ? 3 : 1; for (let k = 0; k < m; k++) G2.ev.push([NOW() + .3 + k * .55, () => firework()]); }
}
function firework() { const a = rnd() * TAU, r = 1.5 + rnd() * 3.5, X0 = r * cos(a), Z0 = -r * sin(a) * .8 - .5, Y = 2.6 + rnd() * .8, h = rnd() * 360, c = [ok(.80, .16, h), ok(.90, .11, h + 40), ok(.95, .06, 88)]; for (let k = 0; k < 34; k++) { const t = TAU * k / 34, u = (k % 3 - 1) * .5; FX.emit(X0, Y, Z0, cos(t) * 1.9 * sqrt(1 - u * u), u * 1.9, sin(t) * 1.9 * sqrt(1 - u * u), 1.5 + rnd() * .4, .17, c[k % 3], 0, .55, 1.5); } const n = Music.midi(Music.snap(9 + (rnd() * 4 | 0), Music.chord(0, 0), true)); Snd.now('glass', n, .16, X0 * .08); Snd.now('glass', n + 7, .10, X0 * .08, .09); }

/* ---------- 置き物 ---------- */
function mkItem(k, v) { const V = KINDS[k].vars[mod(v, KINDS[k].vars.length)]; return { k, vn: v, c1: V[0], c2: V[1], h: 9, flash: 0, seed: G2.seedN++, mode: 'shelf', x: 0, y: 0, z: 0, lane: 0, step: 0, sc: 1, sq: 0, tx: 0, tz: 0, pin: 0, yaw: 0, op: .3 }; }
const forward = { horse: 1, train: 0, bird: 1 };
function yawFor(it) { const id = KINDS[it.k].id; if (it.mode === 'shelf') return id === 'horse' ? .10 : id === 'bird' ? -.25 : 0; const a = Math.atan2(-it.z, it.x); if (forward[id]) { const dx = sin(a) >= 0 ? 1 : -1, dz = .42 * abs(cos(a)) + .12; return Math.atan2(-dz, dx); } return -.10 * it.x * .6; }
const SEP = [3, 2, 1];
const free = (lane, step, ig) => !G2.items.some(i => i !== ig && i.res && i.lane === lane && min(mod(i.step - step, STEPS), mod(step - i.step, STEPS)) < SEP[lane]);
function nearFree(px, pz, ig, maxD = 99) { let b = null, bd = maxD; for (let l = 0; l < 3; l++) for (let s = 0; s < STEPS; s++) { const [a, c] = slotPos(l, s), d = Math.hypot(a - px, c - pz); if (d < bd && free(l, s, ig)) { bd = d; b = { lane: l, step: s, x: a, z: c }; } } return b; }
/* タップだけでも曲になるよう、拍と広がりを見て場所を選ぶ */
function autoSlot(k) {
  let b = null, bs = -1e9; const id = KINDS[k].id, pl = { horse: [0, 1.2, .6], flower: [0, .5, 1.1], train: [-.6, .9, 1.1], ferris: [-.8, .8, 1.0], dancer: [.7, 1, .5], cup: [.2, 1, .8], bird: [0, .5, 1.1], balloon: [.5, .7, .6], tower: [1.2, .5, .3], swing: [-.2, 1, .8] }[id];
  for (let l = 0; l < 3; l++) for (let s = 0; s < STEPS; s++) { if (!free(l, s)) continue; const [a, c] = slotPos(l, s); let d = 9; for (const i of G2.items) if (i.res) { const q = LANE_R[i.lane], [e, f] = slotPos(i.lane, i.step); d = min(d, Math.hypot(e - a, f - c)); if (i.k === k) d = min(d, Math.hypot(e - a, f - c) * .75); } let sc = pl[l] * 1.3 + min(d, 3.2) * 1.0 + (s % 6 === 0 ? .5 : s % 2 === 0 ? .35 : -.25) + rnd() * .9 - (l === 0 && (s < 3 || s > 21) ? 1.4 : 0) - (G2.items.some(i => i.res && i.step === s) ? .5 : 0); if (sc > bs) { bs = sc; b = { lane: l, step: s, x: a, z: c }; } }
  return b;
}
/* 連打されても必ず次が出る */
function spawn(s) { if (s.it) return; s.it = mkItem(s.k, s.v); Object.assign(s.it, { mode: 'shelf', x: s.x, z: s.z, y: SHELF.y + .07 }); s.rise = -1.2; s.v_rise = 0; s.it.pin = G2.T * 1.5 + s.k; }
function refill(s) { s.v++; s.it = null; s.wait = .32; }
function flyTo(it, sl) { if (!sl) { let v = null, bd = 99; for (const i of G2.items) if (i.mode === 'disc') { const d = Math.hypot(i.x - it.x, i.z - it.z); if (d < bd) { bd = d; v = i; } } if (!v) return; sl = { lane: v.lane, step: v.step, x: v.x, z: v.z }; goHome(v); } Object.assign(it, { mode: 'fly', res: true, lane: sl.lane, step: sl.step, f: 0, x0: it.x, y0: it.y, z0: it.z, x1: sl.x, z1: sl.z, dur: .30 + min(.40, Math.hypot(sl.x - it.x, sl.z - it.z) * .045) }); if (!G2.items.includes(it)) G2.items.push(it); }
function goHome(it) { const s = G2.shelf[it.k]; Object.assign(it, { mode: 'home', res: false, f: 0, x0: it.x, y0: it.y, z0: it.z, x1: s.x, z1: s.z, dur: .5 }); refreshPins(); Snd.now('harp', Music.midi(4), .4, 0); Snd.now('harp', Music.midi(0), .35, 0, .09); }
function land(it) {
  it.mode = 'disc'; [it.x, it.z] = slotPos(it.lane, it.step); it.y = 0; it.v_sq = -5.5; it.tx = it.tz = 0; perform(it, 2); const rot = Math.floor(posAt(NOW()) / STEPS); Snd.now('wood', 60, .42, it.x * .08); Music.phrase(KINDS[it.k].id, it.lane, it.step, rot, NOW() + .02, 1 / stepRate(9), .85, it.x * .085);
  FX.burst(it.x, .15, it.z, 14, 1.9, [it.c1, ok(.93, .11, 85)], { size: .16, life: .6, up: .3, g: 2.2, dr: 2.4 }); refreshPins(); grow(); save();
}
function refreshPins() {
  G2.pins.length = 0; const used = {}; for (const it of G2.items) if (it.mode === 'disc' || it.mode === 'fly') { let t = it.lane * 6 + mod(it.step * 5 + it.k, 6); const key = it.step + ':'; while (used[key + t]) t = (t + 1) % 18; used[key + t] = 1; G2.pins.push({ it, tooth: t, a: Stage.pinA[it.step], c: it.c1, g: 0 }); }
  G2.n = G2.items.filter(i => i.res).length;
}
/* にぎやかになっていく：電球、お客さん、塔 */
function grow(quiet) {
  G2.n = G2.items.filter(i => i.res).length; const want = min(30, Math.floor(G2.n * .8) + (G2.n > 0 ? 1 : 0));
  while (G2.vis.length < want) { const k = G2.vis.length, inner = k % 3 === 2, cnt = inner ? 10 : 20, idx = inner ? (k - 2) / 3 : k - Math.floor((k + 1) / 3), a = TAU * mod(idx * (inner ? 3 : 7), cnt) / cnt; const h = [12, 235, 300, 90, 165, 45, 265, 350, 200, 130][k % 10]; G2.vis.push({ inner, a: a + (inner ? .12 : TAU / 40), g: k, s: quiet ? 1 : 0, y: quiet ? 0 : 1.6, vy: 0, c1: ok(.68 + .10 * ((k * 7) % 3) / 2, .15, h), c2: ok(.88, .10, h + 120), hat: k % 4, tw: 0, d: quiet ? 0 : .25 + rnd() * .3 }); if (!quiet) { const m = Music.midi(Music.snap(7 + k % 5, 0, true)); Snd.now('chirp', m, .22, 0, .5); Snd.now('chirp', m + 4, .20, 0, .64); } }
  let t = 0; TIERS.forEach((q, i) => { if (G2.n >= q) t = i; }); if (t > G2.tierN) { if (!quiet) { for (let k = 0; k < 9; k++) Snd.now(k % 2 ? 'tine' : 'glass', Music.midi(Music.snap(k * 2 - 2, 0, true)), .42 - k * .02, (k - 4) * .08, .15 + k * .075, .5); G2.ev.push([NOW() + .5, () => { FX.burst(0, 1.9, 0, 46, 3.2, [ok(.95, .1, 88), COL.pink, COL.sky, COL.mint, COL.lilac], { size: .2, life: 1.5, g: 1.0, dr: 1.3 }); G2.ring(0, 0, ok(.93, .11, 80), 5); }]); } G2.tierN = t; }
}
function wind(p = 1) { G2.energy = min(1.25, G2.energy + .30 * p); S2.keyV += 9 * p; S2.keyHopV = 2.2; for (let k = 0; k < 4; k++) Snd.now('tick', 60, 1.5, .4, k * .055, .15); Snd.now('harp', Music.midi(Music.snap(Math.round(G2.energy * 7), 0, true)), .5, .4); const w = Stage.keyW; FX.burst(w.x, .9, w.z, 12, 1.8, [ok(.93, .12, 85), COL.pink], { size: .17, life: .7 }); }
function nextSky() { G2.todT = Math.floor(G2.todT ?? G2.tod) + 1 + .02; for (let k = 0; k < 6; k++) Snd.now('glass', Music.midi(Music.snap(4 + k * 2, 0, true)), .30, .3, k * .07, .55); const d = Stage.skyW; FX.burst(d.x, .5, d.z, 16, 1.8, [ok(.93, .11, 90), COL.sky, COL.lilac], { size: .17, life: .9 }); }

/* ---------- 保存 ---------- */
const KEY = 'o19-neji-park-v1';
function save() { try { localStorage.setItem(KEY, JSON.stringify({ i: G2.items.filter(i => i.res).map(i => [KINDS[i.k].id, i.lane, i.step, i.vn]), t: mod(G2.tod, 4), v: G2.shelf.map(s => s.v) })); } catch (e) { } }
function load() {
  let d = null; try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) { } const L = d && Array.isArray(d.i) && d.i.length ? d.i : [['horse', 1, 3, 0], ['flower', 2, 8, 0], ['train', 2, 14, 0]]; // 最初から三つだけ置いてあり、すぐに核の動きが見える
  if (d) { if (d.t >= 0) G2.tod = d.t; if (Array.isArray(d.v)) d.v.forEach((v, i) => { if (G2.shelf[i]) G2.shelf[i].v = v | 0; }); }
  for (const [id, l, s, v] of L) { const k = KI[id]; if (k === undefined || !(l >= 0 && l < 3) || !(s >= 0 && s < STEPS) || !free(l, s)) continue; const it = mkItem(k, v | 0); it.mode = 'disc'; it.res = true; it.lane = l; it.step = s;[it.x, it.z] = slotPos(l, s); it.sc = 0; it.wait = .15 + G2.items.length * .12; G2.items.push(it); }
}

/* ---------- 指 ---------- */
const V3 = new (class { constructor() { this.v = null; } })();
const ray = { o: null, d: null };
function toPlane(px, py, y = 0) { const v = new THREE.Vector3(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, .5).unproject(camera).sub(camera.position); const t = (y - camera.position.y) / v.y; return [camera.position.x + v.x * t, camera.position.z + v.z * t]; }
function toScreen(a, b, c) { const v = new THREE.Vector3(a, b, c).project(camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }
function pick(px, py) {
  const u = innerHeight / 1024; let best = null, bd = 1e9; const tryAt = (o, a, b, c, r, w = 1) => { const [sx, sy] = toScreen(a, b, c), d = Math.hypot(sx - px, (sy - py) * .82) * w; if (d < r * u && d < bd) { bd = d; best = o; } };
  const sy = toScreen(0, SHELF.y, SHELF.z - .95)[1]; if (py > sy - 34 * u) { for (const s of G2.shelf) tryAt({ t: 'shelf', s }, s.x, SHELF.y + .55, s.z, 125); if (best) return best; }
  for (const it of G2.items) if (it.mode === 'disc') tryAt({ t: 'item', it }, it.x, KINDS[it.k].top * .42, it.z, 62);
  const w = Stage.keyW, d = Stage.skyW; tryAt({ t: 'key' }, w.x, .7, w.z, 125, .9); tryAt({ t: 'sky' }, d.x, .2, d.z, 120, .9); tryAt({ t: 'hub' }, 0, .7, 0, 62); const C = Stage.cyl; tryAt({ t: 'comb' }, C.x0 - C.len / 2, .6, Stage.combZ - .3, 112, .95); if (best) return best; for (const v of G2.vis) if (v.w) tryAt({ t: 'vis', v }, v.w[0], .45, v.w[1], 40); if (best) return best;
  const [a, b] = toPlane(px, py, .02); return { t: 'floor', x: a, z: b };
}
function down(e) {
  e.preventDefault(); Snd.start(); G2.idle = 0; G2.everTouched = true; if (G2.ptr.size > 3) return; const o = pick(e.clientX, e.clientY), p = { o, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, moved: false, t: NOW() }; G2.ptr.set(e.pointerId, p); try { cv.setPointerCapture(e.pointerId); } catch (_) { }
  if (o.t === 'shelf') { spawn(o.s); const it = o.s.it; it.v_sq = 4; it.h = 0; Snd.sync(NOW()); Music.phrase(KINDS[it.k].id, 1, 0, 0, NOW() + .01, .3, .7, it.x * .05); }
  else if (o.t === 'item') { o.it.v_sq = -4; }
  else if (o.t === 'key') { wind(1); p.a = Math.atan2(e.clientY - toScreen(Stage.keyW.x, .6, Stage.keyW.z)[1], e.clientX - toScreen(Stage.keyW.x, .6, Stage.keyW.z)[0]); }
  else if (o.t === 'sky') nextSky();
  else if (o.t === 'comb') { const c = Stage.cyl; for (let k = 0; k < 18; k++) { Snd.now('tine', Music.midi(Music.snap(k - 3, Music.chord(G2.next % STEPS, Math.floor(G2.next / STEPS)), true)), .34, -.45, k * .045, .5); G2.ev.push([NOW() + k * .045, () => { Stage.comb[17 - k].v = 8; FX.emit(c.x0 - .08 - (17.5 - k) * (c.len - .16) / 18, c.y + .15, c.z + .55, 0, .9, .2, .7, .16, ok(.86, .14, k * 20)); }]); } }
  else if (o.t === 'vis') { const v = o.v; v.vy = 3; const m = Music.midi(Music.snap(7 + v.g % 5, 0, true)); Snd.now('chirp', m, .5, v.w[0] * .08); Snd.now('chirp', m + 5, .42, v.w[0] * .08, .13); FX.burst(v.w[0], .6, v.w[1], 6, 1.2, [v.c1, COL.pink], { size: .14, life: .7 }); }
  else if (o.t === 'hub') { S2.beat = 1.5; for (let k = 0; k < 5; k++) Snd.now('tine', Music.midi(Music.snap(k * 2 + 2, 0, true)), .4, 0, k * .08, .5); FX.burst(0, 1.4, 0, 22, 2.6, [ok(.95, .1, 88), COL.pink, COL.sky], { size: .18, life: 1 }); }
  else touchFloor(p, o.x, o.z);
}
/* 何もない床は、なぞると鳴る木琴になる */
function touchFloor(p, a, b) { const r = Math.hypot(a, b); if (r < 1.3 || r > 6.3) { if (r < 9) { G2.ring(a, b, ok(.9, .1, 85), .6); FX.burst(a, .25, b, 4, 1, ok(.93, .1, 85), { size: .13, life: .5 }); Snd.now('tick', 60, 1.2, a * .08); } p.sl = -1; return; } let l = 0; for (let k = 1; k < 3; k++) if (abs(LANE_R[k] - r) < abs(LANE_R[l] - r)) l = k; const s = mod(Math.round((HPI - Math.atan2(-b, a)) / STEP_A), STEPS), id = l * STEPS + s; if (p.sl === id) return; p.sl = id; const [q, w] = slotPos(l, s), c = ok(.80, .15, Music.hue(l, s)), rot = Math.floor(posAt(NOW()) / STEPS); G2.ring(q, w, c, .8); G2.studG[id] = 1; FX.burst(q, .15, w, 4, .9, c, { size: .13, life: .6 }); Snd.now('tine', Music.midi(Music.deg(l, s, rot)) + (l === 2 ? 0 : 0), .5, q * .08); }
function move(e) {
  const p = G2.ptr.get(e.pointerId); if (!p) return; e.preventDefault(); G2.idle = 0; const dx = e.clientX - p.x0, dy = e.clientY - p.y0, px = p.x, py = p.y; p.x = e.clientX; p.y = e.clientY; const far = Math.hypot(dx, dy); if (far > 13) p.moved = true;
  const o = p.o; if (o.t === 'floor') { const [a, b] = toPlane(p.x, p.y, .02); touchFloor(p, a, b); }
  else if (o.t === 'key') { const [cx, cy] = toScreen(Stage.keyW.x, .6, Stage.keyW.z), a = Math.atan2(p.y - cy, p.x - cx); let d = mod(a - p.a + PI, TAU) - PI; p.a = a; S2.key -= d; p.acc = (p.acc || 0) + abs(d); if (p.acc > .5) { p.acc = 0; G2.energy = min(1.25, G2.energy + .06); Snd.now('tick', 60, 1.6, .4, 0, .15); } }
  else if (p.moved && !p.it && (o.t === 'shelf' || o.t === 'item')) { const it = o.t === 'shelf' ? o.s.it : o.it; if (!it || (it.mode !== 'shelf' && it.mode !== 'disc')) { p.o = { t: 'none' }; return; } p.it = it; p.from = o.t; if (o.t === 'shelf') refill(o.s); it.mode = 'drag'; it.res = false; it.p = p; if (!G2.items.includes(it)) G2.items.push(it); refreshPins(); Snd.now('harp', Music.midi(7), .3); }
}
function up(e) {
  Snd.start(); const p = G2.ptr.get(e.pointerId); if (!p) return; G2.ptr.delete(e.pointerId); const o = p.o; if (p.it) { const it = p.it; it.p = null; const sy = toScreen(0, SHELF.y, SHELF.z - 1.05)[1]; if (p.y > sy && (p.from === 'item' || p.out)) { goHome(it); save(); } else { const tg = p.out ? (p.tg && free(p.tg.lane, p.tg.step, it) ? p.tg : nearFree(it.x, it.z, it)) : autoSlot(it.k); flyTo(it, tg); refreshPins(); } G2.target = null; return; }
  if (o.t === 'shelf' && o.s.it && o.s.it.mode === 'shelf') { const it = o.s.it; refill(o.s); flyTo(it, autoSlot(it.k)); refreshPins(); }
  else if (o.t === 'item' && o.it.mode === 'disc') { perform(o.it, 2); Music.phrase(KINDS[o.it.k].id, o.it.lane, o.it.step, Math.floor(posAt(NOW()) / STEPS), NOW() + .01, .28, .8, o.it.x * .085); }
}

/* ---------- 空：昼 → 夕 → 夜 → 朝 ---------- */
const SKY = [
  { key: ok(.97, .035, 85), ki: 2.5, hs: ok(.86, .05, 235), hg: ok(.60, .06, 45), hi: .55, env: .80, lamp: .10, hub: .5, nd: .85, nc: ok(.93, .10, 85), ex: 1.00, nt: .0 },
  { key: ok(.84, .13, 50), ki: 2.2, hs: ok(.66, .10, 330), hg: ok(.50, .08, 40), hi: .50, env: .60, lamp: .75, hub: 1.3, nd: 1.3, nc: ok(.90, .12, 70), ex: 1.02, nt: .35 },
  { key: ok(.72, .09, 262), ki: .72, hs: ok(.48, .13, 275), hg: ok(.36, .08, 320), hi: .50, env: .27, lamp: 1.9, hub: 2.6, nd: 2.1, nc: ok(.93, .09, 90), ex: 1.12, nt: 1 },
  { key: ok(.90, .07, 20), ki: 2.0, hs: ok(.80, .07, 300), hg: ok(.58, .07, 60), hi: .55, env: .64, lamp: .40, hub: .9, nd: 1.1, nc: ok(.93, .09, 60), ex: 1.02, nt: .2 }];
SKY.forEach(s => { for (const k of ['key', 'hs', 'hg', 'nc']) s[k] = s[k].map(v => v); });
function sky() {
  const d = mod(G2.tod, 4), a = Math.floor(d), t = sstep(.25, .95, d - a), A = SKY[a], C = SKY[(a + 1) % 4], L = k => lerp(A[k], C[k], t), K = (k, o) => o.setRGB(lerp(A[k][0], C[k][0], t), lerp(A[k][1], C[k][1], t), lerp(A[k][2], C[k][2], t), THREE.LinearSRGBColorSpace);
  K('key', sunL.color); sunL.intensity = L('ki'); K('hs', hemi.color); K('hg', hemi.groundColor); hemi.intensity = L('hi'); scene.environmentIntensity = L('env'); const lit = min(1, .25 + G2.n / 26); U.uLampI.value = L('lamp') * lit * .62 * (1 + .06 * S2.beat); S2.hub = L('hub') * (1 + .25 * S2.beat); U.uHubI.value = S2.hub * .55; U.uNI.value = L('nd') * (1 + .20 * S2.beat) * (1 + .25 * clamp(G2.energy)); K('nc', U.uNC.value); Post.comp.uniforms.exposure.value = L('ex'); Post.comp.uniforms.night.value = L('nt'); S2.lampG = L('lamp');
}

/* ---------- 毎フレーム ---------- */
function update(now, dt) {
  G2.T += dt; S2.T = G2.T; G2.idle += dt; Snd.sync(now); clock(now); while (G2.ev.length) { let k = -1; for (let i = 0; i < G2.ev.length; i++) if (G2.ev[i][0] <= now) { k = i; break; } if (k < 0) break; G2.ev.splice(k, 1)[0][1](); }
  const pos = posAt(now), phi = HPI - pos * STEP_A; G2.phi = phi; Train.calc(phi); U.uNd.value = mod(phi, TAU); U.uT.value = G2.T % 1000; S2.beat *= exp(-dt * 5.5);
  if (G2.todT !== undefined) { G2.tod += clamp((G2.todT - G2.tod) * 2.2, 0, 1.6) * dt; if (G2.todT - G2.tod < .02) { G2.todT = undefined; } } else G2.tod += dt * 4 / G2.dayLen; S2.skyA = G2.tod * HPI;
  G2.energy = max(.12, G2.energy - dt * .0125); S2.keyV *= exp(-dt * 3.2); S2.key += -S2.keyV * dt + dt * .10 * (.4 + G2.energy); spr(S2, 'keyHop', 0, 160, 12, dt); if (S2.keyHopV) { S2.v_keyHop = S2.keyHopV; S2.keyHopV = 0; }
  if (G2.energy < .22) { G2.keyT = (G2.keyT ?? 1) - dt; if (G2.keyT < 0) { G2.keyT = 5.5; S2.keyHopV = 1.7; S2.keyV += 1.2; const w = Stage.keyW; FX.burst(w.x, 1.1, w.z, 7, 1.0, [COL.pink, ok(.94, .11, 88)], { size: .16, life: .9, g: .2 }); } } // ゆるんできたら、ねじが小さく跳ねて誘う
  for (let k = 1; k < 6; k++) spr(S2.tier, k, G2.tierN >= k ? 1 : 0, 26, 6.2, dt); Stage.comber(dt); for (const p of G2.pins) p.g *= exp(-dt * 4);
  /* 棚 */
  for (const s of G2.shelf) { if (!s.it) { s.wait -= dt; if (s.wait <= 0) spawn(s); } spr(s, 'rise', 0, 60, 8.5, dt); if (s.it && s.it.mode === 'shelf') { s.it.y = SHELF.y + .07 + s.rise; s.it.pin += dt * 1.6; } }
  G2.target = null; const all = G2.items.concat(G2.shelf.map(s => s.it).filter(Boolean));
  for (const it of all) {
    it.h += dt; it.flash *= exp(-dt * 3.0); if (it.wait > 0) { it.wait -= dt; if (it.wait <= 0) { it.v_sc = 3; G2.ring(it.x, it.z, it.c1, 1); } } const want = it.wait > 0 ? 0 : it.mode === 'drag' ? 1.12 : it.mode === 'shelf' ? .98 : it.mode === 'home' ? lerp(1, .5, clamp(it.f)) : 1; spr(it, 'sc', want, 130, 13, dt); spr(it, 'sq', 0, 210, 10, dt); it.sq = clamp(it.sq, -.45, .45);
    if (it.mode === 'disc') it.pin = Train.pinion(it.lane, it.step);
    else if (it.mode === 'drag' && it.p) {
      const p = it.p, u = innerHeight / 1024, [a, b] = toPlane(p.x, p.y - 44 * u, .75), ox = it.x, oz = it.z, f = 1 - exp(-dt * 22); it.x += (a - it.x) * f; it.z += (b - it.z) * f; it.y += (.75 - it.y) * f; const vx = (it.x - ox) / max(dt, .004), vz = (it.z - oz) / max(dt, .004); spr(it, 'tx', clamp(-vx * .06, -.5, .5), 90, 9, dt); spr(it, 'tz', clamp(vz * .06, -.5, .5), 90, 9, dt); it.pin += dt * 3; const sy = toScreen(0, SHELF.y, SHELF.z - 1.05)[1]; if (p.y < sy) p.out = true;
      if (p.y < sy || p.from === 'item' && p.y < sy) { const g = nearFree(it.x, it.z, it); if (g) { if (!p.tg || p.tg.lane !== g.lane || p.tg.step !== g.step) { p.tg = g; const rot = Math.floor(pos / STEPS), n = Music.midi(Music.deg(g.lane, g.step, rot)); Snd.now({ horse: 'marimba', flower: 'glass', train: 'whistle', ferris: 'tine', dancer: 'bow', cup: 'harp', bird: 'chirp', balloon: 'glass', tower: 'bell', swing: 'harp' }[KINDS[it.k].id], KINDS[it.k].id === 'tower' ? n - 12 : n, .34, g.x * .08); } G2.target = g; G2.tgIt = it; } } else p.tg = null;
      if (rnd() < dt * 14) FX.emit(it.x + (rnd() - .5) * .6, it.y + .3 + rnd() * .5, it.z + (rnd() - .5) * .4, 0, .1, 0, .7, .13, it.c1);
    } else if (it.mode === 'fly' || it.mode === 'home') { it.f += dt / it.dur; const f = clamp(it.f), e = f * f * (3 - 2 * f); it.x = lerp(it.x0, it.x1, e); it.z = lerp(it.z0, it.z1, e); const y1 = it.mode === 'fly' ? 0 : SHELF.y; it.y = lerp(it.y0, y1, e) + sin(PI * f) * (it.mode === 'fly' ? 1.5 : 1.1) * (it.y0 > .5 ? .35 : 1); it.tx *= .9; it.tz *= .9; it.pin += dt * 8; if (it.f >= 1) { if (it.mode === 'fly') land(it); else { it.dead = true; FX.burst(it.x, .3, it.z, 10, 1.4, [it.c1, it.c2], { size: .15, life: .6 }); } } }
    it.dt = dt; KINDS[it.k].drive(it, dt); if (KINDS[it.k].id === 'train' && it.puff > 1 && it.fun && it.mode !== 'home') { it.puff = 0; if (it.h < 1.9 || rnd() < .5) FX.emit(it.fun[0], it.fun[1], it.fun[2], (rnd() - .5) * .25, .75, (rnd() - .5) * .25, 1.0, it.h < 1.9 ? .30 : .20, ok(.96, .02, 60), 1, -.05, 1.6); } const ty = yawFor(it); it.yaw += (mod(ty - it.yaw + PI, TAU) - PI) * (1 - exp(-dt * 9));
  }
  if (G2.items.some(i => i.dead)) G2.items = G2.items.filter(i => !i.dead);
  /* お客さん */
  for (const v of G2.vis) { if (v.d > 0) { v.d -= dt; if (v.d > 0) continue; } v.s = min(1, v.s + dt * 3); v.vy -= dt * 9; v.y += v.vy * dt; if (v.y < 0) { v.y = 0; v.vy = 0; } }
  /* 遊び方の手引き：棚の物が跳ね、光の粒が置き場所まで飛んでみせる */
  G2.hopT -= dt; if (G2.hopT < 0) { G2.hopT = G2.idle > 6 ? 1.6 : 5; const s = G2.shelf[rnd() * 10 | 0]; if (s && s.it && G2.idle > 2.5) { s.v_rise = 4.2; s.it.h = 0; } }
  G2.hintT -= dt; if (G2.hintT < 0) { G2.hintT = 7.5; if (G2.idle > 6 && G2.n < 24) { const s = G2.shelf[rnd() * 10 | 0], g = autoSlot(s.k); if (g) { G2.hint = { t: 0, x0: s.x, z0: s.z, g, c: s.it ? s.it.c1 : COL.pink }; s.v_rise = 5; } } }
  if (G2.hint) { const h = G2.hint; h.t += dt / 1.5; const e = sstep(0, 1, h.t); FX.emit(lerp(h.x0, h.g.x, e) + (rnd() - .5) * .1, lerp(.4, .12, e) + 1.7 * sin(PI * e), lerp(h.z0, h.g.z, e) + (rnd() - .5) * .1, (rnd() - .5) * .2, -.1, (rnd() - .5) * .2, .9, .24, rnd() < .4 ? ok(.96, .08, 90) : h.c); if (h.t >= 1) { G2.ring(h.g.x, h.g.z, h.c, 1.2); G2.hint = null; } }
  { const a = U.uNd.value; if (rnd() < dt * 26) FX.emit(5.95 * cos(a) + (rnd() - .5) * .15, .74, -5.95 * sin(a) + (rnd() - .5) * .15, (rnd() - .5) * .3, .15 + rnd() * .3, (rnd() - .5) * .3, .8, .15, rnd() < .5 ? ok(.95, .1, 88) : ok(.85, .13, rnd() * 360), 0, .3); }
  if (nightness() > .4 && rnd() < dt * 3) { const a = rnd() * TAU, r = 2 + rnd() * 5; FX.emit(r * cos(a), .6 + rnd() * 1.2, r * sin(a), .1, .06, .05, 2.4, .10, ok(.92, .12, 100), 0, -.02, .2); }
  FX.step(dt); for (const r of G2.rings) r.t += dt; G2.rings = G2.rings.filter(r => r.t < .9); for (let k = 0; k < 72; k++) G2.studG[k] *= exp(-dt * 3.5); sky();
}
function drawAll() {
  G2.fr = (G2.fr || 0) + 1; if (G2.manual || G2.n < 14 || G2.fr & 1) renderer.shadowMap.needsUpdate = true; // 混んできたら影は一コマおき
  Stage.draw(x, S2); const pos = posAt(G2.now), W1 = WHITE;
  const each = it => { if (it.sc < .01) return; const s = it.sc, q = it.sq; x.id().t(it.x, it.y, it.z); if (it.tx || it.tz) x.rz(it.tx || 0).rx(it.tz || 0); x.s(s * (1 - q * .4), s * (1 + q), s * (1 - q * .4)); x.push().ry(it.pin); put('pinion', x, it); x.pop(); put('puck', x, it); if (it.mode === 'disc' || it.mode === 'drag' || it.mode === 'fly') { x.push(); const m = x.m, y = it.y; x.pop(); const o = x.m.slice(); x.id().t(it.x, .012, it.z).s(.78 + y * .25); Parts.shade.put(x.m, W1, W1, .62 / (1 + y * 1.6)); x.m.set(o); } x.ry(it.yaw); KINDS[it.k].pose(x, it); };
  for (const it of G2.items) each(it); for (const s of G2.shelf) { x.id().t(s.x, SHELF.y, s.z); Parts.pad.put(x.m, s.c, W1, 0, 0, s.it ? s.it.flash : 0); if (s.it && s.rise > -1.6) each(s.it); }
  /* 鋲と、置ける場所のしるし */
  const drag = [...G2.ptr.values()].some(p => p.it && p.out), n = mod(pos, STEPS); G2.markA = lerp(G2.markA || 0, drag ? 1 : 0, .16);
  for (let l = 0; l < 3; l++) for (let s = 0; s < STEPS; s++) { const id = l * STEPS + s, fr = free(l, s, G2.tgIt && G2.target ? G2.tgIt : null); if (!free(l, s) && !fr) continue; const [a, c] = G2.slots[id], be = mod(n - s, STEPS), g = exp(-be * 1.2) * .9 + G2.studG[id] * 1.6, big = s % 6 === 0 ? 1.25 : s % 2 === 0 ? 1 : .78; x.id().t(a, .004 + G2.studG[id] * .05, c).s(big); Parts.stud.put(x.m, G2.slotC[id], W1, g + G2.markA * (.5 + .4 * sin(G2.T * 5 - s * .5))); }
  if (G2.markA > .02) for (let l = 0; l < 3; l++) for (let s = 0; s < STEPS; s++) { if (!free(l, s, G2.tgIt)) continue; const id = l * STEPS + s, [a, c] = G2.slots[id], t = G2.target && G2.target.lane === l && G2.target.step === s; x.id().t(a, .06, c).s(t ? 1.12 + .06 * sin(G2.T * 9) : .30 + .03 * sin(G2.T * 5 - s)); Parts.mark.put(x.m, G2.slotC[id], W1, (t ? 1.0 : .30) * G2.markA); if (t) { x.id().t(a, .03, c).s(1.35); Parts.pool.put(x.m, G2.slotC[id], W1, .8 * G2.markA, 0); } }
  for (const r of G2.rings) { const t = r.t / .9; x.id().t(r.x, .035, r.z).s(1.5 * min(r.s, 2) * (r.s > 3 ? 2.4 : 1)); Parts.pool.put(x.m, r.c, W1, (1 - t) * (1 - t) * .55, 1, .15 + t * .8); if (r.s <= 3) { x.s(.8); Parts.pool.put(x.m, r.c, W1, (1 - t) * (1 - t) * .55, 0); } }
  /* 縁の電球（置いた数だけ灯る）とお客さん */
  const lit = min(40, Math.round(G2.n * 1.35)); for (let k = 0; k < 40; k++) { const a = TAU * k / 40, o = mod(k * 7, 40) < lit, tw = .72 + .28 * sin(G2.T * 3 + k * 2.4); x.id().ry(Train.out + a).t(6.38, 0, 0); Parts.lamp.put(x.m, W1, W1, o ? (.34 + S2.lampG * .75) * tw + S2.beat * .25 * (k % 2) : .03); if (o) { const q = Train.out + a; x.id().t(6.30 * cos(q), .166, -6.30 * sin(q)).s(.62); Parts.pool.put(x.m, WARM, W1, S2.lampG * .20 * tw, 0); } }
  if (S2.lampG > .3) { for (const it of G2.items) if (it.mode === 'disc' && it.g > .15) { x.id().t(it.x, .03, it.z).s(1.05); Parts.pool.put(x.m, WARM, W1, (S2.lampG - .3) * .16 * (.5 + it.g), 0); } x.id().t(0, .03, 0).s(3.1); Parts.pool.put(x.m, WARM, W1, S2.lampG * .16, 0); }
  for (const v of G2.vis) { if (v.d > 0 || v.s <= 0) continue; const R = v.inner ? 4.25 : 5.93, th = v.inner ? Train.r2 : Train.out; x.id().ry(th + v.a).t(R, (v.inner ? .150 : .157) + v.y, 0); const wa = th + v.a; v.w = [R * cos(wa), -R * sin(wa)]; x.ry(-wa + (v.inner ? 0 : .25) * cos(wa)); const sq = v.y > .01 ? 1.06 : 1 - .04 * S2.beat; x.rz(.10 * sin(G2.T * 2.2 + v.g)).s(1.02 * v.s / sqrt(sq), 1.02 * v.s * sq, 1.02 * v.s / sqrt(sq)); Parts.peg.put(x.m, v.c1, v.c2, 0); Parts['hat' + v.hat].put(x.m, v.c1, v.c2, 0); }
  for (const k in Parts) Parts[k].flush();
}

/* ---------- 画角：盤と棚がどんな横長の画面でも収まるように ---------- */
function fit() {
  const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.fov = 27; camera.updateProjectionMatrix(); const el = 45 * PI / 180; let D = 24, cz = .9; const P = [[-7.0, .1, 0], [7.0, .1, 0], [0, 1.3, -6.5], [-6.0, 1.7, -6.6], [7.0, .2, 5.4], [-7.6, .1, 4.4], [-6.25, SHELF.y, SHELF.z], [6.25, SHELF.y, SHELF.z], [0, SHELF.y - .1, SHELF.z + .78]];
  for (let k = 0; k < 40; k++) { camera.position.set(0, D * sin(el), cz + D * cos(el)); camera.lookAt(0, 0, cz); camera.updateMatrixWorld(); let x1 = 0, y0 = 9, y1 = -9; for (const p of P) { const v = new THREE.Vector3(...p).project(camera); x1 = max(x1, abs(v.x)); y0 = min(y0, v.y); y1 = max(y1, v.y); } cz -= (y0 + y1) / 2 * D * .30; const m = max(x1 / .985, (y1 - y0) / 2 / .992); D *= lerp(1, m, .8); }
  camBase = { D, cz, el }; renderer.setPixelRatio(1); renderer.setSize(w, h, false); setRes();
}
function setRes() { const w = Math.round(innerWidth * DPR), h = Math.round(innerHeight * DPR); renderer.setSize(w, h, false); Post.size(w, h); FX.m.uniforms.sc.value = h / (2 * Math.tan(camera.fov * PI / 360)); }
function sway() { const c = camBase, a = .016 * sin(G2.T * .21), e = c.el + .010 * sin(G2.T * .17 + 1); camera.position.set(c.D * cos(e) * sin(a), c.D * sin(e), c.cz + c.D * cos(e) * cos(a)); camera.lookAt(0, 0, c.cz); camera.updateMatrixWorld(); }
/* 端末の速さに合わせて解像度を調整 */
const Perf = { a: 16, t: 0, cool: 3, maxD: 1.75, tick(ms, dt) { if (G2.manual || ms > 1500) return; this.a += (min(ms, 100) - this.a) * .05; this.cool -= dt; if (this.cool > 0) return; if (this.a > 21 && DPR > .85) { DPR = max(.85, DPR * .88); this.maxD = DPR; setRes(); this.cool = 3; } else if (this.a < 14.5 && DPR < min(this.maxD, devicePixelRatio || 1)) { DPR = min(this.maxD, devicePixelRatio, DPR * 1.08); setRes(); this.cool = 4; } } };

/* ---------- 起動 ---------- */
const cv = document.getElementById('c');
function frame(ms) {
  if (!G2.manual) requestAnimationFrame(frame); const now = NOW(), raw = now - (G2.now || now), dt = min(raw, .1); G2.now = now; if (document.hidden) return; update(now, dt); sway(); drawAll(); renderer.info.reset(); Post.render(scene, camera); Perf.tick(raw * 1000, dt); Snd.idle(2.5);
}
async function boot() {
  renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance', stencil: false }); renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.shadowMap.autoUpdate = false; renderer.autoClear = true; renderer.setClearColor(col3(ok(.18, .03, 300)), 1); renderer.info.autoReset = false;
  scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(27, 4 / 3, 4, 60); const rest = () => new Promise(r => setTimeout(r, 0)); await rest();
  scene.environment = makeEnv(renderer); hemi = new THREE.HemisphereLight(0xffffff, 0xffffff, .5); scene.add(hemi); sunL = new THREE.DirectionalLight(0xffffff, 2.5); sunL.position.set(-8.5, 17, 5.5); sunL.target.position.set(0, 0, .6); scene.add(sunL, sunL.target); sunL.castShadow = true; const sc = sunL.shadow; sc.mapSize.set(2048, 2048); Object.assign(sc.camera, { left: -11, right: 11, top: 10.5, bottom: -10.5, near: 4, far: 36 }); sc.bias = -.0006; sc.normalBias = .022; sc.radius = 2.4;
  await rest(); for (const f of KIND_BUILD) { f(); await rest(); } Train.calc(HPI); Stage.build(scene); Stage.pinA = []; for (let s = 0; s < STEPS; s++) Stage.pinA.push(Stage.pinAng(s)); await rest();
  for (const k in Parts) scene.add(Parts[k].mesh); FX.init(scene); Post.init(renderer);
  G2.slots = []; G2.slotC = []; G2.studG = new Float32Array(72); for (let l = 0; l < 3; l++) for (let s = 0; s < STEPS; s++) { G2.slots.push(slotPos(l, s)); G2.slotC.push(ok(.74, .17, Music.hue(l, s))); }
  const padC = [COL.pink, COL.mint, COL.sky, COL.yellow, COL.lilac]; KINDS.forEach((k, i) => G2.shelf.push({ k: i, v: 1, x: (i - 4.5) * SHELF.dx, z: SHELF.z, it: null, wait: .12 + i * .06, rise: -1.7, c: padC[i % 5] })); load(); refreshPins(); grow(true); G2.tierN = 0; { let t = 0; TIERS.forEach((q, i) => { if (G2.n >= q) t = i; }); G2.tierN = t; }
  fit(); addEventListener('resize', fit); cv.addEventListener('pointerdown', down, { passive: false }); cv.addEventListener('pointermove', move, { passive: false }); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up); for (const e of ['touchstart', 'touchmove', 'touchend', 'gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'selectstart']) document.addEventListener(e, q => q.preventDefault(), { passive: false });
  const wake = () => { if (Snd.ctx && !document.hidden) Snd.ctx.resume().catch(() => { }); }; document.addEventListener('visibilitychange', () => { if (document.hidden) { save(); if (Snd.ctx) Snd.ctx.suspend().catch(() => { }); } else wake(); }); addEventListener('pageshow', wake); addEventListener('pagehide', save); addEventListener('touchend', () => Snd.start()); cv.addEventListener('webglcontextlost', e => { e.preventDefault(); save(); setTimeout(() => location.reload(), 300); }); setInterval(save, 15000); Snd.prepare();
  G2.now = NOW(); document.body.classList.add('ready'); if (!G2.manual) requestAnimationFrame(frame); G2.ready = true;
}
/* 検証用のフック（画面には出ない） */
window.__game = {
  state: () => ({ ready: !!G2.ready, n: G2.n, items: G2.items.map(i => ({ kind: KINDS[i.k].id, lane: i.lane, step: i.step, mode: i.mode, h: +i.h.toFixed(2) })), energy: G2.energy, tod: mod(G2.tod, 4), tier: G2.tierN, visitors: G2.vis.length, pos: G2.segs.length ? posAt(G2.now) : 0, dpr: DPR, frame: Perf.a, audio: Snd.ctx ? Snd.ctx.state : 'none', calls: renderer ? renderer.info.render.calls : 0, tris: renderer ? renderer.info.render.triangles : 0 }),
  step(sec, d = 1 / 30, draw = true) { G2.manual = true; const n = Math.round(sec / d); for (let k = 0; k < n; k++) { G2.warp = (G2.warp || 0) + d; const real = performance.now() / 1000; if (this._r === undefined) this._r = real; const now = this._t = (this._t || NOW()) + d; G2.now = now; update(now, d); } sway(); if (draw) { drawAll(); renderer.info.reset(); Post.render(scene, camera); } },
  place(id, lane, step, v = 0) { const it = mkItem(KI[id], v); it.x = 0; it.z = 8; if (!free(lane, step)) return false; const [a, b] = slotPos(lane, step); flyTo(it, { lane, step, x: a, z: b }); refreshPins(); return true; },
  tod(t) { G2.tod = t; G2.todT = undefined; }, clear() { G2.items = []; G2.vis.length = 0; G2.tierN = 0; refreshPins(); }, dpr(v) { DPR = v; setRes(); },
  cam(px, py, pz, tx, ty, tz, fov = 27) { this._c = [px, py, pz, tx, ty, tz, fov]; camera.fov = fov; camera.updateProjectionMatrix(); camera.position.set(px, py, pz); camera.lookAt(tx, ty, tz); camera.updateMatrixWorld(); drawAll(); Post.render(scene, camera); },
  screen: toScreen, slot: slotPos, shelf: k => toScreen(G2.shelf[KI[k]].x, SHELF.y + .5, G2.shelf[KI[k]].z), key: () => toScreen(Stage.keyW.x, .7, Stage.keyW.z), sky: () => toScreen(Stage.skyW.x, .2, Stage.skyW.z), Music, G2, Train, Stage, Parts, Snd
};
if (location.hash === '#manual') G2.manual = true;
boot();
