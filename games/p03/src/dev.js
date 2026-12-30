import * as THREE from 'three';
import { U, noiseTexture } from './engine/common.js';
import * as A from './engine/assets.js';
import * as L from './world/layout.js';
import { buildTerrain, LAYERS } from './world/terrain.js';
import { Day, ShadowMap } from './world/sky.js';
import { river, sheet } from './world/water.js';
import { plant } from './world/plants.js';
import { Props } from './world/props.js';
import * as V from './world/village.js';
const PROPS = ['p00_wood', 'p01_newwood', 'p02_kaya', 'p03_arakabe', 'p04_shikkui', 'p05_ishigaki', 'p06_iwa', 'p07_sugi', 'p08_sakura', 'p09_take', 'p10_kago', 'p11_nuno'];
(async () => {
  const t0 = performance.now(), log = m => console.log(((performance.now() - t0) | 0) + 'ms ' + m); const r = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(innerWidth, innerHeight); document.body.appendChild(r.domElement); r.outputColorSpace = THREE.LinearSRGBColorSpace; r.info.autoReset = false;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 900); U.uNoise.value = noiseTexture(); L.build(); V.blocks(); log('layout');
  const [ta, tn, pa, pn, leaf] = await Promise.all([A.arrayTex(LAYERS.map(n => n + '_a.webp'), 1024, true), A.arrayTex(LAYERS.map(n => n + '_n.jpg'), 1024, false), A.arrayTex(PROPS.map(n => n + '_a.webp'), 512, true), A.arrayTex(PROPS.map(n => n + '_n.jpg'), 512, false), A.leafAtlas()]); log('tex');
  const day = new Day(scene); scene.add(buildTerrain(ta, tn, U)); log('terrain'); scene.add(river(day)); const P = L.POND; scene.add(sheet(day, { x0: P.x - P.r - .3, x1: P.x + P.r + .3, z0: P.z - P.r - .3, z1: P.z + P.r + .3, r: 1, n: 22 }, P.y)); const veg = plant(r, leaf, pa); log('plants ' + veg.n); scene.add(veg.group); const sm = new ShadowMap(r); sm.scene.add(veg.casters); const pr = await new Props(pa, pn).load('props.bin'); const vv = V.build(pr, scene, sm.scene, day); log('village ' + vv.tris); L.buildNav(); log('nav');
  window.D = { THREE, r, scene, cam, day, veg, sm, L, U, V, vv, pr, shot(px, pz, h, tx, ty, tz, t = 0, fov = 50) { day.set(t); pr.lit.value = Math.max(0, t - 1.6) / 1.4; cam.fov = fov; cam.updateProjectionMatrix(); cam.position.set(px, L.H(px, pz) + h, pz); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); U.uEye.value.copy(cam.position); U.uCut.value = 0; const f = new THREE.Vector3(tx, L.H(tx, tz), tz); sm.dirty = true; sm.render(f, (p, e) => veg.shadowSet(p, e)); veg.update(cam, true); r.info.reset(); r.render(scene, cam); return JSON.stringify({ ...r.info.render, ...veg.stats }); } }; document.title = 'ready';
})().catch(e => { console.error(e.stack); document.title = 'error'; });
