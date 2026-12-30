import * as THREE from 'three';
import { G, L, initLight, setTimeOfDay, syncLamps } from './light.js';
import { world, loadWorld, onProgress, setShutter, mem } from './world.js';
import { initProbes, zoneWeights } from './probes.js';
import { makeSky } from './sky.js'; import { makeNature } from './nature.js'; import { Post } from './post.js'; import { initDyn, ShadowMap } from './dyn.js'; import { makePrincess } from './princess.js';
const Q = new URLSearchParams(location.search);
export const app = { q: Q, t: 0, tod: 0 };
const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: Q.has('shot') });
renderer.autoClear = false; renderer.outputColorSpace = THREE.LinearSRGBColorSpace; renderer.info.autoReset = false; renderer.setPixelRatio(1);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(50, 1.33, .08, 2400); const post = new Post(renderer);
Object.assign(app, { renderer, scene, camera, post, world, L, G, mem });
export function fit() { const w = innerWidth, h = innerHeight, d = Q.has('dpr') ? +Q.get('dpr') : Math.min(1.5, devicePixelRatio || 1); renderer.setSize(w * d | 0, h * d | 0, false); canvas.style.width = w + 'px'; canvas.style.height = h + 'px'; camera.aspect = w / h; camera.updateProjectionMatrix(); post.resize(w * d | 0, h * d | 0, Q.has('msaa') ? +Q.get('msaa') : 4); app.dpr = d; app.sky && (app.sky.userData.stars.material.uniforms.uPx.value = d); }
async function boot() {
  await loadWorld(renderer, Q.has('an') ? +Q.get('an') : 4); const h = world.h; initLight(h); initProbes(h, world.probe.data, world.height); app.sky = makeSky(); scene.add(app.sky, world.group); app.nature = makeNature(world); scene.add(app.nature.group);
  await initDyn(renderer); app.dyn = new THREE.Scene(); app.dyn.matrixWorldAutoUpdate = true; app.shadow = new ShadowMap(renderer); app.hime = await makePrincess(app.dyn);
  fit(); addEventListener('resize', fit); app.ready = true;
}
app.look = (p, yaw, pitch, fov = 50) => { camera.position.set(...p); camera.rotation.set(pitch * Math.PI / 180, -yaw * Math.PI / 180, 0, 'YXZ'); camera.fov = fov; camera.updateProjectionMatrix(); camera.updateMatrixWorld(); };
app.draw = (t, tod, ex) => { G.uTime.value = t; setTimeOfDay(tod); syncLamps(); setShutter(Math.min(1, Math.max(0, (tod - .7) / .3))); post.exposure = ex; post.mF.uniforms.bl.value = .9 / Math.sqrt(Math.max(1, ex)); app.nature.lod(camera.position, 1); renderer.info.reset();
  if (app.hime.mesh.visible) { const p = app.hime.pos, n = tod > .62; app.hime.rig.update(p.x, p.y, p.z, app.dt || 1); G.uShS.value.set(n ? 0 : 1, n ? 1 : 0, 0); G.uOcc.value[0].set(p.x, p.y + .16, p.z, .30); app.shadow.render(app.dyn, new THREE.Vector3(p.x, p.y + .5, p.z), n); }
  post.render(scene, camera, app.dyn); };
app.place = (x, z, yawDeg, pose = 'idle', n = 60) => { const h = app.hime; h.pos.set(x, world.height(x, z), z); h.yaw = yawDeg * Math.PI / 180; h.setPose(pose); h.rig.first = true; for (let i = 0; i < n; i++) h.update(1 / 30); };
window.__app = app; boot().catch(e => { console.error(e); window.__err = String(e.stack || e); });
