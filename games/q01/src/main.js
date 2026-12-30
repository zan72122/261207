import * as THREE from 'three';
import { U } from './look.js';
import { buildWorld, STAGES } from './world.js';
import { initSnow, upload, forceReupload } from './terrain.js';
import { Game } from './game.js';
import { Audio } from './audio.js';
import { SNAP } from './input.js';

const q = new URLSearchParams(location.search), test = q.has('test'), noDraw = q.has('nodraw');
const el = id => document.getElementById(id), canvas = el('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', stencil: false });
renderer.toneMapping = THREE.NeutralToneMapping; renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.info.autoReset = false;
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1.4, .5, 240), sun = new THREE.DirectionalLight(0xffffff, 1), hemi = new THREE.HemisphereLight(); scene.add(sun, sun.target, hemi); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.normalBias = .035; sun.shadow.bias = -.0004; sun.shadow.radius = 2.4;

// 解像度は端末の余力に合わせて自動で上下させる
const DPR = Math.min(window.devicePixelRatio || 1, 2); let ratio = q.has('dpr') ? +q.get('dpr') : Math.min(DPR, 1.6);
function resize() { const w = innerWidth, h = innerHeight, a = w / h; cam.aspect = a; cam.fov = Math.min(80, 2 * Math.atan(Math.tan(18 * Math.PI / 180) * Math.max(1, 1.42 / a)) * 180 / Math.PI); cam.updateProjectionMatrix(); renderer.setPixelRatio(ratio); renderer.setSize(w, h, false); }
addEventListener('resize', resize); resize();

if (test && q.has('snap')) { SNAP.enter = +q.get('snap'); SNAP.keep = SNAP.enter + 40; } // 吸着範囲の比較試験用
const audio = new Audio(); let game, raf = 0, last = 0, acc = 0, ema = 16, slow = 0, fast = 0, ready = false, frames = 0;
const wipe = k => { const e = el('w'); e.style.opacity = k; e.style.display = k > 0 ? 'block' : 'none'; };
function draw() { upload(renderer); renderer.info.reset(); renderer.render(scene, cam); }
function step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) game.update(dt); }
function loop(t) {
  raf = requestAnimationFrame(loop); if (!last) { last = t; return; } const d = Math.min(100, t - last); last = t; acc += d; const S = 1000 / 60; let n = 0; while (acc >= S * .92 && n < 4) { game.update(1 / 60); acc -= S; n++; } if (n === 4) acc = 0; if (acc < 0) acc = 0; if (!n) return; audio.mood = game.mode === 'party' || game.mode === 'free' ? 'party' : ['morning', 'dusk', 'night'][game.stage]; audio.update(); draw(); frames++;
  ema += (d - ema) * .06; if (ema > 20.5) { slow++; fast = 0; } else if (ema < 17.4) { fast++; slow = 0; } else slow = fast = 0; if (slow > 45 && ratio > .85) { ratio = Math.max(.85, ratio - .15); slow = 0; ema = 16.7; resize(); } else if (fast > 600 && ratio < DPR && !loop.cap) { const r0 = ratio; ratio = Math.min(DPR, ratio + .1); fast = 0; if (loop.down) loop.cap = true; resize(); } if (slow > 0 && fast === 0 && ratio < DPR) loop.down = true;
}
function start() {
  const t0 = performance.now(); const W = buildWorld(scene); initSnow(); game = new Game({ W, scene, cam, sun, hemi, renderer, audio, wipe, ux: q.get('ux') || 'dual-snap', stage: +(q.get('stage') || 0), seed: +(q.get('seed') || (test ? 7 : Date.now() % 1e9)) });
  // 使う材質を先に準備し、遊び始めの引っかかりを防ぐ
  const hid = []; scene.traverse(o => { if (!o.visible) { hid.push(o); o.visible = true; } }); game.update(1 / 60); const vis = new Map(); scene.traverse(o => { if (o.isMesh) { vis.set(o, [o.frustumCulled, o.visible]); o.frustumCulled = false; o.visible = true; } }); if (!noDraw) { renderer.compile(scene, cam); draw(); } for (const [o, [f, v]] of vis) { o.frustumCulled = f; o.visible = v; } for (const o of hid) o.visible = false; game.reset(+(q.get('stage') || 0)); game.update(1 / 60); if (!noDraw) draw();
  ready = true; const L = el('l'); L.style.opacity = 0; setTimeout(() => L.remove(), 700); if (!test) raf = requestAnimationFrame(loop); window.__boot = Math.round(performance.now() - t0);
}
document.addEventListener('visibilitychange', () => { last = 0; if (audio.ctx) document.hidden ? audio.ctx.suspend() : audio.ctx.resume(); });
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); cancelAnimationFrame(raf); }); canvas.addEventListener('webglcontextrestored', () => { forceReupload(); location.reload(); });
requestAnimationFrame(() => setTimeout(start, 30));

// 検証用の窓口（画面には出ない）
window.__game = { ready: () => ready, state: () => ({ ...game.state(), ratio, frames }), step, draw: () => { draw(); return { calls: renderer.info.render.calls, tris: renderer.info.render.triangles }; }, goStage: n => game.reset(n), get g() { return game; }, log: () => game.log, STAGES, U, THREE };
