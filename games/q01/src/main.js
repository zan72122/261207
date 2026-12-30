import * as THREE from 'three';
import { U } from './look.js';
import { buildWorld, STAGES } from './world.js';
import { initSnow, upload, forceReupload } from './terrain.js';
import { Game } from './game.js';
import { Audio } from './audio.js';
import { SNAP } from './input.js';
import { Quality } from './quality.js';

const q = new URLSearchParams(location.search), test = q.has('test'), noDraw = q.has('nodraw');
const el = id => document.getElementById(id), canvas = el('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1.4, .5, 240), sun = new THREE.DirectionalLight(0xffffff, 1), hemi = new THREE.HemisphereLight(); scene.add(sun, sun.target, hemi); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .035; sun.shadow.bias = -.0004; sun.shadow.radius = 2.4;

// 解像度は端末の余力に合わせて自動で上下させる
const DPR = Math.min(window.devicePixelRatio || 1, 2), Q = new Quality(q.has('dpr') ? +q.get('dpr') : DPR, q.has('dpr') ? +q.get('dpr') : 1.6);
function resize() { const w = innerWidth, h = innerHeight, a = w / h; cam.aspect = a; cam.fov = Math.min(80, 2 * Math.atan(Math.tan(18 * Math.PI / 180) * Math.max(1, 1.42 / a)) * 180 / Math.PI); cam.updateProjectionMatrix(); renderer.setPixelRatio(Q.ratio); renderer.setSize(w, h, false); }
let dirty = false; addEventListener('resize', () => { if (test) resize(); else dirty = true; }); resize(); // 大きさの変更は次の描画の直前に行う（描いた直後に変えると、1こま画面が消える）

if (test && q.has('snap')) { SNAP.enter = +q.get('snap'); SNAP.keep = SNAP.enter + 40; } if (test && q.has('other')) SNAP.other = +q.get('other'); // 吸着範囲の比較試験用
const audio = new Audio(); let game, raf = 0, last = 0, acc = 0, since = 0, ready = false, frames = 0;
const wipe = k => { const e = el('w'); e.style.opacity = k; e.style.display = k > 0 ? 'block' : 'none'; };
function draw() { upload(renderer); renderer.info.reset(); renderer.render(scene, cam); }
function step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) game.update(dt); }
function loop(t) {
  raf = requestAnimationFrame(loop); if (!last) { last = t; return; } const d = t - last; last = t; acc += Math.min(100, d); since += d; const S = 1000 / 60; let n = 0; while (acc >= S * .92 && n < 4) { game.update(1 / 60); acc -= S; n++; } if (n === 4) acc = 0; if (acc < 0) acc = 0; if (!n) return;
  audio.mood = game.mode === 'party' || game.mode === 'free' ? 'party' : ['morning', 'dusk', 'night'][game.stage]; audio.update();
  if (dirty) { dirty = false; resize(); } if (Q.ratio < 1.35) { renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = !(frames & 1); } else renderer.shadowMap.autoUpdate = true; draw(); frames++; if (Q.tick(since)) dirty = true; since = 0;
}
let first = +(q.get('stage') || 0); try { if (sessionStorage.getItem('q01-resume')) { sessionStorage.removeItem('q01-resume'); if (!q.has('stage')) first = clampStage(+sessionStorage.getItem('q01-stage')); } } catch { }
function clampStage(n) { return n >= 0 && n <= 2 ? n | 0 : 0; }
function start() {
  const t0 = performance.now(); const W = buildWorld(scene); initSnow(); game = new Game({ W, scene, cam, sun, hemi, renderer, audio, wipe, ux: q.get('ux') || 'dual-snap', stage: first, seed: +(q.get('seed') || (test ? 7 : Date.now() % 1e9)) });
  // 使う材質を先に準備し、遊び始めの引っかかりを防ぐ
  const gh = game.makeGhost(game.items[0]), hid = []; scene.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } }); game.update(1 / 60); const vis = new Map(); scene.traverse(o => { if (o.isMesh) { vis.set(o, [o.frustumCulled, o.visible]); o.frustumCulled = false; o.visible = true; } }); if (!noDraw) { renderer.compile(scene, cam); draw(); } for (const [o, [f, v]] of vis) { o.frustumCulled = f; o.visible = v; } for (const o of hid) o.visible = false; scene.remove(gh); game.reset(first); game.update(1 / 60); if (!noDraw) draw();
  ready = true; const L = el('l'); L.style.opacity = 0; setTimeout(() => L.remove(), 700); if (!test) raf = requestAnimationFrame(loop); window.__boot = Math.round(performance.now() - t0);
}
document.addEventListener('visibilitychange', () => { last = 0; if (audio.ctx) document.hidden ? audio.ctx.suspend() : audio.ctx.resume(); });
// 描画の土台が失われたら、同じ段から読み直す
// （失い続けるときは、読み直しをくり返さず間をあける）
let going = false; const reload = () => { if (going) return; going = true; let wait = 0; try { const L = JSON.parse(sessionStorage.getItem('q01-reloads') || '[]').filter(t => Date.now() - t < 60e3); if (L.length >= 3) wait = 60e3; L.push(Date.now() + wait); sessionStorage.setItem('q01-reloads', JSON.stringify(L)); sessionStorage.setItem('q01-resume', '1'); } catch { } setTimeout(() => location.reload(), wait); }; canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); setTimeout(reload, 2500); }); canvas.addEventListener('webglcontextrestored', () => { going = false; try { sessionStorage.removeItem('q01-reloads'); } catch { } reload(); }); document.addEventListener('visibilitychange', () => { if (!document.hidden && renderer.getContext().isContextLost()) reload(); });
requestAnimationFrame(() => setTimeout(start, 30));

// 検証用の窓口（画面には出ない）
window.__game = { ready: () => ready, state: () => ({ ...game.state(), ratio: Q.ratio, frames }), step, draw: () => { draw(); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }, goStage: n => game.reset(n), get g() { return game; }, log: () => game.log, STAGES, U, THREE };
