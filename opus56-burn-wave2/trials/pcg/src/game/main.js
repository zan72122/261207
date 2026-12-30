import * as T from 'three';
import { initial, isWin, canTake, targets, apply, reach, has, G as GOAL, S as START } from '../rules.mjs';
import { compile } from '../rules.mjs';
import { decode } from '../codec.mjs';
import { keyOf } from '../solver.mjs';
import { ok, PLANK } from './color.js';
import { buildLevel, makePlank, makeGhost, filler, shared, BANK_Y, ROCK_Y, SPAN } from './world.js';
import { makeAnimal, idle } from './animal.js';
import { sfx, unlock, setMuted } from './audio.js';

const Q = new URLSearchParams(location.search), $ = s => document.querySelector(s);
const BOARDS = window.BOARDS.split('\n');
const lenOf = c => decode(c).solution.length;
// ---- 進みぐあい -------------------------------------------------
const TIERS = [[], [], [], [], []]; BOARDS.forEach((c, i) => TIERS[Math.min(5, lenOf(c)) - 1].push(i));
const KEY = 'kawawatari1';
let save = { done: {}, tier: 0, streak: 0, n: 0, mute: false };
try { Object.assign(save, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { /* 保存が使えなくても遊べる */ }
const store = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch { /* 同上 */ } };
function pickNext(tier = save.tier) {
  const all = TIERS[tier], left = all.filter(i => !save.done[BOARDS[i]]), a = left.length ? left : all;
  return save.n === 0 ? a[0] : a[Math.floor(Math.random() * Math.min(12, a.length))];
}
// ---- 画面 -------------------------------------------------------
const renderer = new T.WebGLRenderer({ canvas: $('#c'), antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(2, devicePixelRatio)); renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.02;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFShadowMap;
const scene = new T.Scene(); scene.background = ok(.83, .07, 205); scene.fog = new T.Fog(ok(.90, .05, 180), 20, 34);
const cam = new T.PerspectiveCamera(26, 1, .5, 80);
{ // 環境光: 空と草の色から作る
  const e = new T.Scene(), b = new T.Mesh(new T.SphereGeometry(10, 32, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec3 v;void main(){vec3 s=mix(vec3(1.,.93,.80),vec3(.42,.68,1.),smoothstep(0.,.8,v.y));vec3 g=vec3(.32,.42,.22);vec3 c=mix(g,s,smoothstep(-.12,.1,v.y));c+=vec3(9.,7.6,5.2)*pow(max(0.,dot(v,normalize(vec3(-.5,.8,.35)))),160.);gl_FragColor=vec4(c,1.);}' }));
  e.add(b); const p = new T.PMREMGenerator(renderer); scene.environment = p.fromScene(e, .02).texture; p.dispose();
}
scene.add(new T.HemisphereLight(ok(.90, .05, 230), ok(.72, .10, 125), .9));
const sun = new T.DirectionalLight(ok(.95, .06, 82), 3.1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;
Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 7, bottom: -7, near: 1, far: 30 }); scene.add(sun, sun.target);
const fillL = filler(), fillR = filler(); scene.add(fillL, fillR);

// ---- いまの面 ---------------------------------------------------
let lv = null, camX = 0, camGoal = null, phase = 'play', T0 = 0, idleT = 0, first = true, hints = 0, levelT = 0;
const friends = []; // 渡した友だち。次の川では手前の岸で応援する
const KIND = ['cat', 'bear', 'mouse', 'chick', 'fox'];
const BIG = 1.38, player = makeAnimal('bunny'); scene.add(player);
const fast = Q.has('fast'); let paused = Q.has('hold'); // どちらも自動試験用

const z = y => y - lv.half;
const stackPose = k => ({ x: -.92 - k * .62, z: .12, r: Math.PI / 2, y: BANK_Y + .045 });
function slotPose(s) { const h = s.y1 === s.y2; return { x: (s.x1 + s.x2) / 2, z: z((s.y1 + s.y2) / 2), r: h ? 0 : Math.PI / 2, y: h ? .335 : .35 }; }
const poseOf = (i, p = lv.st.pos[i]) => p === lv.cb.STACK ? stackPose(i) : slotPose(lv.cb.slots[p]);
const setPose = (m, p, lift = 0) => { m.position.set(lv.ox + p.x, p.y + lift, p.z); m.rotation.y = p.r; };

function load(idx, { ox = 0, light = false } = {}) {
  const d = decode(BOARDS[idx]), cb = compile(d.board);
  const w = buildLevel(d.board, cb, (idx + 1) * 7919 % 100003, !light); w.g.position.x = ox; scene.add(w.g);
  const n = { ...w, idx, code: BOARDS[idx], board: d.board, cb, st: initial(cb), ox, planks: [], light };
  // 解答の道筋。ヒントは「道筋の上なら次の1手、外れていたら直前の1手を戻す」だけ。実行時に探索はしない
  n.route = new Map(); let s = initial(cb); for (const [i, to] of d.solution) { n.route.set(keyOf(cb, s), { len: cb.lens[i], from: s.pos[i], to }); s = apply(cb, s, i, to); }
  n.trail = [{ k: keyOf(cb, n.st), mv: null }]; n.solLen = d.solution.length;
  lv = n;
  cb.lens.forEach((len, i) => { const m = makePlank(len, i); m.userData.i = i; w.g.add(m); m.position.set(0, 0, 0); const p = poseOf(i); m.position.set(p.x, p.y, p.z); m.rotation.y = p.r; n.planks.push({ m, i, vx: 0, y: p.y, ghost: null, t: 0 }); });
  n.friend = makeAnimal(KIND[save.n % KIND.length]); n.friend.scale.setScalar(BIG); n.friend.position.set(W1x() + .95, BANK_Y, z((d.board.h - 1) / 2)); n.friend.rotation.y = -.5; w.g.add(n.friend);
  walker.node = START; walker.p.set(-.12, 0, z((d.board.h - 1) / 2)); walker.q.length = 0;
  hints = 0; idleT = 0; levelT = 0; phase = 'play'; sel = null; drag = null; clearTargets(); hideHint();
  friends.forEach((f, k) => f.home = { x: ox - .62 - k * .6, z: -Math.max(n.half + .95, 1.95) - (k % 2) * .16 });
  return n;
}
const W1x = () => lv.W1;

function fit() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); if (!lv) return;
  const zn = Math.max(lv.half + .95, 1.95) + .25, zf = Math.max(lv.half + .95, 1.8), pts = [];
  const xl = -(1.42 + (lv.planks.length - 1) * .62), xr = W1x() + 1.55;
  for (const x of [xl, xr]) for (const [zz, y] of [[-zn, 1.05], [zf, .2]]) pts.push(new T.Vector3(x, y, zz));
  const cx = (xl + xr) / 2, dir = new T.Vector3(0, Math.sin(1.02), Math.cos(1.02)); let lo = 4, hi = 60, cz = 0; const v = new T.Vector3();
  for (let k = 0; k < 30; k++) { const m = (lo + hi) / 2; cam.position.set(cx, 0, cz).addScaledVector(dir, m); cam.lookAt(cx, .2, cz); cam.updateMatrixWorld(); let inn = true, t = -9, b = 9; for (const p of pts) { v.copy(p).project(cam); if (Math.abs(v.x) > .985 || Math.abs(v.y) > .97) inn = false; t = Math.max(t, v.y); b = Math.min(b, v.y); } if (inn) hi = m; else lo = m; if (k < 20) cz -= (t + b) * .5 * m * .12; }
  lv.view = { cx, cz, d: hi, dir }; if (camGoal === null) camX = lv.ox + cx; else camGoal = lv.ox + cx; placeCam();
}
function placeCam() { const v = lv.view; if (!v) return; vd.d ??= v.d; vd.z ??= v.cz; scene.fog.near = vd.d + 4.5; scene.fog.far = vd.d + 18; cam.position.set(camX, 0, vd.z).addScaledVector(v.dir, vd.d); cam.lookAt(camX, .2, vd.z); cam.updateMatrixWorld(); sun.position.set(camX - 5, 10, 4.5); sun.target.position.set(camX, 0, -.5); }
const vd = { d: null, z: null };
const snapView = () => { vd.d = lv.view.d; vd.z = lv.view.cz; camX = lv.ox + lv.view.cx; camGoal = null; placeCam(); };

// ---- うさぎの移動 (ルール上の位置は「歩ける範囲」なので、見た目だけの歩き) ----
const walker = { node: START, p: new T.Vector3(), q: [], face: Math.PI / 2, hop: 0, cheer: 0 };
const rowOf = zz => Math.min(lv.board.h - 1, Math.max(0, Math.round(zz + lv.half)));
function route(pos, from, to, skip = -1) { // 足場の道順 → 通過点
  if (from === to) return [];
  const prev = new Map([[from, null]]), q = [from];
  while (q.length) { const n = q.shift(); if (n === to) break; pos.forEach((p, i) => { if (i === skip || p === lv.cb.STACK) return; const s = lv.cb.slots[p]; for (const [a, b] of [[s.a, s.b], [s.b, s.a]]) if (a === n && !prev.has(b)) { prev.set(b, { n: a, s }); q.push(b); } }); }
  if (!prev.has(to)) return null;
  const e = []; for (let n = to; prev.get(n); n = prev.get(n).n) e.push({ to: n, ...prev.get(n) }); e.reverse();
  const pts = []; for (const { n, s, to: b } of e) { const A = s.a === n ? [s.x1, s.y1] : [s.x2, s.y2], B = s.a === n ? [s.x2, s.y2] : [s.x1, s.y1]; pts.push(foot(n, A), foot(b, B)); } return pts;
}
const foot = (n, [x, y]) => ({ x: n === START ? .02 : n === GOAL ? W1x() - .02 : x, z: z(y), y: n < 2 ? BANK_Y : ROCK_Y });
const nodeFoot = (n, zz) => n < 2 ? foot(n, [0, rowOf(zz)]) : foot(n, [lv.cb.nodes[n].x, lv.cb.nodes[n].y]);
function walkTo(n, skip = -1, then = null) {
  const last = walker.q.length ? walker.q[walker.q.length - 1] : { z: walker.p.z };
  let r = route(lv.st.pos, walker.node, n, skip); if (!r) return false;
  if (!r.length) r = [nodeFoot(n, last.z)];
  walker.q.push(...r.map(p => ({ ...p }))); walker.node = n; if (then) walker.q[walker.q.length - 1].then = then; return true;
}
function stepWalker(dt) {
  const w = walker; let left = dt * (3.1 + w.q.length * .45);
  w.moving = w.q.length > 0;
  while (w.q.length && left > 0) { const t = w.q[0], dx = t.x - w.p.x, dz = t.z - w.p.z, d = Math.hypot(dx, dz);
    if (d > .02) w.want = Math.atan2(dx, dz);
    if (d <= left) { w.p.x = t.x; w.p.z = t.z; left -= d; w.q.shift(); t.then?.(); } else { w.p.x += dx / d * left; w.p.z += dz / d * left; left = 0; } }
  if (w.moving) { const o = Math.floor(w.hop); w.hop += dt * 5.2; if (Math.floor(w.hop) !== o) sfx.hop(); } else { w.hop = 0; if (!drag && !sel) w.want = .55; }
  if (w.want !== undefined) { let d = w.want - w.face; d = Math.atan2(Math.sin(d), Math.cos(d)); w.face += d * Math.min(1, dt * 11); }
  const f = w.hop % 1, up = w.moving ? Math.sin(f * Math.PI) * .2 : w.jump > 0 ? Math.sin((1 - w.jump) * Math.PI) * .34 : 0; if (w.jump > 0) w.jump = Math.max(0, w.jump - dt * 2.3);
  const base = w.p.x < .32 || w.p.x > W1x() - .32 ? BANK_Y : .37; w.by = w.by === undefined ? base : w.by + (base - w.by) * Math.min(1, dt * 14);
  player.position.set(lv.ox + w.p.x, w.by + up, w.p.z); player.rotation.y = w.face; const sq = w.moving ? 1 + (Math.sin(f * Math.PI) - .4) * .1 : 1; player.scale.set(BIG / Math.sqrt(sq), BIG * sq, BIG / Math.sqrt(sq));
}

// ---- 1手 ---------------------------------------------------------
function commit(i, to) {
  const from = lv.st.pos[i], t = targets(lv.cb, lv.st, i).find(q => q.to === to); if (!t) return false;
  const p = lv.planks[i];
  // うさぎが今の板を渡らないと向こう側へ行けないときは、渡り終わるまで元の場所に残像の板を残す
  if (from !== lv.cb.STACK) { const crosses = !route(lv.st.pos, walker.node, t.side, i); if (crosses || walker.q.length) leaveEcho(i, from); if (!walkTo(t.side, crosses ? -1 : i, clearEchoes)) clearEchoes(); }
  lv.st = apply(lv.cb, lv.st, i, to);
  const k = keyOf(lv.cb, lv.st), j = lv.trail.findIndex(q => q.k === k);
  if (j >= 0) lv.trail.length = j + 1; else lv.trail.push({ k, mv: { len: lv.cb.lens[i], from, to } });
  p.drop = 1; if (to !== lv.cb.STACK) { const s = lv.cb.slots[to]; sfx.put(s.len); ripple(lv.ox + poseOf(i).x, poseOf(i).z, .5 + s.len * .3); } else sfx.put(1);
  const win = isWin(lv.cb, lv.st);
  if (win) { phase = 'win'; walkTo(GOAL); const f = lv.friend.position; walker.q.push({ x: f.x - .52, z: f.z + .02, y: BANK_Y, then: celebrate }); }
  else if (to !== lv.cb.STACK) { const s = lv.cb.slots[to], a = lv.cb.nodes, nx = n => n === START ? 0 : n === GOAL ? 99 : a[n].x; walkTo(nx(s.a) > nx(s.b) ? s.a : s.b); }
  idleT = 0; return true;
}
const echoes = [];
function leaveEcho(i, slot) { const m = makePlank(lv.cb.lens[i], i), l = lv; m.traverse(o => { if (o.material) { o.material = o.material.clone(); o.material.transparent = true; o.material.opacity = .55; o.castShadow = false; } }); const p = poseOf(i, slot); m.position.set(p.x, p.y, p.z); m.rotation.y = p.r; l.g.add(m); echoes.push(m); }
function clearEchoes() { if (walker.q.some(q => q.then === clearEchoes)) return; echoes.splice(0).forEach(m => m.parent?.remove(m)); }

function celebrate() {
  phase = 'party'; walker.cheer = 1; walker.want = Math.PI / 2 - .7; sfx.win(); petals(lv.ox + W1x() + .7, z((lv.board.h - 1) / 2)); T0 = 0;
  save.done[lv.code] = 1; save.n++;
  if (hints === 0) { save.streak++; if (save.streak >= 3 && save.tier < 4) { save.tier++; save.streak = 0; } } else if (hints >= 3) { save.streak = 0; if (save.tier > 0) save.tier--; }
  store();
}
let old = null;
function advance(idx = pickNext()) {
  old = lv; const f = lv.friend, wp = f.getWorldPosition(new T.Vector3()); scene.attach(f); f.position.copy(wp);
  friends.push(Object.assign(f, { home: null })); if (friends.length > 4) { const g = friends.shift(); scene.remove(g); }
  const px = player.position.x, pz = player.position.z, ox = old.ox + old.W1 + SPAN;
  fillR.visible = false; walker.cheer = 0;
  load(idx, { ox }); walker.p.set(px - ox, 0, pz); walker.q.push({ x: -.12, z: 0, y: BANK_Y }); phase = 'pan'; camGoal = 0; fit();
}
function settle() { // 前の川を片づける
  if (old) { old.dispose(); old = null; } phase = 'play'; camGoal = null; fillers(); idleT = lv.solLen === 1 ? 4 : 0;
  if (lv.ox > 60) { const s = lv.ox; lv.ox = 0; lv.g.position.x = 0; friends.forEach(f => { f.position.x -= s; if (f.home) f.home.x -= s; }); camX -= s; fillers(); parts.forEach(p => p.m.visible = false); parts.length = 0; }
}
function fillers() { fillL.position.x = lv.ox - SPAN / 2 - 7; fillR.position.x = lv.ox + lv.W1 + SPAN / 2 + 7; fillR.visible = true; }

// ---- 指 -----------------------------------------------------------
const ray = new T.Raycaster(), v2 = new T.Vector2(), v3 = new T.Vector3(), plane = new T.Plane(new T.Vector3(0, 1, 0), -.35);
const scr = (x, y, zz) => { v3.set(lv.ox + x, y, zz).project(cam); return [(v3.x + 1) / 2 * innerWidth, (1 - v3.y) / 2 * innerHeight]; };
const ground = (cx, cy) => { v2.set(cx / innerWidth * 2 - 1, 1 - cy / innerHeight * 2); ray.setFromCamera(v2, cam); const p = ray.ray.intersectPlane(plane, new T.Vector3()); if (p) p.x -= lv.ox; return p || new T.Vector3(); };
const unitPx = () => { const a = scr(0, .3, 0), b = scr(1, .3, 0); return Math.hypot(a[0] - b[0], a[1] - b[1]); };
function segDist(px, pz, p, len) { const h = Math.abs(p.r) < .1, l = (len - .2) / 2, dx = Math.max(0, Math.abs(px - p.x) - (h ? l : 0)), dz = Math.max(0, Math.abs(pz - p.z) - (h ? 0 : l)); return Math.hypot(dx, dz); }
let drag = null, sel = null, ghosts = [];
function hitPlank(cx, cy) { const g = ground(cx, cy), tol = Math.max(.42, 34 / unitPx()); let best = null, bd = 1e9; lv.planks.forEach(p => { const d = segDist(g.x, g.z, poseOf(p.i), lv.cb.lens[p.i]) - (canTake(lv.cb, lv.st, p.i) ? .08 : 0); if (d < tol && d < bd) { bd = d; best = p; } }); return best; }
function showTargets(i) {
  clearTargets(); ghosts = targets(lv.cb, lv.st, i).map(t => { const m = makeGhost(lv.cb.lens[i]), p = poseOf(i, t.to); m.position.set(p.x, p.y + (t.to === lv.cb.STACK ? -.03 : .03), p.z); m.rotation.y = p.r; m.userData.to = t.to; m.userData.p = p; lv.g.add(m); return m; });
}
function clearTargets() { ghosts.forEach(m => { m.userData.fill.geometry.dispose(); m.userData.tube.geometry.dispose(); m.parent?.remove(m); }); ghosts = []; }
// どこに置くつもりか。見えている板の位置 (= 元の場所 + 指の動き) と、指そのものの位置の両方で判定する。
// 元の場所も候補の1つ。元の場所がいちばん近ければ null (動かさない)。
function nearest(g, i, cur) {
  const len = lv.cb.lens[i], h = hintMove(), pref = h.i === i ? h.to : null, home = poseOf(i), held = drag?.p && drag.g0;
  const score = (x, zz, p) => .55 * Math.hypot(x - p.x, zz - p.z) + .45 * segDist(x, zz, p, len);
  const img = held ? { x: home.x + g.x - drag.g0.x, z: home.z + g.z - drag.g0.z } : null;
  let b = null, bd = 1e9, raw = 1e9;
  for (const m of ghosts) {
    const p = m.userData.p; let d = score(g.x, g.z, p) + (held ? .25 : 0); if (img) d = Math.min(d, score(img.x, img.z, p));
    if (m.userData.to === lv.cb.STACK) d = g.x < -.35 ? Math.min(d, .5) : d + .5;
    const plain = d; if (m === cur) d -= .08;
    if (m.userData.to === pref && Math.hypot(g.x - p.x, g.z - p.z) < .35 && ghosts.some(n => n !== m && Math.hypot(n.userData.p.x - p.x, n.userData.p.z - p.z) < .1)) d -= .17; // 十字に重なる置き場は中心が同じ。迷ったらヒントの向き
    if (d < bd) { bd = d; raw = plain; b = m; }
  }
  if (held && Math.min(.8 * Math.hypot(g.x - drag.g0.x, g.z - drag.g0.z), score(g.x, g.z, home)) <= raw) return null;
  return bd < .85 ? b : null;
}
function down(e) {
  unlock(); hideHint(); idleT = 0; if (phase !== 'play') return;
  if (drag) { const q = drag.dead ? null : hitPlank(e.clientX, e.clientY), resting = drag.dead || (!drag.moved && performance.now() - (drag.t0 || 0) > 350 && q && q !== drag.p && canTake(lv.cb, lv.st, q.i)); if (!resting) return; if (drag.p) clearTargets(); drag = null; }
  const x = e.clientX, y = e.clientY, g = ground(x, y);
  if (sel) { // タップで選んだ板 → 光っている所をタップ
    const s = sel, len = lv.cb.lens[s.i], m = nearest(g, s.i, null), over = hitPlank(x, y); const dm = m ? segDist(g.x, g.z, m.userData.p, len) : 9, dp = over ? segDist(g.x, g.z, poseOf(over.i), lv.cb.lens[over.i]) : 9;
    sel = null; if (m && dm < .5 && dm <= dp + .05) { clearTargets(); commit(s.i, m.userData.to); drag = { dead: true, id: e.pointerId }; return; } clearTargets();
    if (over === s) { sel = null; }
  }
  const pl = lv.friend.position;
  const p = hitPlank(x, y);
  // うさぎは、止まっていて指がうさぎのすぐ上にあるときだけつかめる。走っている間は板を優先する
  if (near2(g, walker.p.x, walker.p.z - .12, p ? .26 : .45) && !walker.q.length) { drag = { id: e.pointerId, hero: true, x0: x, y0: y, t0: performance.now(), moved: false }; return; }
  if (p) {
    if (!canTake(lv.cb, lv.st, p.i)) { p.shake = 1; sfx.no(); walker.want = Math.atan2(poseOf(p.i).x - walker.p.x, poseOf(p.i).z - walker.p.z); drag = { dead: true, id: e.pointerId }; return; }
    drag = { id: e.pointerId, p, x0: x, y0: y, g, g0: g, t0: performance.now(), far: 0, moved: false, to: null, was: s0(p) }; showTargets(p.i); sfx.lift(); return;
  }
  drag = { dead: true, id: e.pointerId };
  if (near2(g, pl.x, pl.z, .6)) { sfx.tap(); lv.friend.userData.jump = 1; showHint(true); return; }
  const f = friends.find(q => q.home && near2(g, q.position.x - lv.ox, q.position.z, .4)); if (f) { sfx.tap(); f.userData.jump = 1; return; }
  const n = lv.cb.nodes.findIndex((q, k) => k > 1 && near2(g, q.x, z(q.y), .42));
  if (n > 1) { if (has(reach(lv.cb, lv.st.pos, lv.st.at), n)) { walkTo(n); sfx.tap(); } else { lv.rocks[n - 2].userData.shake = 1; sfx.no(); } return; }
  if (g.x > .3 && g.x < W1x() - .3) { ripple(lv.ox + g.x, g.z, .9); sfx.splash(); if (Math.random() < .5) fish(lv.ox + g.x, g.z); }
  else { sfx.tap(); petals(lv.ox + g.x, g.z, 5); if (g.x <= .3 && has(reach(lv.cb, lv.st.pos, lv.st.at), START)) walkTo(START); }
}
const s0 = p => ({ x: p.m.position.x, z: p.m.position.z });
const near2 = (g, x, zz, r) => Math.hypot(g.x - x, g.z - zz) < r;
function move(e) {
  if (!drag || drag.dead || e.pointerId !== drag.id) return; const g = ground(e.clientX, e.clientY); idleT = 0;
  const gone = Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0); if (gone > 9) drag.moved = true; drag.far = Math.max(drag.far || 0, gone);
  if (drag.hero) { if (!drag.moved) return; const m = reach(lv.cb, lv.st.pos, lv.st.at); let b = -1, bd = .8; for (let n = 0; n < lv.cb.N; n++) if (has(m, n)) { const q = nodeFoot(n, g.z), d = Math.hypot(g.x - q.x, g.z - q.z); if (d < bd) { bd = d; b = n; } } if (b >= 0 && b !== walker.node) walkTo(b); return; }
  if (!drag.moved) return; drag.g = g;
  const cur = ghosts.find(m => m.userData.to === drag.to), m = nearest(g, drag.p.i, cur), to = m ? m.userData.to : null; if (to !== drag.to) { if (to !== null) sfx.snap(); drag.to = to; }
}
function up(e) {
  if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; if (d.dead) return;
  if (d.hero) { if (!d.moved) { walker.jump = 1; sfx.tap(); } return; }
  if (e.type === 'pointercancel') { clearTargets(); return; }
  if (!d.moved || (d.to === null && d.far < 26)) { sel = d.p; return; } // 軽くタップ (小さな手ぶれも含む) → 選んだまま、光る所を待つ
  clearTargets(); if (d.to !== null) commit(d.p.i, d.to); else { sfx.back(); }
}
const cv = $('#c'); cv.addEventListener('pointerdown', e => { try { cv.setPointerCapture(e.pointerId); } catch { /* 合成イベント */ } down(e); }); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
['contextmenu', 'gesturestart', 'dblclick', 'selectstart'].forEach(n => document.addEventListener(n, e => e.preventDefault())); document.addEventListener('touchmove', e => e.preventDefault(), { passive: false });

// ---- ヒント --------------------------------------------------------
let hint = null; const hand = $('#hand');
function hintMove() {
  const k = keyOf(lv.cb, lv.st), on = lv.route.get(k); let mv = on;
  if (!mv) { const l = lv.trail[lv.trail.length - 1]; mv = { len: l.mv.len, from: l.mv.to, to: l.mv.from }; }
  const i = lv.st.pos.findIndex((p, j) => p === mv.from && lv.cb.lens[j] === mv.len); return { i, to: mv.to };
}
function showHint(asked) { if (phase !== 'play' || hint) return; const h = hintMove(); hint = { ...h, t: 0, m: makeGhost(lv.cb.lens[h.i]) }; lv.g.add(hint.m); hints += asked ? 1 : 1; hand.style.display = 'block'; }
function hideHint() { if (!hint) return; hint.m.parent?.remove(hint.m); hint = null; hand.style.display = 'none'; }
function stepHint(dt) {
  if (!hint) return; hint.t += dt; const c = (hint.t % 2.9) / 2.9, k = T.MathUtils.smoothstep(c, .18, .72), a = poseOf(hint.i), b = poseOf(hint.i, hint.to);
  const x = a.x + (b.x - a.x) * k, zz = a.z + (b.z - a.z) * k; let dr = b.r - a.r; hint.m.position.set(x, .42 + Math.sin(k * Math.PI) * .22, zz); hint.m.rotation.y = a.r + dr * k; hint.m.visible = c > .1 && c < .93;
  const [sx, sy] = scr(x, .4 + Math.sin(k * Math.PI) * .22, zz); hand.style.transform = `translate(${sx - 22}px,${sy - 6}px) scale(${c < .16 || c > .8 ? 1.12 : 1})`; hand.style.opacity = c < .06 ? c / .06 : c > .9 ? (1 - c) / .1 : 1;
}

// ---- 小さな生きもの・粒 ---------------------------------------------
const parts = [], petalG = new T.CircleGeometry(.055, 7), ringG = new T.RingGeometry(.9, 1, 40); ringG.rotateX(-Math.PI / 2);
function petals(x, zz, n = 46) { if (fast) return; for (let i = 0; i < n; i++) { const m = new T.Mesh(petalG, new T.MeshStandardMaterial({ color: ok(...[[.86, .10, 5], [.92, .10, 95], [.95, .02, 80], [.80, .11, 300], [.82, .10, 200]][i % 5]), side: T.DoubleSide, roughness: .7 })); m.position.set(x, .8, zz); scene.add(m); const a = Math.random() * 6.3, s = .6 + Math.random() * 1.9; parts.push({ m, life: 1.9 + Math.random(), v: [Math.cos(a) * s, 2.4 + Math.random() * 2, Math.sin(a) * s], g: 3.4, spin: Math.random() * 8 - 4, floor: BANK_Y + .01 }); } }
function ripple(x, zz, s) { if (fast) return; for (let i = 0; i < 2; i++) { const m = new T.Mesh(ringG, new T.MeshBasicMaterial({ color: ok(.97, .02, 200), transparent: true, depthWrite: false })); m.position.set(x, .02, zz); scene.add(m); parts.push({ m, life: .9, max: .9, ring: s, delay: i * .16 }); } for (let i = 0; i < 9; i++) { const m = new T.Mesh(dropG, dropM); m.position.set(x, .06, zz); scene.add(m); const a = Math.random() * 6.3; parts.push({ m, life: .6, v: [Math.cos(a) * .9 * s, 1.5 + Math.random() * 1.2, Math.sin(a) * .9 * s], g: 7, spin: 0, floor: -.1 }); } }
const dropG = new T.SphereGeometry(.03, 8, 6), dropM = new T.MeshStandardMaterial({ color: ok(.94, .035, 210), roughness: .1 });
const fishG = (() => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: ok(.74, .16, 45), roughness: .4 }), b = new T.Mesh(new T.SphereGeometry(.12, 14, 10), m); b.scale.set(1.5, .8, .6); const t = new T.Mesh(new T.ConeGeometry(.09, .15, 8), m); t.position.x = -.22; t.rotation.z = -Math.PI / 2; t.scale.z = .4; const e = new T.Mesh(new T.SphereGeometry(.018, 8, 6), new T.MeshStandardMaterial({ color: ok(.25, .03, 40), roughness: .2 })); e.position.set(.11, .02, .06); g.add(b, t, e); g.traverse(o => o.castShadow = true); return g; })();
function fish(x, zz) { if (fast) return; const m = fishG.clone(); m.position.set(x, 0, zz); scene.add(m); parts.push({ m, life: 1, max: 1, fish: [x, zz, Math.random() < .5 ? 1 : -1] }); }
function stepParts(dt) {
  for (let i = parts.length - 1; i >= 0; i--) { const p = parts[i]; if (p.delay > 0) { p.delay -= dt; p.m.visible = false; continue; } p.m.visible = true; p.life -= dt;
    if (p.ring) { const k = 1 - p.life / p.max; p.m.scale.setScalar(.12 + k * p.ring); p.m.material.opacity = (1 - k) * .8; }
    else if (p.fish) { const k = 1 - p.life; p.m.position.set(p.fish[0] + (k - .5) * .9 * p.fish[2], Math.sin(k * Math.PI) * .7 - .1, p.fish[1]); p.m.rotation.set(0, p.fish[2] < 0 ? Math.PI : 0, (.5 - k) * 2.2); }
    else { p.v[1] -= p.g * dt; if (p.m.position.y > p.floor || p.v[1] > 0) { p.m.position.x += p.v[0] * dt; p.m.position.y += p.v[1] * dt; p.m.position.z += p.v[2] * dt; p.v[0] *= 1 - dt; if (p.g < 4) p.v[1] = Math.max(p.v[1], -.9); p.m.rotation.x += p.spin * dt; p.m.rotation.y += p.spin * dt * .7; } else p.m.rotation.set(-Math.PI / 2, 0, 0); if (p.life < .3) p.m.scale.setScalar(Math.max(.01, p.life / .3)); }
    if (p.life <= 0) { scene.remove(p.m); if (p.m.material && p.m.material !== dropM) p.m.material.dispose?.(); if (p.fish) ripple(p.m.position.x, p.fish[1], .5); parts.splice(i, 1); } }
}
const butterflies = [0, 1, 2].map(i => { const g = new T.Group(), m = new T.MeshStandardMaterial({ color: ok(...[[.88, .12, 95], [.80, .11, 330], [.84, .09, 230]][i]), side: T.DoubleSide, roughness: .7 }), w = [-1, 1].map(s => { const h = new T.Group(), q = new T.Mesh(new T.CircleGeometry(.075, 10), m); q.position.x = s * .06; q.scale.set(.85, 1.15, 1); q.rotation.x = -Math.PI / 2; h.add(q); g.add(h); return h; }); g.userData = { w, p: i * 2.1 }; g.scale.setScalar(1.15); scene.add(g); return g; });

// ---- 毎フレーム -----------------------------------------------------
let last = performance.now();
function tick(dt) {
  shared.uTime.value += dt; levelT += dt; const t = shared.uTime.value;
  if (phase === 'play') { if (!drag) idleT += dt; const wait = first ? 2.2 : lv.solLen === 1 ? 6 : 11; if (!hint && !sel && idleT > wait) showHint(false); if (sel && idleT > 14) { sel = null; clearTargets(); } }
  // 板
  for (const p of lv.planks) { const home = poseOf(p.i), held = drag && drag.p === p && drag.moved, chosen = sel === p || (drag && drag.p === p); let x = home.x, zz = home.z, r = home.r, y = home.y;
    if (held) { const g = drag.to !== null ? ghosts.find(m => m.userData.to === drag.to) : null; if (g) { const q = g.userData.p; x = q.x; zz = q.z; r = q.r; y = q.y + .16; } else { const lift = .4 / (cam.position.y - .35); x = home.x + drag.g.x - drag.g0.x; zz = home.z + drag.g.z - drag.g0.z; x += (cam.position.x - lv.ox - x) * lift; zz += (cam.position.z - zz) * lift; y = .75; r = p.m.rotation.y; } }
    else if (chosen) y += .2 + Math.sin(t * 6) * .03;
    const k = Math.min(1, dt * (held ? 24 : 15)); p.m.position.x += (x - p.m.position.x) * k; p.m.position.z += (zz - p.m.position.z) * k; p.m.position.y += (y - p.m.position.y) * Math.min(1, dt * 17); let dr = r - p.m.rotation.y; p.m.rotation.y += dr * k;
    p.shake = Math.max(0, (p.shake || 0) - dt * 2.2); p.drop = Math.max(0, (p.drop || 0) - dt * 2.6); p.m.userData.inner.rotation.x = Math.sin(p.shake * 26) * .12 * p.shake; p.m.userData.inner.position.y = p.drop > 0 ? -Math.sin(p.drop * Math.PI * 3) * .05 * p.drop : 0;
    // 取れる板は、ときどき小さくはずんで誘う
    if (phase === 'play' && !drag && !sel && !hint && canTake(lv.cb, lv.st, p.i)) { const b = (t * .5 + p.i * .21) % 1; if (b < .16) p.m.userData.inner.position.y += Math.sin(b / .16 * Math.PI) * .07; } }
  ghosts.forEach(m => { const on = drag && drag.to === m.userData.to, s = on ? 1.04 : 1 + Math.sin(t * 5) * .025; m.scale.set(s, 1, s); m.userData.fill.material.opacity = on ? .95 : .62 + Math.sin(t * 5) * .16; });
  lv.rocks.forEach(m => { const u = m.userData; u.shake = Math.max(0, (u.shake || 0) - dt * 2.4); m.rotation.z = Math.sin(u.shake * 26) * .09 * u.shake; });
  stepWalker(dt); idle(player, t, dt, walker.cheer); if (walker.cheer) player.position.y += Math.abs(Math.sin(t * 7)) * .16;
  const party = phase === 'party'; idle(lv.friend, t, dt, party || (phase === 'play' && Math.sin(t * .7 + 1) > .8)); const u = lv.friend.userData; u.jump = Math.max(0, (u.jump || 0) - dt * 2); lv.friend.position.y = BANK_Y + (party ? Math.abs(Math.sin(t * 7 + 1)) * .2 : Math.sin(u.jump * Math.PI) * .25); lv.friend.rotation.y = party ? -Math.PI / 2 + .8 : -.5;
  friends.forEach((f, k) => { const q = f.userData; q.jump = Math.max(0, (q.jump || 0) - dt * 2); let mv = 0; if (f.home) { const dx = f.home.x - f.position.x, dz = f.home.z - f.position.z, d = Math.hypot(dx, dz); if (d > .03) { const s = Math.min(d, dt * 3.4); f.position.x += dx / d * s; f.position.z += dz / d * s; f.rotation.y = Math.atan2(dx, dz); mv = 1; } else f.rotation.y += (.5 - f.rotation.y) * Math.min(1, dt * 6); } f.position.y = BANK_Y + (mv ? Math.abs(Math.sin(t * 13 + k)) * .15 : party ? Math.abs(Math.sin(t * 8 + k)) * .18 : Math.sin(q.jump * Math.PI) * .25); idle(f, t, dt, party && !mv); });
  if (party) { T0 += dt; if (T0 > (fast ? 0 : 2.3)) { first = false; advance(); } }
  if (phase === 'pan') { const k = Math.min(1, dt * 2.6), v = lv.view; camX += (camGoal - camX) * k; vd.d += (v.d - vd.d) * k; vd.z += (v.cz - vd.z) * k; if (fast || Math.abs(camGoal - camX) < .03) { snapView(); settle(); } placeCam(); }
  for (const l of [lv, old]) l?.sway.forEach(([m, p]) => { m.rotation.z = Math.sin(t * .9 + p) * .02; m.rotation.x = Math.cos(t * .7 + p) * .015; });
  butterflies.forEach((b, i) => { const q = b.userData, s = t * .32 + q.p; b.position.set(camX + Math.sin(s * 1.3 + i) * (2.4 + i), 1.05 + Math.sin(s * 3.1) * .25, -1 + Math.cos(s * 1.7) * 2.1); b.rotation.y = s * 1.3 + i + Math.PI / 2 + Math.cos(s * 1.3 + i); const f = Math.sin(t * 15 + i) * .85; q.w[0].rotation.z = f; q.w[1].rotation.z = -f; });
  if (Math.random() < dt * .09 && phase === 'play') fish(lv.ox + .8 + Math.random() * (W1x() - 1.6), (Math.random() < .5 ? -1 : 1) * (lv.half + .7));
  stepHint(dt); stepParts(dt);
}
function frame(now) { const dt = Math.min(.05, (now - last) / 1000); last = now; if (!paused) { tick(dt); renderer.render(scene, cam); } requestAnimationFrame(frame); }

// ---- 島の地図 (むずかしさを選ぶ。文字なし) ------------------------------
const map = $('#map');
function openMap() {
  const box = $('#isles'); box.innerHTML = '';
  TIERS.forEach((list, k) => { const done = list.filter(i => save.done[BOARDS[i]]).length, b = document.createElement('button'); b.className = 'isle' + (k === save.tier ? ' on' : ''); b.setAttribute('aria-label', 'level ' + (k + 1));
    const n = k + 2, stones = Array.from({ length: n - 1 }, (_, j) => `<ellipse cx="${34 + (j + 1) * 92 / n}" cy="${62 + (j % 2 ? 7 : -5)}" rx="7.5" ry="5.5" fill="var(--stone)"/>`).join(''), pl = Array.from({ length: n }, (_, j) => { const y = q => q === 0 || q === n ? 62 : 62 + ((q - 1) % 2 ? 7 : -5); return `<line x1="${36 + j * 92 / n}" y1="${y(j) - 3}" x2="${32 + (j + 1) * 92 / n}" y2="${y(j + 1) - 3}" stroke="var(--p${j % 3})" stroke-width="7" stroke-linecap="round"/>`; }).join('');
    const fl = Math.min(8, Math.ceil(done / 2)), flowers = Array.from({ length: 8 }, (_, j) => { const x = j < 4 ? 8 + j * 7 : 124 + (j - 4) * 8, y = 96 - (j % 2) * 9; return j < fl ? `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map(a => `<circle r="2.6" cx="${3.1 * Math.cos(a / 57.3)}" cy="${3.1 * Math.sin(a / 57.3)}" fill="var(--f${j % 3})"/>`).join('')}<circle r="2" fill="var(--p0)"/></g>` : `<circle cx="${x}" cy="${y}" r="1.6" fill="var(--leaf)"/>`; }).join('');
    b.innerHTML = `<svg viewBox="0 0 160 120"><rect x="0" y="0" width="160" height="120" rx="26" fill="var(--water)"/><path d="M0 26Q0 0 26 0H30Q40 30 32 60Q26 95 36 120H26Q0 120 0 94Z" fill="var(--grass)"/><path d="M160 26Q160 0 134 0H128Q118 34 128 62Q134 92 124 120H134Q160 120 160 94Z" fill="var(--grass)"/>${stones}${pl}${flowers}</svg>`;
    b.onclick = () => { unlock(); sfx.tap(); save.tier = k; save.streak = 0; store(); map.classList.remove('open'); start(pickNext(k)); }; box.append(b); });
  map.classList.add('open');
}
$('#home').onclick = () => { unlock(); sfx.tap(); if (map.classList.contains('open')) map.classList.remove('open'); else openMap(); };
$('#snd').onclick = () => { unlock(); save.mute = !save.mute; setMuted(save.mute); $('#snd').classList.toggle('off', save.mute); store(); };
setMuted(save.mute); $('#snd').classList.toggle('off', save.mute);

function start(idx, opt) { if (old) { old.dispose(); old = null; } lv?.dispose(); echoes.length = 0; load(idx, opt); camGoal = null; fit(); snapView(); fillers(); walker.by = undefined; walker.cheer = 0; friends.forEach(f => f.position.set(f.home.x, BANK_Y, f.home.z)); }
addEventListener('resize', () => { fit(); if (phase !== 'pan') snapView(); });
const ask = Q.get('b'); start(ask !== null && BOARDS[+ask] ? +ask : pickNext());
requestAnimationFrame(frame);

// ---- 検証フック ------------------------------------------------------
window.__game = {
  boards: BOARDS.length, fast,
  state: () => ({ idx: lv.idx, code: lv.code, phase, pos: lv.st.pos.slice(), at: lv.st.at, win: isWin(lv.cb, lv.st), solLen: lv.solLen, hint: hint && { i: hint.i, to: hint.to }, hints, n: save.n, tier: save.tier, sel: sel?.i ?? null, dragTo: drag?.to ?? null, dragging: !!drag?.p, targets: ghosts.map(g => g.userData.to), walker: { node: walker.node, queue: walker.q.length, x: walker.p.x, z: walker.p.z }, stack: lv.cb.STACK, friends: friends.length, info: renderer.info.render, mem: renderer.info.memory }),
  load: (i, light = true) => { start(i, { light }); }, pause: p => { paused = p; }, tick: (s, dt = 1 / 30) => { for (let q = 0; q < s; q += dt) tick(dt); }, render: () => renderer.render(scene, cam),
  plankXY: i => { const p = poseOf(i); return scr(p.x, .35, p.z); }, slotXY: (i, to, k = 0) => { const p = poseOf(i, to), h = Math.abs(p.r) < .1; return scr(p.x + (h ? k : 0), .35, p.z + (h ? 0 : k)); }, overlay: (i, to, k = 0, jx = 0, jz = 0) => { const a = poseOf(i), b = poseOf(i, to), h = Math.abs(a.r) < .1; return scr(a.x + (h ? k : 0) + b.x - a.x + jx, .35, a.z + (h ? 0 : k) + b.z - a.z + jz); }, imageXY: i => { const m = lv.planks[i].m.position; return scr(m.x, m.y, m.z); }, plankAt: (i, k) => { const p = poseOf(i), h = Math.abs(p.r) < .1; return scr(p.x + (h ? k : 0), .35, p.z + (h ? 0 : k)); }, lens: () => lv.cb.lens.slice(), fog: () => { const f = scene.fog, o = []; for (const n of [START, GOAL, ...lv.cb.nodes.keys()]) { const q = nodeFoot(n, 0); o.push((new T.Vector3(lv.ox + q.x, .3, q.z).applyMatrix4(cam.matrixWorldInverse).z * -1 - f.near) / (f.far - f.near)); } return Math.max(...o); }, nodeXY: n => { const p = nodeFoot(n, 0); return scr(p.x, .35, p.z); }, friendXY: () => scr(lv.friend.position.x, .4, lv.friend.position.z), heroXY: () => scr(walker.p.x, .45, walker.p.z), hintMove, legal: () => lv.planks.flatMap(p => targets(lv.cb, lv.st, p.i).map(t => [p.i, t.to])), solution: () => decode(lv.code).solution, unitPx, showHint,
};
