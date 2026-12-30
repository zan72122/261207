// ?shot=<name>&house=<name>&time=<name>&lod=near|middle|far&size=1024&maps=gpu|maps&snow=0..1&view=sky|albedo|normal
import * as THREE from 'three';
import { OrbitControls } from '../../vendor/jsm/controls/OrbitControls.js';
import { assemble, surfaceSet, yard } from '../house.js';
import { HOUSES } from '../houses.js';
import { makeLight } from './light.js';
import { makeSurfaces, mount } from './stage.js';
import { weather } from './materials.js';
import { SHOTS } from './shots.js';

const q = new URLSearchParams(location.search), three = (k) => q.get(k)?.split(',').map(Number), base = SHOTS[q.get('shot') || 'mid-front'], shot = { ...base, eye: three('eye') || base.eye, look: three('look') || base.look, fov: +(q.get('fov') || base.fov) }, name = q.get('house') || shot.house || 'cottage', house = HOUSES[name], lod = q.get('lod') || 'near', size = +(q.get('size') || 1024);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(shot.fov || 32, innerWidth / innerHeight, 0.05, 1000); const set = surfaceSet(house.surfaces);
weather.snow.value = +(q.get('snow') || shot.snow || 0); makeLight(renderer, scene, q.get('time') || shot.time || 'afternoon', { shadow: shot.shadow || 4096, reach: shot.reach || 9 });
const { surfaces, times } = await makeSurfaces(renderer, set, { size, from: q.get('maps') || 'gpu' });
let t = performance.now(); const b = assemble(house, { lod, set }); const parts = performance.now() - t; const houseTris = b.triangles; if (q.get('yard') !== '0') yard(b, set.resolved, { house, grass: +(q.get('grass') || 1) });
const m = mount(renderer, scene, b, surfaces); camera.position.set(...shot.eye); const controls = new OrbitControls(camera, renderer.domElement); controls.target.set(...shot.look); controls.maxPolarAngle = 1.56; controls.minDistance = 0.5; controls.maxDistance = 40; controls.update();
// ?view=sky|albedo|normal shows one layer on its own, for finding what a stain comes from.
const view = q.get('view'); if (view) for (const o of m.group.children) { const src = o.material; o.material = view === 'normal' ? new THREE.MeshNormalMaterial() : new THREE.MeshBasicMaterial({ map: view === 'albedo' ? src.map : null, vertexColors: true, toneMapped: false }); if (view === 'sky') { const s = o.geometry.attributes.sky, c = new Float32Array(s.count * 3); for (let i = 0; i < s.count; i++) c.fill(s.getX(i) ** 2.2, i * 3, i * 3 + 3); o.geometry.setAttribute('color', new THREE.BufferAttribute(c, 3)); } }
const draw = () => renderer.render(scene, camera); draw(); controls.addEventListener('change', draw); addEventListener('resize', () => { camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix(); renderer.setSize(innerWidth, innerHeight); draw(); });
window.info = { house: name, lod, bakeMs: times, partsMs: Math.round(parts), ...m.times, houseTris, tris: b.triangles, bySlot: Object.fromEntries(Object.entries(b.slots).map(([k, s]) => [k, s.idx.length / 3])), calls: renderer.info.render.calls }; window.scene3 = { renderer, scene, camera, controls, draw, m, set, surfaces, THREE }; requestAnimationFrame(() => { draw(); window.done = true; });
