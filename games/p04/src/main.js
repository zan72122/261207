import * as THREE from 'three';
import { G, L, initLight, setTimeOfDay, syncLamps } from './light.js';
import { world, loadWorld, onProgress, setShutter, mem } from './world.js';
import { initProbes, stats, sampleProbe, zoneWeights } from './probes.js';
import { makeSky } from './sky.js'; import { makeNature } from './nature.js'; import { Post } from './post.js'; import { initDyn, ShadowMap } from './dyn.js'; import { makePrincess } from './princess.js'; import { initProps } from './props.js'; import { startGame } from './game.js'; import { makeHud, loader } from './hud.js'; import { makeAudio } from './audio.js'; import { SEM } from './semantics.js'; import { bench, makeBench } from './bench.js';
const Q = new URLSearchParams(location.search), SHOT = Q.has('shot');
export const app = { q: Q, t: 0, tod: 0, dynOn: true, SEM };
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: SHOT });
renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false; renderer.setPixelRatio(1);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1.33, .08, 2400); camera.layers.enable(1); const post = new Post(renderer);
Object.assign(app, { renderer, scene, camera, post, world, L, G, mem, stats, THREE, sampleProbe, zoneWeights, setTimeOfDay, syncLamps, makeBench });
// 画素の細かさ：重いときだけ段階的に落とす（iPad Pro 2020 は 2388×1668。既定は 1.5倍＝1791×1251）
const DPR = [1.5, 1.3, 1.12, 1]; let lvl = 0;
export function fit() { const w = innerWidth, h = innerHeight, d = Q.has('dpr') ? +Q.get('dpr') : Math.min(DPR[lvl], devicePixelRatio || 1); renderer.setSize(w * d | 0, h * d | 0, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(w * d | 0, h * d | 0, Q.has('msaa') ? +Q.get('msaa') : 4); app.dpr = d; app.sky && (app.sky.userData.stars.material.uniforms.uPx.value = d); }
const sc = new THREE.Vector3();
app.draw = (t, tod, ex) => {
  if (t !== undefined) G.uTime.value = t; setTimeOfDay(tod); syncLamps(); setShutter(app.game ? app.game.shut : Math.min(1, Math.max(0, (tod - .7) / .3))); post.exposure = ex; post.mF.uniforms.bl.value = .9 / Math.sqrt(Math.max(1, ex)); app.nature.lod(camera.position, 1); renderer.info.reset();
  const p = app.hime.pos, n = tod > .62; if (app.dynOn) { app.hime.rig.update(p.x, p.y, p.z, app.dt || 1); const k = Math.max(0, 1 - Math.abs(tod - .62) * 14); G.uShS.value.set(n ? 0 : 1 - k, n ? 1 - k : 0, 0); G.uOcc.value[0].set(p.x, p.y + .16, p.z, .30); app.shadow.render(app.dyn, sc.set(p.x, p.y + .5, p.z), n); } else G.uShS.value.set(0, 0, 0);
  post.render(scene, camera, app.dynOn ? app.dyn : null);
};
// 一こま。撮影と試験では外から手で進める
app.step = (dt, draw = true) => { const g = app.game; app.dt = dt; const ex = g.step(dt); if (draw) app.draw(undefined, g.tod, ex); else { setTimeOfDay(g.tod); syncLamps(); const p = app.hime.pos; app.hime.rig.update(p.x, p.y, p.z, dt); } };
app.look = (p, yaw, pitch, fov = 50) => { camera.position.set(...p); camera.rotation.set(pitch * Math.PI / 180, -yaw * Math.PI / 180, 0, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
app.place = (x, z, yawDeg, pose = 'idle', n = 60) => { const h = app.hime; h.pos.set(x, world.height(x, z), z); h.yaw = yawDeg * Math.PI / 180; h.setPose(pose); h.rig.first = true; for (let i = 0; i < n; i++) h.update(1 / 30); };
async function boot() {
  const ld = loader(); onProgress(p => ld.set(p * .92)); await loadWorld(renderer, Q.has('an') ? +Q.get('an') : 4); const h = world.h; initLight(h); initProbes(h, world.probe.data, world.height); app.sky = makeSky(); scene.add(app.sky, world.group); app.nature = makeNature(world); scene.add(app.nature.group);
  await initDyn(renderer); app.dyn = new THREE.Scene(); app.shadow = new ShadowMap(renderer); app.hime = await makePrincess(app.dyn); await initProps(); const hud = makeHud(), audio = makeAudio(); app.audio = audio; app.hud = hud; const g = await startGame(app, hud, audio); fit(); addEventListener('resize', fit);
  // 最初の一こまで全部のシェーダを作り終えてから幕を上げる
  g.begin(); app.step(1 / 60); app.dynAll && app.dynAll(); ld.set(1); app.ready = true; if (SHOT) { ld.done(); return; } setTimeout(() => ld.done(), 350);
  if (Q.has('bench')) return bench(app);
  let last = performance.now(), acc = 0, n = 0, bad = 0; const loop = now => { requestAnimationFrame(loop); const raw = (now - last) / 1000; last = now; app.step(Math.min(.05, Math.max(.001, raw))); if (raw < .2 && !document.hidden) { acc += raw; n++; if (n === 90) { const f = acc / n; app.fps = 1 / f; if (f > 1 / 47 && lvl < DPR.length - 1 && !Q.has('dpr')) { if (++bad >= 2) { lvl++; bad = 0; fit(); } } else bad = 0; n = 0; acc = 0; } } }; requestAnimationFrame(loop);
}
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); setTimeout(() => location.reload(), 400); });
window.__app = app; boot().catch(e => { console.error(e); window.__err = String(e.stack || e); });
