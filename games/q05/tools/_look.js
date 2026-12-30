import * as THREE from 'three'; import { Pipeline, makeTiles, U } from '/home/user/261207/games/q05/src/gfx.js'; import { World } from '/home/user/261207/games/q05/src/world.js'; import { creature } from '/home/user/261207/games/q05/src/models.js';
const cv = document.createElement('canvas'); document.body.append(cv); makeTiles(); const p = new Pipeline(cv); const w = window.w = new World(p); const cam = window.cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .3, 900); p.size(innerWidth, innerHeight, window.DPR || 1); w.mood(0); w.aim(1, 0, 11);
window.THREE_ = THREE; window.U_ = U; window.creature = n => { const c = creature(n, w.mat); w.A.add(c); return c; };
window.look = (a, b, f) => { cam.position.set(...a); cam.fov = f || 40; cam.updateProjectionMatrix(); cam.lookAt(...b); };
window.sim = n => { for (let i = 0; i < n; i++) { w.sea.step(1 / 60); w.rip.step(1 / 60); w.pools.forEach(q => q.step(1 / 60)); w.updateShore(1 / 60); w.drops.step(1 / 60, () => false); U.uTime.value = w.sea.t; } };
window.shot = () => { w.syncBottle(); w.upload(); p.render(w.A, w.B, cam, w.exp); }; window.ready = 1;
