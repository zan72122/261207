import * as THREE from 'three';
import { Animal } from './animals.js'; import { ok, v3 } from './util.js'; import { G } from './fur.js';
const q = new URLSearchParams(location.search), kinds = (q.get('k') || 'usagi').split(','), mood = q.get('m') || 'ok';
const R = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); R.setSize(innerWidth, innerHeight); document.body.style.margin = 0; document.body.appendChild(R.domElement);
R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
const S = new THREE.Scene(); S.background = ok(.80, .05, 140); const C = new THREE.PerspectiveCamera(30, innerWidth / innerHeight, .1, 100); const N = kinds.length, W = Math.min(N, 5); C.position.set(+(q.get('cx') || 0), 2.0, W * 2.6 + 3.2); C.lookAt(0, 1.15 - (N > 5 ? 1.2 : 0), 0);
const sun = new THREE.DirectionalLight(ok(.97, .05, 80), 3.2); sun.position.set(-3, 6, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6 }); sun.shadow.bias = -.002; sun.shadow.normalBias = .03; S.add(sun, new THREE.HemisphereLight(ok(.88, .05, 230), ok(.6, .07, 110), 1.6));
const fl = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshLambertMaterial({ color: ok(.62, .08, 130) })); fl.rotation.x = -Math.PI / 2; fl.receiveShadow = true; S.add(fl);
const t0 = performance.now(); let tri = 0; const A = kinds.map((k, i) => { const a = new Animal(k, +(q.get('s') || 18)); a.root.position.set((i % W - (Math.min(N, W) - 1) / 2) * 2.35, i >= W ? -2.6 : 0, i >= W ? 1.5 : 0); a.root.rotation.y = +(q.get('ry') || 0); a.setMood(mood); S.add(a.root); return a; });
window.info = { build: performance.now() - t0 };
G.uSunV.value.copy(sun.position).normalize(); for (let i = 0; i < 60; i++) for (const a of A) { a.blinkIn = 9; a.update(1 / 30); }
const t1 = performance.now(); R.render(S, C); R.getContext().finish(); window.info.frame = performance.now() - t1; window.info.tris = R.info.render.triangles; window.info.calls = R.info.render.calls; window.ready = true;
