// 開発用: 造形の一覧を撮る
import * as THREE from 'three';
import { THEMES, makeEnv } from '../../src/world.js';
import { makeLandmark, TYPES } from '../../src/landmarks.js';
import { uber, ok } from '../../src/kit.js';
const t0 = performance.now();
const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); document.body.append(r.domElement); r.setSize(innerWidth, innerHeight); r.toneMapping = THREE.ACESFilmicToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
const th = THEMES[+(new URLSearchParams(location.search).get('t') || 0)]; r.toneMappingExposure = th.exposure;
const s = new THREE.Scene(); s.background = th.sandA.clone(); s.environment = makeEnv(r, th).texture; s.environmentIntensity = th.envI;
const sun = new THREE.DirectionalLight(th.sun, th.sunI); sun.position.set(...th.sunDir).multiplyScalar(1.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8 }); sun.shadow.normalBias = 0.03; s.add(sun, new THREE.HemisphereLight(th.hemiS, th.hemiG, th.hemiI));
const cam = new THREE.PerspectiveCamera(26, innerWidth / innerHeight, 0.1, 100); cam.position.set(0, 9.6, 9.4); cam.lookAt(0, 0.3, 0);
const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: th.sandA, roughness: 1 })); fl.receiveShadow = true; s.add(fl);
window.go = async (list) => { list.forEach((o, i) => { o.position.set((i % 5 - 2) * 1.75, 0, ((i / 5 | 0) - 1) * 2); s.add(o); }); };
const extra = window.EXTRA; const items = extra ? extra() : TYPES.map((t) => makeLandmark(t).group); go(items); r.render(s, cam);
window.READY = { ms: performance.now() - t0, tris: r.info.render.triangles };
