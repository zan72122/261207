import * as THREE from 'three';
import { Renderer } from './engine/render.js';
import { Sky, HOURS } from './engine/sky.js';
import { World } from './engine/world.js';
import { U } from './engine/shading.js';
import * as A from './engine/assets.js';
import { loadCast } from './game/princess.js';
import { Game } from './game/game.js';

const cv = document.getElementById('c'), q = new URLSearchParams(location.search);
const R = new Renderer(cv); const dpr = +(q.get('dpr') ?? Math.min(window.devicePixelRatio || 1, 1.6)); if (q.has('dpr')) R.auto = false;
const fit = () => R.size(window.innerWidth, window.innerHeight, dpr); fit(); addEventListener('resize', fit); if (q.has('dpr')) R.scale = R.maxScale;
cv.addEventListener('webglcontextlost', (e) => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => location.reload()); // 描画の命令が失われたら、保存した所から開きなおす
const bar = document.getElementById('bar'); const tick = setInterval(() => { bar.style.strokeDashoffset = 260 * (1 - A.progress()); }, 150);
const [sky0, sky1, puff] = await Promise.all([A.texture('sky0.webp', { wrapT: THREE.ClampToEdgeWrapping }), A.texture('sky1.webp', { wrapT: THREE.ClampToEdgeWrapping }), A.texture('puff.webp', { repeat: false })]);
const sky = new Sky(R, { sky0, sky1, puff }); sky.set('morning'); const world = await new World(R, sky).load(); const cast = await loadCast(); clearInterval(tick); bar.style.strokeDashoffset = 0;
const G = new Game({ R, sky, world, cast, canvas: cv }); const P = window.__p02 = { G, R, sky, world, U, THREE, HOURS, ready: false,
  // 開発・検査用
  look(p, t, fov = 50) { R.cam.fov = fov; R.cam.updateProjectionMatrix(); R.cam.position.set(...p); R.cam.lookAt(...t); R.focus.set(...t); }, run(sec, dt = 1 / 30) { for (let i = Math.round(sec / dt); i > 0; i--) G.step(dt); }, frame(dt = 1 / 60) { G.step(dt); G.draw(dt); }, ms: { cpu: 0, frame: 16.7, n: 0 } };
if (q.has('dev')) (await import('./dev.js')).dev({ R, world, cast, ...P });
P.frame(1 / 60); R.spread = !q.has('still'); document.body.classList.add('on'); P.ready = true;
if (!q.has('still')) { let last = performance.now(); const loop = (t) => { requestAnimationFrame(loop); const raw = t - last, dt = Math.min(.05, Math.max(.001, raw / 1000)); last = t; const t0 = performance.now(); if (dt > .034) { G.step(dt / 2); G.step(dt / 2); } else G.step(dt); G.draw(dt); const m = P.ms; m.cpu += (performance.now() - t0 - m.cpu) * .05; m.frame += (Math.min(raw, 200) - m.frame) * .05; if (raw < 400) R.tune(Math.min(raw, 100)); }; requestAnimationFrame(loop); }
