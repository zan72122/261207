import * as THREE from 'three';
import { U, makeNoise } from './gfx/uber.js';
import { Post } from './gfx/post.js';
import { Sky } from './gfx/sky.js';
import { World } from './world/world.js';
import { Game } from './sim/game.js';
import { Cam } from './sim/camera.js';
import { audio } from './audio.js';
const q = new URLSearchParams(location.search), r = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' }); r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap; r.outputColorSpace = THREE.LinearSRGBColorSpace; r.toneMapping = THREE.NoToneMapping; document.body.append(r.domElement);
makeNoise(); const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(46, 1, .12, 900), post = new Post(r), sky = new Sky(scene, r), W = new World(scene), C = new Cam(cam);
let ratio = Math.min(devicePixelRatio || 1, 1.6), G = null, fade = 1, fixed = false;
if (q.has('pr')) ratio = +q.get('pr');
function resize() { const w = innerWidth, h = innerHeight; r.setPixelRatio(ratio); r.setSize(w, h, false); cam.aspect = w / h; cam.fov = w / h > 1.2 ? 46 : 56; cam.updateProjectionMatrix(); post.size(Math.round(w * ratio), Math.round(h * ratio)); }
addEventListener('resize', resize); resize();
// 入力：指1本。動かなければタップ、動けば見回し
const el = r.domElement; let id = null, sx, sy, lx, ly, mv = 0;
el.addEventListener('pointerdown', e => { if (id !== null) return; id = e.pointerId; sx = lx = e.clientX; sy = ly = e.clientY; mv = 0; try { el.setPointerCapture(id); } catch { } audio.start(); e.preventDefault(); });
el.addEventListener('pointermove', e => { if (e.pointerId !== id || !G) return; const dx = e.clientX - lx, dy = e.clientY - ly; lx = e.clientX; ly = e.clientY; mv = Math.max(mv, Math.hypot(lx - sx, ly - sy)); if (mv > 14) { G.idle = 0; G.fin ? G.fin.drag(dx, dy) : C.drag(dx, dy); } });
const up = e => { if (e.pointerId !== id) return; id = null; if (mv <= 14 && G && e.type === 'pointerup') G.tap(e.clientX, e.clientY); }; el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up); for (const n of ['gesturestart', 'contextmenu', 'dblclick', 'touchmove']) document.addEventListener(n, e => e.preventDefault(), { passive: false });
document.addEventListener('visibilitychange', () => { last = 0; });
function step(dt) { U.uTime.value += dt; if (G) { G.update(dt); C.update(dt, G.pr); sky.follow(G.pr.p); if (fade > 0) fade = Math.max(0, fade - dt / 1.1); } }
function draw() { post.fin.uniforms.exposure.value = sky.exposure * 1.55; post.fin.uniforms.fade.value = fade; post.render(scene, cam); }
// 組み立て。1仕事ずつ進め、その間も空は動く
const t0 = performance.now(); let si = 0; const timing = {};
function build() { const T = performance.now(); while (si < W.steps.length && performance.now() - T < 30) { const [n, f] = W.steps[si++], a = performance.now(); f(); timing[n] = +(performance.now() - a).toFixed(1); } if (si >= W.steps.length) { G = new Game(scene, W, C, sky); G.begin(); C.t.copy(G.pr.p); for (let i = 0; i < 3; i++) step(1 / 60); fade = 1; window.__game.ready = true; window.__game.loadMs = Math.round(performance.now() - t0); } }
let last = 0, acc = 0, n = 0, slow = 0, fast = 0; function loop(t) { requestAnimationFrame(loop); if (fixed) return; const dt = last ? Math.min(.05, (t - last) / 1000) : 1 / 60; if (last && G) { acc += t - last; n++; if (n === 60) { const ms = acc / n; acc = n = 0; if (ms > 21 && !q.has('pr')) { if (++slow > 1 && ratio > .8) { ratio = Math.max(.8, ratio - .2); slow = 0; if (ratio <= 1) post.bloom = ratio > .85; resize(); } } else slow = 0; } } last = t; if (!G) { cam.position.set(0, 3.5, 24); cam.lookAt(0, 5, 0); build(); U.uTime.value += dt; draw(); return; } step(dt); draw(); }
// 検証用の窓口
window.__game = { ready: false, timing, THREE, get G() { return G; }, W, C, U, sky, post, r, scene, cam, state: () => ({ ...G.state(), calls: post.calls, tris: post.tris, ratio, t: +U.uTime.value.toFixed(1) }), hold: v => { fixed = v; last = 0; }, step: (s, dt = 1 / 60) => { const k = Math.round(s / dt); for (let i = 0; i < k; i++) step(dt); }, draw: () => { draw(); return { calls: post.calls, tris: post.tris }; }, tap: (x, y) => G.tap(x, y),
  // 意味マップとの照合用。台帳の定数でなく、動いている実物を数える
  census: () => { const vis = Object.values(W.goods.groups); return { island: W.isl.length, bridge: W.bridges.length, shop: W.shops.length, keeper: G.keep.length, pot: W.shops.filter(s => s.cupAt).length, nest: W.nestInfo.length, parent: G.par.length, chick: G.par.reduce((a, p) => a + p.ch.length, 0), egg: G.eggs.length, guide: G.guide ? 1 : 0, princess: G.pr ? 1 : 0, cart: G.cart ? 1 : 0, tree: W.treeG ? 1 : 0, jar: W.jarG ? 1 : 0, kind: new Set(vis.map(g => g.k.id)).size, bundle: vis.length, goods_max: vis.reduce((a, g) => a + g.cap, 0), dew: G.dews.length, feather: G.pr.fe.instanceMatrix.count, flock: G.flock.instanceMatrix.count, deco: Object.keys(W.extra).length, cover: W.isl.reduce((a, i) => a + i.cover.length, 0), wish: G.WISHES.length, gain: new Set(G.WISHES.map(w => w.gain)).size, stage: G.MOSS.length, time: G.TIMES }; } };
if (q.has('hold')) { while (si < W.steps.length) build(); fixed = true; fade = 0; } requestAnimationFrame(loop);
