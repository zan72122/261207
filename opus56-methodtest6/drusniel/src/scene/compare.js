// ?kind=b4&glb=<url>&nodes=<regex>&clip=x0,y0,z0,x1,y1,z1&cut=<same>&eye=x,y,z&look=x,y,z&fov=&time=&snow=&house=<name|none>&at=x,y,z,yaw&colour=maps|vertex&own=<a GLB written by tools/export-glb.cjs>
import * as THREE from 'three';
import { assemble, surfaceSet } from '../house.js';
import { HOUSES } from '../houses.js';
import { makeLight } from './light.js';
import { makeSurfaces, mount } from './stage.js';
import { weather } from './materials.js';
import { loadB } from './bseries.js';
import { GLTFLoader } from '../../vendor/jsm/loaders/GLTFLoader.js';
import { paintVertices } from './paint.js';

const q = new URLSearchParams(location.search), nums = (k, d) => (q.get(k) || d).split(',').map(Number);
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; document.body.append(renderer.domElement);
const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(+(q.get('fov') || 32), innerWidth / innerHeight, 0.05, 1500); weather.snow.value = +(q.get('snow') || 0);
const name = q.get('house') || 'cottage', info = {}; let house = null;
if (name !== 'none') { const H = HOUSES[name], set = surfaceSet(H.surfaces); makeLight(renderer, scene, q.get('time') || 'afternoon'); scene.clear(); const { surfaces } = await makeSurfaces(renderer, set, { size: +(q.get('size') || 1024), from: q.get('maps') || 'gpu' }); const b = assemble(H, { lod: q.get('lod') || 'near', set }); house = mount(renderer, scene, b, surfaces); if (q.get('colour') === 'vertex') { paintVertices(renderer, house.geo, surfaces); for (const m of house.group.children) if (surfaces[m.name]) { const k = m.material; k.map = k.normalMap = k.roughnessMap = k.aoMap = null; k.roughness = 0.82; m.material = house.mats.snow.clone(); m.material.color.set(0xffffff); m.material.onBeforeCompile = house.mats.snow.onBeforeCompile; m.material.customProgramCacheKey = house.mats.snow.customProgramCacheKey; } } const [x, y, z, yaw] = nums('at', '0,0,0,0'); house.group.position.set(x, y, z); house.group.rotation.y = yaw * Math.PI / 180; info.houseTris = b.triangles; }
const { sun } = makeLight(renderer, scene, q.get('time') || 'afternoon', { reach: +(q.get('reach') || 26) }); const look = new THREE.Vector3(...nums('look', '0,3,0')); sun.target.position.copy(look); sun.position.add(look);
if (q.get('own')) { const g = await new GLTFLoader().loadAsync(q.get('own')); g.scene.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; o.material.transparent = false; } }); scene.add(g.scene); }
if (q.get('glb')) { const b = await loadB(q.get('glb'), q.get('kind') || 'b4', { nodes: new RegExp(q.get('nodes') || '.'), clip: q.get('clip') ? nums('clip') : null, cut: q.get('cut') ? nums('cut') : null }); scene.add(b.group); info.bTris = b.tris; info.names = b.names.length; }
camera.position.set(...nums('eye', '7,2,14')); camera.lookAt(look); renderer.render(scene, camera); info.calls = renderer.info.render.calls; window.info = info; window.scene3 = { renderer, scene, camera, THREE }; requestAnimationFrame(() => { renderer.render(scene, camera); window.done = true; });
