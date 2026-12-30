// 造形を眺めるための簡単な入口（検査用）
import * as T from 'three';
import { makeWorld } from './engine/world.js';
import { U } from './engine/common.js';
import { blob } from './engine/assets.js';
import { Folk } from './engine/people.js';
import { M3 } from './engine/rig.js';
import { setDay, Day } from './engine/sky.js';
const cv = document.querySelector('canvas');
makeWorld(cv).then(async w => { const PB = await blob('people'); const F = window.F = {}; let ix = 0; for (const n of ['hime', 'miller', 'baker', 'boy']) if (PB[n]) { const f = F[n] = new Folk(PB, n, w.scene); f.rig.begin([0, 0, 0], {}); f.commit(); f.m.position.set(-2 + ix++ * 1.1, 0, 2); f.m.position.y = w.gy(f.m.position.x, 2); f.u.uEnv.value.set(.95, .1, 0); }
 window.V = w; window.U = U; w.V.parts.cloth0.u.uClo.value = 1; w.V.parts.cloth1.u.uClo.value = 1; w.V.parts.cloth2.u.uClo.value = 1; w.V.parts.cloth3.u.uClo.value = 1;
  window.shot = (t, p, a, fov = 46, time = 10) => { setDay(t); U.uTime.value = time; U.uGrp.value.fill(t < .6 || t > 2.7 ? 1 : .12); U.uLzB.value = Day.lamp * (t < .6 || t > 2.7 ? 1 : .1); w.cam.fov = fov; w.cam.position.set(...p); w.cam.lookAt(new T.Vector3(...a)); w.focus.set(...a); const d = new T.Vector3(...a).sub(w.cam.position); w.focus.copy(w.cam.position).addScaledVector(d.normalize(), 11); w.resize(innerWidth, innerHeight, 1); w.update(.016); w.render(); w.r.getContext().finish(); return { ...w.r.info.render }; }; window.ready = true; });
