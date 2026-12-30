import * as THREE from 'three';
import { PALETTES, applyPalette, U } from './look.js';
import { buildWorld, STAGES } from './world.js';
import { initSnow, upload, updateLights, setRamp, addSnowTarget, settle, carve } from './terrain.js';
const renderer = new THREE.WebGLRenderer({ antialias: true }); renderer.setSize(innerWidth, innerHeight); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap; renderer.toneMapping = +(location.hash.slice(1)||4); document.body.appendChild(renderer.domElement);
const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, innerWidth / innerHeight, .5, 220), sun = new THREE.DirectionalLight(), hemi = new THREE.HemisphereLight(); scene.add(sun, sun.target, hemi); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048);
const t0 = performance.now(); const W = buildWorld(scene); initSnow(); console.log('build ms', performance.now() - t0);
window.look = (st, pal, lit, depth, cp, cl) => {
  const S = STAGES[st], P = PALETTES[pal || S.pal]; applyPalette(P, scene, sun, hemi, renderer);
  cam.position.fromArray(cp || S.cam.p); cam.lookAt(...(cl || S.cam.l)); cam.updateMatrixWorld();
  sun.target.position.set(0, S.y, S.z); sun.position.set(...P.sunDir).normalize().multiplyScalar(40).add(sun.target.position); const c = sun.shadow.camera; c.left = -15; c.right = 15; c.top = 13; c.bottom = -12; c.near = 5; c.far = 75; c.updateProjectionMatrix(); sun.shadow.normalBias = .035; sun.shadow.bias = -.0004; sun.shadow.radius = 3;
  for (const H of W.houses) { const v = lit && H.stage <= st ? 1 : 0; H.glass.material.uniforms.uLit.value = v; H.inner.material.uniforms.uLit.value = v; H.light.want = H.lightB.want = v; H.gl.forEach(g => g.set(v)); H.lampGl.forEach(g => g.set(v)); H.lampB.forEach(i => W.fx.bulbs.set(i, v)); H.bulbs.forEach(b => { W.fx.bulbs.set(b.i, v); b.g.set(v); }); H.smoke.set(v); for (const cc of H.caps) cc.userData.u.uDepth.value = depth; }
  for (const L of W.lamps) { const v = lit && L.stage <= st ? 1 : 0; L.gl.set(v); L.light.want = v; W.fx.bulbs.set(L.b, v); }
  for (let i = 0; i < 200; i++) updateLights(.05); U.uTime.value = 12; W.fx.snow.u.uAmt.value = .5; W.fx.update(.016, cam); upload(renderer); renderer.render(scene, cam); renderer.render(scene, cam); return JSON.stringify(renderer.info.render);
};
window.ready = true;
window.tris = () => { const o = {}; let n = 0; scene.traverse(m => { if (!m.isMesh) return; const g = m.geometry, t = (g.index ? g.index.count : g.attributes.position.count) / 3 * (m.isInstancedMesh ? m.count : g.instanceCount && isFinite(g.instanceCount) ? g.instanceCount : 1); n += t; o[Math.round(t)] = (o[Math.round(t)] || 0) + 1; }); return n + ' ' + JSON.stringify(Object.entries(o).sort((a, b) => b[0] - a[0]).slice(0, 30)); };
