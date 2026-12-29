// main.js — 起動・読み込み・毎コマの流れ・指の扱い・画質の自動調整
import * as THREE from 'three';
import { U } from './shade.js'; import { Fetcher } from './load.js'; import { TexBaker } from './astc.js'; import { World } from './world.js'; import { Post } from './post.js'; import { makeSky } from './sky.js'; import { noiseTex } from './noise.js'; import { makeSpring } from './spring.js'; import { Veg } from './veg.js';
import { Nav } from './nav.js'; import { Sound } from './audio.js'; import { Fx } from './fx.js'; import { Power } from './power.js'; import { Touch } from './touch.js'; import { Rig } from './camera.js'; import { Picker } from './pick.js'; import { Shadows } from './shadow.js'; import { Game, ST } from './game.js'; import { loading } from './loading.js'; import { loadPrincess } from './princess/index.js';
const Q = new URLSearchParams(location.search), DEV = Q.has('dev'), canvas = document.getElementById('c');
THREE.ColorManagement.enabled = false;
const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: DEV }); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; r.autoClear = false; r.sortObjects = true; r.info.autoReset = false;
r.setClearColor(new THREE.Color(.35, .38, .46), 1);
const post = new Post(r), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(43, 1, .12, 4000); scene.matrixWorldAutoUpdate = true;
const F = new Fetcher('assets/'); const G = window.__g = { THREE, U, r, cam, scene, post, F, ready: false };
// 画質の段：描く細かさ・縁の滑らかさ・草花の量・歯車の影の更新間隔
const TIER = [{ d: 1.0, ms: 2, veg: .55, mv: 0, pr: 0, px: 3, thin: 2 }, { d: 1.25, ms: 4, veg: .8, mv: 24, pr: 1, px: 2, thin: 1 }, { d: 1.55, ms: 4, veg: 1, mv: 12, pr: 2, px: 1.4, thin: 0 }, { d: 2.0, ms: 4, veg: 1.15, mv: 8, pr: 2, px: 1.2, thin: 0 }];
G.tier = Q.has('q') ? +Q.get('q') : 2; const load = loading(document.getElementById('load')); F.onProgress = load.set;
async function boot() {
  const tb = new TexBaker(r), dec = new TextDecoder(), json = async n => JSON.parse(dec.decode(await F.bytes(n))); F.want = __TOTAL__;
  const near = F.gz('near.bin'), mid = F.gz('mid.bin'), far = F.gz('far.bin'), nv = F.gz('nav.bin'), vx = F.gz('vox.bin'), vb = F.gz('veg.bin'), prP = loadPrincess('assets/princess/').catch(e => { console.error('princess', e); return null; });
  const [W, M, sem] = await Promise.all([json('world.json'), json('mech.json'), json('../semantics.json')]); const tex = { pages: [], far: [] }; const aniso = 4;
  const T = async (n, o) => tb.make(await F.image(n), o); let bytes = 0;
  tex.sky = await T('sky.webp', { repeatS: true, mips: true, levels: 5 }); U.uEnv.value = await T('env.webp', { compress: false, repeatS: true }); U.uLeaf.value = await T('leaf.webp', { compress: false, levels: 7, aniso }); U.uMass.value = await T('mass.webp', { compress: false, repeatS: true, repeatT: true, mips: true, levels: 8, aniso }); U.uTexN.value = noiseTex();
  for (let i = 0; i < 2; i++) tex.far[i] = await T(`far${i}.webp`, { levels: 5, aniso });
  for (let i = 0; i < W.pages; i++) { tex.pages[i] = await T(`page${i}.webp`, { levels: 6, aniso }); bytes += tex.pages[i].userData.bytes; }
  const w = G.world = new World(r, W, M, tex); const bufs = [await near, await mid, await far]; let k = 0; for (const c of W.chunks) { await w.addChunk(c, bufs[c.f]); if (++k % 60 === 0) await new Promise(f => setTimeout(f)); } scene.add(w.group);
  const sp = G.spring = makeSpring(); sp.u.uSemI.value = W.sems.findIndex(s => s[0] === 'spring.mainspring'); scene.add(sp.mesh); const vg = G.veg = new Veg(await vb, ST.map(s => [s.x, s.z, .72])); scene.add(vg.group); const sky = G.sky = makeSky(tex.sky); scene.add(sky); G.texBytes = bytes;
  const nav = G.nav = new Nav(await nv, await vx), sound = G.sound = new Sound(), fx = G.fx = new Fx(); scene.add(fx.group); const power = G.power = new Power(M.shafts, w), touch = G.touch = new Touch({ world: w, sem, power, sound, fx, mech: M, wsem: W.sems }); const rig = G.rig = new Rig(cam, nav); const pr = G.pr = await prP;
  const game = G.game = new Game({ nav, world: w, touch, power, sound, fx, rig, pr }); scene.add(game.group); if (pr) { scene.add(pr.group); pr.onStep = (f, p) => { const soft = game.pos.y < -1 || Math.hypot(p.x, p.z) > 8.7; sound.play(soft ? 'grass' : 'step', 0, .7); }; pr.pos.copy(game.pos); pr.yaw = game.yaw; }
  G.pick = new Picker(r); G.shad = new Shadows(r); size(); rig.at.copy(game.pos); warm(); await new Promise(f => setTimeout(f)); G.shad.garden(drawFor); G.ready = true; if (!DEV) start(); else load.off();
}
function start() { load.off(); G.t0 = performance.now(); G.running = true; requestAnimationFrame(loop); }
G.start = start;
function size() { const w = innerWidth, h = innerHeight, q = TIER[G.tier], d = Math.min(devicePixelRatio || 1, q.d); r.setPixelRatio(d); r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); post.size(Math.floor(w * d), Math.floor(h * d), q.ms); if (G.world) { G.world.lodPx = q.px; G.world.thin = q.thin; } if (G.veg) { G.veg.q = q.veg; G.veg.last.set(1e9, 0, 0); } G.pr?.setQuality(q.pr); }
addEventListener('resize', size); addEventListener('orientationchange', () => setTimeout(size, 250)); size();
// ---- 影や「指の下の番号」のための描き分け
function show(v) { G.sky.visible = G.fx.group.visible = v; }
function drawFor(c, what) {
  const g = G.game, pr = G.pr, w = G.world; const st = [G.spring.mesh.visible, G.veg.group.visible, w.group.visible, g.group.visible, pr?.group.visible]; show(false); G.veg.group.visible = false; G.spring.mesh.visible = false; w.group.visible = what !== 'people'; g.group.visible = what === 'people'; if (pr) pr.group.visible = what === 'people'; let undo = null;
  if (what === 'static') w.setPass('depth', c, e => (e.g === 'solid' || e.g === 'card' || e.g === 'hull') && e.c.d < 60); else if (what === 'mover') { w.setPass('depth', c, e => e.g === 'mover' && e.c.d < 50); G.spring.mesh.visible = false; }
  else if (what === 'people') { const L = [...g.props]; for (const p of L) p.mesh.material = p.depth; g.clock.fl.material = g.clock.fd; const hid = []; if (pr) { for (const p of pr.all) if (p.depthMaterial) { p._m = p.mesh.material; p.mesh.material = p.depthMaterial; } else if (p.mesh.visible) { p.mesh.visible = false; hid.push(p.mesh); } } undo = () => { for (const p of L) p.mesh.material = p.main; g.clock.fl.material = g.clock.flm; if (pr) { for (const p of pr.all) if (p.depthMaterial) p.mesh.material = p._m; for (const m of hid) m.visible = true; } }; }
  r.render(scene, c); undo?.(); show(true);[G.spring.mesh.visible, G.veg.group.visible, w.group.visible, g.group.visible] = st; if (pr) pr.group.visible = st[4];
}
function drawId(c) { const g = G.game, pr = G.pr, w = G.world, sp = G.spring.mesh, m = sp.material; show(false); g.group.visible = false; if (pr) pr.group.visible = false; w.setPass('id', c); G.veg.setPass('id'); sp.material = G.spring.id; r.render(scene, c); sp.material = m; G.veg.setPass('main'); g.group.visible = true; if (pr) pr.group.visible = true; show(true); }
let fc = 0;
G.draw = () => {
  cam.updateMatrixWorld(); U.uCam.value.setFromMatrixPosition(cam.matrixWorld); G.world.flush(); G.veg.update(cam); const g = G.game, q = TIER[G.tier]; r.info.reset(); fc++;
  if (q.mv && g.power.sp > .01 && fc % q.mv === 0) G.shad.movers(drawFor);
  const noon = g.phase === 'noon'; G.shad.people(noon ? new THREE.Vector3(0, .5, 0) : new THREE.Vector3(g.pos.x, g.pos.y + .6, g.pos.z), noon ? 10.5 : 7.5, drawFor);
  G.world.lodK = post.rt.height / (2 * Math.tan(cam.fov * Math.PI / 360)); G.veg.setPass('main'); G.tris = G.world.setPass('main', cam); G.sky.userData.update(cam); post.begin(); r.clear(); r.render(scene, cam); post.end();
};
G.view = (p, t, fov = 43) => { cam.position.set(...p); cam.fov = fov; cam.updateProjectionMatrix(); cam.lookAt(...t); G.draw(); r.getContext().finish(); return { calls: r.info.render.calls, tris: G.tris }; };
// 一コマ進める（撮影と試験もここを使う）
const tgt = new THREE.Vector3();
G.step = dt => { U.uTime.value += dt; const g = G.game; g.update(dt); const u = G.spring.u; G.wind0 = (G.wind0 ?? .27); const run = g.power.g[0].v / g.power.g[0].full; /* 姫が鍵を回すと巻き締まり、庭が動くあいだ少しずつほどける */ const s0 = g.st.S[0]; if (!s0.done) G.wind0 += (.27 + .27 * Math.min(1, Math.max(0, s0.turn || 0)) - G.wind0) * Math.min(1, dt * 3); else G.wind0 += (.27 - G.wind0) * Math.min(1, dt * .016 * (g.phase === 'back' ? 12 : Math.min(1, run))); u.uW.value = G.wind0; u.uSpin.value = g.power.g[0].tau * .0314; u.uJig.value = G.touch.jig || 0; u.uGlow.value = (G.touch.jig || 0) * .6; G.fx.update(dt, U.uTime.value); tgt.set(g.pos.x, g.pos.y + 1.05, g.pos.z); let wy = g.path ? g.yaw : null; const h = g.hintS; if (wy === null && h && !g.wind && !g.goal && G.rig.idle > 2.4 && G.rig.w < .3) wy = Math.atan2(h.center.x - g.pos.x, h.center.z - g.pos.z); /* 手を休めたら、次に光る歯車の方へそっと向く */ G.rig.update(dt, U.uTime.value, tgt, wy); U.uCut.value.set(g.pos.x, g.pos.y + .95, g.pos.z, Math.max(0, 1 - G.rig.w * 3)); G.world.blocked = G.rig.w < .3 && G.rig.block; };
function loop(now) {
  if (!G.running) return; requestAnimationFrame(loop); const raw = (now - (G.tp ?? now)) / 1e3; G.tp = now; const dt = Math.min(.05, Math.max(.001, raw)); G.step(dt); const f = post.final.uniforms; f.fade.value = Math.min(1, (now - G.t0 - 300) / 1800) ; if (f.fade.value < 1) { f.fade.value = Math.max(0, f.fade.value); f.iris.value.set(.5, .5, f.fade.value * 1.3); } else if (G.game.phase === 'intro') { G.game.phase = 'play'; } G.draw(); adapt(raw);
}
// 画質：直近の速さの中央の値で一段ずつ動かす。上げた段で遅くなったら、もうその段へは上げない
const hist = []; let cool = 0, top = 3;
function adapt(raw) { if (raw > .4 || Q.has('q')) return; hist.push(raw); if (hist.length < 50) return; const s = [...hist].sort((a, b) => a - b), m = s[25], p90 = s[45]; hist.length = 0; if (cool-- > 0) return; const t = G.tier; if (m > 1 / 43 || p90 > 1 / 28) { if (t > 0) { top = Math.min(top, t - 1); G.tier--; cool = 2; size(); } } else if (m < 1 / 57 && p90 < 1 / 50 && t < top) { G.tier++; cool = 4; size(); } }
function warm() { G.rig.update(.001, 0, tgt.copy(G.game.pos).add(new THREE.Vector3(0, 1.05, 0)), null); U.uCam.value.copy(cam.position); G.world.flush(); }
// ---- 指
const pt = new Map(); let mode = null, moved = 0, tDown = 0, pinch = 0, spin = null, sa = 0;
const ray = (x, y) => { const v = new THREE.Vector3(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2, .5).unproject(cam).sub(cam.position).normalize(); return v; };
const scr = p => { const v = p.clone().project(cam); return v.z > 1 ? null : [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight]; };
function near(o, d, c, R) { const w = c.clone().sub(o), t = w.dot(d); if (t < 0) return null; const e = w.addScaledVector(d, -t).length(); return e < R + t * .006 ? { t, e: e / (R + t * .006) } : null; }
// 足した物（巻き歯車・姫・花・針）は形が単純なので、太らせた球で当てる：小さな指でも外さない
function added(o, d) { const g = G.game, T = G.touch, L = []; const add = (i, c, R, b = 0) => { const h = near(o, d, c, R); if (h) L.push({ sem: i, d: h.t - b, e: h.e, pos: c.clone() }); }; g.st.S.forEach((s, i) => { add(g.S0 + i, s.center, .58, .5); add(g.S0 + i, new THREE.Vector3(s.pos[0], s.pos[1] + .4, s.pos[2]), .42, .3); }); add(g.PR, new THREE.Vector3(g.pos.x, g.pos.y + 1.2, g.pos.z), .34); add(g.PR, new THREE.Vector3(g.pos.x, g.pos.y + .55, g.pos.z), .42); g.clock.pos.forEach((p, i) => { if (g.clock.rise[i] > .2) add(g.F0 + i, new THREE.Vector3(p.x, p.y + .25 + g.clock.rise[i] * .95, p.z), .42 + .3 * g.clock.open[i]); });
  if (d.y < -.02) { const t = (.1 - o.y) / d.y, x = o.x + d.x * t, z = o.z + d.z * t; if (t > 0 && Math.hypot(x, z) < 5.7) for (const [h, w, Ln, id] of [[g.clock.hh, .24, 3.75, g.H0], [g.clock.hm, .20, 5.65, g.H0 + 1]]) { const a = h.rotation.y, u = -x * Math.sin(a) - z * Math.cos(a), v = x * Math.cos(a) - z * Math.sin(a); if (u > -.17 * Ln && u < Ln && Math.abs(v) < w) L.push({ sem: id, d: t - .05, e: .5, pos: new THREE.Vector3(x, .1, z) }); } } return L.sort((a, b) => a.d - b.d)[0] || null; }
G.tap = (x, y) => {
  G.sound.start(); const g = G.game, T = G.touch; g.touched = g.t; if (!cam.matrixWorldInverse) return; cam.updateMatrixWorld(); U.uCam.value.copy(cam.position); const d = ray(x, y); let h = G.pick.at(x, y, innerWidth, innerHeight, cam, drawId); const a = added(cam.position, d); if (a && (!h || a.d < h.d + .25)) h = a; if (!h) h = { sem: g.SK, pos: cam.position.clone().addScaledVector(d, 90), d: 90 }; if (g.phase === 'after' && h.sem >= g.S0 && h.sem < g.S0 + 6 && g.pt > 5) { g.back(); g.again = g.st.S[h.sem - g.S0]; }
  T.touch(h.sem, h.pos, 1); g.seeing(h.pos); if (h.sem < T.base && h.d < 45 && g.phase !== 'noon') { const q = g.nav.nearest(h.pos.x, h.pos.z, 1.2), e = T.L[h.sem].effect; if (q && Math.abs(g.nav.height(q.x, q.z) - h.pos.y) < .7 && (e === 'ring' || e === 'wave' || e === 'spin' || q.d < .5)) { g.wind = null; g.go(q.x, q.z); } } return { id: T.L[h.sem].id, effect: T.L[h.sem].effect, d: h.d };
};
canvas.addEventListener('pointerdown', e => { e.preventDefault(); if (!G.running) return; canvas.setPointerCapture?.(e.pointerId); G.sound.start(); pt.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pt.size === 1) { moved = 0; tDown = performance.now(); mode = 'look'; const g = G.game; spin = null; if (g.phase === 'play' && G.rig.w < .5) for (const s of g.st.S) { if (s.done) continue; const c = scr(s.center), D = s.center.distanceTo(cam.position); if (!c || D > 16) continue; const R = .55 / D * innerHeight / (2 * Math.tan(cam.fov * Math.PI / 360)); if (Math.hypot(e.clientX - c[0], e.clientY - c[1]) < Math.max(46, R * 1.25)) { spin = s; sa = Math.atan2(e.clientY - c[1], e.clientX - c[0]); spin.R = Math.max(46, R); } } } else { mode = 'pinch'; spin = null; const [a, b] = [...pt.values()]; pinch = Math.hypot(a.x - b.x, a.y - b.y); moved = 99; } }, { passive: false });
canvas.addEventListener('pointermove', e => {
  const p = pt.get(e.pointerId); if (!p) return; e.preventDefault(); const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy); G.game.touched = G.game.t; const k = 2.6 / Math.min(innerWidth, innerHeight);
  if (pt.size === 1 && spin) { if (moved > 10) { const c = scr(spin.center); if (c) { const a = Math.atan2(p.y - c[1], p.x - c[0]); let d = Math.atan2(Math.sin(a - sa), Math.cos(a - sa)); sa = a; const m = Math.hypot(dx, dy) / spin.R * .6; const g = G.game; g.crankBy(spin, Math.max(Math.abs(d), m)); spin.vel = 3; if (!spin.done && g.wind !== spin && g.goal !== spin) g.askWind(spin); } } }
  else if (pt.size === 1) { if (moved > 9) G.rig.rotate(dx * k, dy * k * .8); } else if (pt.size === 2) { const [a, b] = [...pt.values()], l = Math.hypot(a.x - b.x, a.y - b.y); if (pinch > 0) G.rig.zoom(Math.max(.8, Math.min(1.25, pinch / l))); pinch = l; G.rig.rotate(dx * k * .5, dy * k * .4); }
}, { passive: false });
const up = e => { const p = pt.get(e.pointerId); pt.delete(e.pointerId); if (!p) return; if (e.type === 'pointerup' && pt.size === 0 && moved < 14 && performance.now() - tDown < 650) G.tap(p.x, p.y); if (pt.size === 1) { mode = 'look'; } if (!pt.size) { mode = spin = null; } }; canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up);
canvas.addEventListener('wheel', e => { e.preventDefault(); G.rig.zoom(Math.exp(e.deltaY * .0012)); }, { passive: false }); for (const n of ['gesturestart', 'gesturechange', 'contextmenu', 'dblclick', 'touchmove']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { const c = G.sound?.c; if (document.hidden) { c?.suspend?.(); } else { c?.resume?.(); G.tp = undefined; } }); canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 600); });
boot().catch(e => { console.error(e); G.err = String(e.stack || e); load.fail(); });
