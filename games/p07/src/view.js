// 造形を眺めるための簡単な入口（検査用）
import * as T from 'three';
import { makeWorld } from './engine/world.js';
import { U } from './engine/common.js';
import { blob } from './engine/assets.js';
import { Folk } from './engine/people.js';
import { Actor } from './game/actor.js';
import { Herd } from './engine/herd.js';
import { M3 } from './engine/rig.js';
import { setDay, Day } from './engine/sky.js';
const cv = document.querySelector('canvas');
makeWorld(cv).then(async w => { const PB = await blob('people'); const F = window.F = {}, AC = window.AC = {}; let ix = 0; for (const n of ['hime', 'miller', 'baker', 'boy']) if (PB[n]) { const f = F[n] = new Folk(PB, n, w.scene); const a = AC[n] = new Actor(f); a.x = a.px = -2 + ix++ * 1.1; a.z = a.pz = 2; a.y = w.gy(a.x, a.z); a.update(.016); f.u.uEnv.value.set(.95, .1, 0); }
 const HB = await blob('herd'); const bh = new Herd(HB, ['bird0', 'bird1', 'bird2'], w.scene, 256, 'bird', [7, 22]), sh = new Herd(HB, ['sheep0', 'sheep1', 'sheep2'], w.scene, 256, 'sheep', [9, 26]), fh = new Herd(HB, ['butterfly'], w.scene, 32, 'fly', [1]);
  w.herd = () => { const c = U.uCam.value; bh.begin(c); sh.begin(c); fh.begin(c); for (let i = 0; i < 40; i++) { const x = -3.6 + (i % 8) * .22, z = -4.2 + (i / 8 | 0) * .24, fl = i % 5 === 4; bh.add(x, w.gy(x, z) + .31 + (fl ? .7 : 0), z, i * 1.7, .2, .2, 1, fl ? 1 : 0, i % 4, 1.15, i % 3 === 0 ? 1 : 0, i * .137, Math.sin(i) * .8); } for (let i = 0; i < 12; i++) { const x = 1 + (i % 4) * 1.1, z = -3 + (i / 4 | 0) * 1.1; sh.add(x, w.gy(x, z), z, i * .8 + 1, i * .13, i % 3 === 0 ? 1 : 0, i % 4 === 1 ? 1. : 0, .2, i % 3, i % 5 === 0 ? .62 : 1, i % 2 ? 1 : .4, i * .21, i % 6 === 5 ? 1 : 0); } for (let i = 0; i < 6; i++) fh.add(-3 + i * .3, 1.0, -2.2, i, 0, 0, 1, 0, i % 3, 1.2, 0, i * .3); bh.end(); sh.end(); fh.end(); };
  window.V = w; window.U = U; w.V.parts.cloth0.u.uClo.value = 1; w.V.parts.cloth1.u.uClo.value = 1; w.V.parts.cloth2.u.uClo.value = 1; w.V.parts.cloth3.u.uClo.value = 1;
  window.shot = (t, p, a, fov = 46, time = 10) => { setDay(t); U.uTime.value = time; U.uGrp.value.fill(t < .6 || t > 2.7 ? 1 : .12); U.uLzB.value = Day.lamp * (t < .6 || t > 2.7 ? 1 : .1); w.cam.fov = fov; w.cam.position.set(...p); w.cam.lookAt(new T.Vector3(...a)); w.focus.set(...a); const d = new T.Vector3(...a).sub(w.cam.position); w.focus.copy(w.cam.position).addScaledVector(d.normalize(), 11); w.resize(innerWidth, innerHeight, 1); w.update(.016); w.herd(); w.render(); w.r.getContext().finish(); return { ...w.r.info.render }; }; window.pose = (n, fn, T = 1, dt = 1 / 60) => { const a = AC[n]; new Function('a', fn)(a); for (let t = 0; t < T; t += dt) a.update(dt); }; window.ready = true; });
