import * as THREE from 'three';
import { Renderer } from './engine/render.js';
import { Sky, HOURS } from './engine/sky.js';
import { World } from './engine/world.js';
import { U } from './engine/shading.js';
import * as A from './engine/assets.js';
import { Princess, loadCast } from './game/princess.js';

const cv = document.getElementById('c'), q = new URLSearchParams(location.search);
const R = new Renderer(cv); const dpr = +(q.get('dpr') ?? Math.min(window.devicePixelRatio || 1, 1.6));
const fit = () => R.size(window.innerWidth, window.innerHeight, dpr); fit(); addEventListener('resize', fit);
const bar = document.getElementById('bar'); const tick = setInterval(() => { bar.style.strokeDashoffset = 260 * (1 - A.progress()); }, 200);
const [sky0, sky1, puff] = await Promise.all([A.texture('sky0.webp', { wrapT: THREE.ClampToEdgeWrapping }), A.texture('sky1.webp', { wrapT: THREE.ClampToEdgeWrapping }), A.texture('puff.webp', { repeat: false })]);
const sky = new Sky(R, { sky0, sky1, puff }); const world = await new World(R, sky).load(); clearInterval(tick);
sky.set(q.get('hour') ?? 'morning'); const cast = await loadCast(); const princess = new Princess(world, cast); princess.pos.set(0, 0, 7);
document.body.classList.add('on');
const G = window.__p02 = { princess, R, sky, world, U, THREE, HOURS, look(p, t, fov = 50) { R.cam.fov = fov; R.cam.updateProjectionMatrix(); R.cam.position.set(...p); R.cam.lookAt(...t); R.focus.set(...t); }, frame(dt = .016) { U.uTime.value += dt; princess.update(dt, this.sp ?? 0); this.drawBirds?.(); R.render(dt); }, ready: true };
G.cast = cast; if (q.has('dev')) (await import('./dev.js')).dev(G);
G.look([0, 1.7, 7.6], [0, 2.4, 0], 58); if (!q.has('still')) { let last = performance.now(); const loop = (t) => { const dt = Math.min(.05, (t - last) / 1000); last = t; G.frame(dt); requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
