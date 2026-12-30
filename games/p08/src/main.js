import * as THREE from 'three';
import { U, Bus } from './shared.js';
import { loadPack } from './meshpack.js';
import { createWorld } from './world.js';
import { createShadows } from './shadows.js';
import { createWater } from './water.js';
import { createSky } from './sky.js';
import { createPost } from './post.js';
import { createCharacter } from './character.js';
import * as Animals from './animals.js';
import { createBoats } from './boats.js';
import { createItems } from './items.js';
import { createGame } from './game.js';
import { loadNav } from './nav.js';
import { createRig } from './camera.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { createHud } from './hud.js';

const Q = new URLSearchParams(location.search), DEV = Q.has('dev');      // ?dev : fixed resolution, no auto loop (used by the test tools)
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: 'high-performance' });
renderer.info.autoReset = false; renderer.toneMapping = THREE.NoToneMapping; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.setClearColor(0x050a18, 1);
const scene = new THREE.Scene(); scene.matrixWorldAutoUpdate = false;
const camera = new THREE.PerspectiveCamera(44, innerWidth / innerHeight, 0.12, 700);
const hud = createHud(document.getElementById('hud'), camera), audio = createAudio(), bus = new Bus();
const ctx = { renderer, scene, camera, U, bus, casters: [], staticCasters: [], anchors: null, meta: null, dom: canvas, quality: { lock: DEV }, audio };
const RES = ['fisher', 'granny', 'bridge', 'baker', 'child', 'clock', 'flower', 'ferry', 'light', 'sailor'];
const STYLE = { fisher: 'old', granny: 'old', bridge: 'heavy', baker: 'heavy', child: 'child', clock: 'old', flower: 'young', ferry: 'young', light: 'heavy', sailor: 'young' };

let dpr = Math.min(devicePixelRatio || 1, +(Q.get('dpr') || 1.6));
function resize() { const w = innerWidth, h = innerHeight; camera.aspect = w / h; camera.updateProjectionMatrix(); renderer.setPixelRatio(dpr); renderer.setSize(w, h, false); parts.post?.setSize(w, h, dpr); }
const parts = { hud, audio };
const track = (() => { const n = {}; return (k, p) => { n[k] = p; const v = Object.values(n); hud.progress(v.reduce((a, b) => a + b, 0) / 7); }; })();

async function boot() {
  ctx.onProgress = p => track('world', p * 3);
  ctx.anchors = await (await fetch('assets/anchors.json')).json();
  const [world, nav, pp, rp] = await Promise.all([createWorld(ctx), loadNav('assets/nav.bin'), loadPack('assets/princess.bin').then(r => (track('p', 1), r)), loadPack('assets/residents.bin').then(r => (track('r', 1), r)).catch(e => (console.warn('residents', e.message), { has: () => false }))]);
  track('world', 3); parts.world = world; parts.nav = nav; if (world.root && !world.root.parent) scene.add(world.root);
  parts.sky = createSky(ctx); parts.water = createWater(ctx); parts.shadows = createShadows(ctx); parts.post = createPost(ctx);
  for (const k of ['sky', 'water']) { const m = parts[k].mesh; if (m && !m.parent) scene.add(m); }
  if (parts.water.fountain && !parts.water.fountain.parent) scene.add(parts.water.fountain);
  const princess = parts.princess = createCharacter(ctx, pp, pp.names[0], { style: 'princess' }); scene.add(princess.root); parts.residents = {};
  for (const k of RES) if (rp.has(k)) { const c = parts.residents[k] = createCharacter(ctx, rp, k, { style: STYLE[k] }); scene.add(c.root); c.root.visible = false; }
  const tag = (n, kind) => { for (; n < ctx.casters.length; n++) ctx.casters[n].userData.kind ||= kind; };
  tag(0, 'resident'); princess.mesh.userData.kind = 'princess'; let n0 = ctx.casters.length;
  const boats = await createBoats(ctx, parts.water); tag(n0, 'boat'); n0 = ctx.casters.length;
  ctx.water = parts.water; const items = await createItems(ctx); tag(n0, 'item'); n0 = ctx.casters.length; const animals = Animals.createAnimals ? await Animals.createAnimals(ctx, nav) : { cats: [], gulls: [], pickables: [], update() {}, poke() {}, wakeCats() {}, setFollow() {}, counts: { cats: 0, gulls: 0 } }; tag(n0, 'animal');
  Object.assign(parts, { boats, items, animals }); track('d', 2);
  for (const p of [boats, items, animals]) if (p.root && !p.root.parent) scene.add(p.root);
  princess.lantern?.(items.lantern);
  parts.rig = createRig(ctx, nav);
  hud.fade = (to, s) => { fade.to = to; fade.k = 1 / Math.max(s, .01); };
  const game = parts.game = createGame(ctx, parts);
  resize(); addEventListener('resize', resize);
  createInput(canvas, { onTap: (x, y) => { audio.unlock(); if (mode === 'play') game.tap(x, y); }, onDrag: (dx, dy) => { if (mode === 'play') parts.rig.drag(dx, dy); }, onDown: () => { if (mode === 'play') parts.rig.down?.(); }, onUp: () => { if (mode === 'play') parts.rig.up?.(); }, onGesture: () => audio.unlock() });
  hud.onMute = m => audio.setVolume(m ? 0 : 1);
  document.addEventListener('visibilitychange', () => { document.hidden ? audio.suspend() : audio.resume(); last = 0; });
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); let n = 9; try { n = +sessionStorage.getItem('p08lost') || 0; sessionStorage.setItem('p08lost', n + 1); } catch { } if (n > 2) return; const go = () => location.replace(location.pathname + (n ? '?dpr=1' : '')); document.hidden ? document.addEventListener('visibilitychange', go, { once: true }) : setTimeout(go, 400); });   // at most three reloads, the later ones at low resolution
  setTimeout(() => { try { sessionStorage.removeItem('p08lost'); } catch { } }, 60000);
  const saved = game.savedStage?.() || 0;
  const begin = s => { audio.unlock(); mode = 'play'; hud.show(true); parts.rig.release?.(); parts.post.params.dof = 0; game.begin(s); };
  const start = () => hud.title(true, { saved: saved > 1, onGo: () => begin(saved || 1), onAgain: () => { game.reset?.(); begin(1); } });
  window.__p08 = { ctx, parts, frame, renderFrame, setShadow, begin: s => { hud.title(false); begin(s); }, setMode: m => { mode = m; }, step(n = 1, dt = 1 / 60) { for (let i = 0; i < n; i++) update(dt); }, get stats() { return stats; }, renderer, scene, camera, setDpr(v) { dpr = v; resize(); }, THREE };
  window.__game = { state: () => game.state(), counts: () => game.counts(), goStage: n => { hud.title(false); mode = 'play'; hud.show(true); game.goStage(n); }, tap: (x, y) => game.tap(x, y), step: window.__p08.step };
  game.prepare?.(); update(1 / 60); renderFrame(); hud.progress(1);
  start(); hud.ready(); if (!DEV) requestAnimationFrame(loop); window.__ready = true;
}
let mode = 'title', titleT = 0, last = 0; const fade = { v: 0, to: 0, k: 1 }; const vel = new THREE.Vector3(), prev = new THREE.Vector3();
function update(dt) {
  U.uTime.value += dt; const p = parts, pr = p.princess;
  if (mode === 'play') p.game.update(dt); else { titleT += dt; p.game.titleUpdate?.(dt); }
  pr.update(dt); for (const k in p.residents) { const c = p.residents[k]; if (c.root.visible) c.update(dt); }
  vel.copy(pr.pos).sub(prev).divideScalar(Math.max(dt, 1e-4)); if (vel.lengthSq() > 100) vel.set(0, 0, 0); prev.copy(pr.pos);
  p.animals.update(dt, pr.pos, pr.speed); p.boats.update(dt); p.items.update(dt, camera);
  if (mode === 'title') p.rig.title(titleT); p.rig.update(dt, pr.pos, vel); camera.updateMatrixWorld(); camera.matrixWorldInverse.copy(camera.matrixWorld).invert();
  p.world.update(dt, pr.pos); p.water.update(dt); p.sky.update(dt); audio.ambience(pr.pos); audio.update(dt); hud.update();
  if (fade.v !== fade.to) { const d = dt * fade.k; fade.v = Math.abs(fade.to - fade.v) <= d ? fade.to : fade.v + Math.sign(fade.to - fade.v) * d; p.post.params.fade = fade.v; }
}
const stats = { shadow: {}, reflect: {}, main: {}, post: {}, total: {} };
const snap = () => ({ draws: renderer.info.render.calls, tris: renderer.info.render.triangles });
const diff = (a, b) => ({ draws: b.draws - a.draws, tris: b.tris - a.tris });
function renderFrame() {
  scene.updateMatrixWorld(); renderer.info.reset(); const p = parts; const s0 = snap();
  p.shadows.render(p.princess.pos); const s1 = snap(); p.water.renderReflection(scene, camera); const s2 = snap();
  p.post.begin(); renderer.render(scene, camera); const s3 = snap(); p.post.end(); const s4 = snap();
  stats.shadow = diff(s0, s1); stats.reflect = diff(s1, s2); stats.main = diff(s2, s3); stats.post = diff(s3, s4); stats.total = diff(s0, s4);
}
function frame(dt = 1 / 60) { update(dt); renderFrame(); }
// off = no moon shadows at all, baked = light map only, hybrid = light map + moving casters (the game), dynamic = everything in shadow maps
function setShadow({ mode: m, res, every, lamp } = {}) {
  const s = parts.shadows; if (m) { s.setMode(m === 'off' || m === 'baked' ? 'none' : m); U.uBakeMoon.value = m === 'off' || m === 'dynamic' ? 0 : 1; }
  if (res) s.setRes(res); if (every) s.setEvery?.(every); if (lamp !== undefined) s.lampOn = lamp;
}
// resolution follows the measured frame time: down quickly, up rarely
let ema = 16, acc = 0, ups = 0;
function adapt(ms) { if (ctx.quality.lock) return; ema += (Math.min(ms, 100) - ema) * .04; acc += ms; if (acc < 1800) return; if (ema > 21 && dpr > 1) { dpr = Math.max(1, dpr - .2); acc = 0; ups++; resize(); } else if (ema < 17.4 && dpr < Math.min(devicePixelRatio, 1.8) && ups < 2) { dpr = Math.min(1.8, dpr + .1); acc = 0; resize(); } }
function loop(t) { requestAnimationFrame(loop); if (!last) { last = t; return; } const ms = t - last; if (ms < 14.5) return; last = t; if (document.hidden) return; let dt = Math.min(ms / 1000, .1); while (dt > 0) { const h = Math.min(dt, 1 / 30); update(h); dt -= h; } renderFrame(); if (!Q.has('dpr')) adapt(ms); }
boot().catch(e => { console.error(e?.stack || e); });
