// ?shot=<name>&house=<name>&time=<name>&lod=near|middle|far&size=1024&maps=gpu|maps&snow=0..1
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/jsm/controls/OrbitControls.js';
import { assemble, surfaceSet, yard } from '../house.js';
import { HOUSES } from '../houses.js';
import { makeLight } from './light.js';
import { makeSurfaces, mount } from './stage.js';
import { weather } from './materials.js';
import { SHOTS } from './shots.js';

const q = new URLSearchParams(location.search), shot = SHOTS[q.get('shot') || 'mid-front'], name = q.get('house') || shot.house || 'cottage', house = HOUSES[name], lod = q.get('lod') || 'near', size = +(q.get('size') || 1024);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(shot.fov || 32, innerWidth / innerHeight, 0.05, 1000); const set = surfaceSet(house.surfaces); set.names = Object.fromEntries(Object.keys(set.recipes).map((k) => [k, `${name}_${k}`]));
weather.snow.value = +(q.get('snow') || shot.snow || 0); makeLight(renderer, scene, q.get('time') || shot.time || 'afternoon', { shadow: shot.shadow || 4096, reach: shot.reach || 9 });
const { surfaces, times } = await makeSurfaces(renderer, set, { size, from: q.get('maps') || 'gpu' });
let t = performance.now(); const b = assemble(house, { lod, set }); const parts = performance.now() - t; const houseTris = b.triangles; if (q.get('yard') !== '0') yard(b, set.resolved, { house, grass: +(q.get('grass') || 1) });
const m = mount(renderer, scene, b, surfaces); camera.position.set(...shot.eye); const controls = new OrbitControls(camera, renderer.domElement); controls.target.set(...shot.look); controls.maxPolarAngle = 1.56; controls.minDistance = 0.5; controls.maxDistance = 40; controls.update();
const draw = () => renderer.render(scene, camera); draw(); controls.addEventListener('change', draw); addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); draw(); });
window.info = { house: name, lod, bakeMs: times, partsMs: Math.round(parts), ...m.times, houseTris, tris: b.triangles, bySlot: Object.fromEntries(Object.entries(b.slots).map(([k, s]) => [k, s.idx.length / 3])), calls: renderer.info.render.calls }; window.scene3 = { renderer, scene, camera, controls, draw, m, set, surfaces, THREE }; requestAnimationFrame(() => { draw(); window.done = true; });
