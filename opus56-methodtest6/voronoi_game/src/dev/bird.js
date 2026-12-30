// シマエナガの見本。?v=front|side|back|fly|peck|backlit|joy|crowd|face|top|spin
import * as THREE from 'three';
import { stand } from './stand.js';
import { createBirds } from '../gfx/bird.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
const q = new URLSearchParams(location.search), v = q.get('v') || 'front', T = +(q.get('t') || 0), log = [], ctx = stand();
ctx.audio = { play: (n, o) => log.push([n, o]) };
const rock = (seed, x, z, R) => { // つつく相手の岩
  const s = makeRock(seed, { radius: R, level: 4 }), m = rockMaterial({ kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) }), u = m.uniforms, g = new THREE.BufferGeometry(), n = s.pos.length / 3; setOct(0, octTable(s));
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(n).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  u.uBase.value = allocRows(1); u.uLayer.value = 0; u.uPal.value = 0; u.uRad.value = R; u.uSc.value.set(...s.sc); u.uOff.value.set(1.5, 3.2, 5.8); xfData.set([x, R * 0.66, z, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0.02, R, 1, 0], u.uBase.value * 16);
  const h = new THREE.Mesh(g, m); h.frustumCulled = false; ctx.scene.add(h); ctx.pipe.cast(h, rockDepth(u));
};
const crowd = v === 'crowd', t0 = performance.now(), birds = createBirds(ctx, { max: 5, count: crowd ? 5 : 1, seed: 3 }), made = performance.now() - t0;
ctx.scene.add(birds.group); birds.setPerches(crowd ? [[-0.5, 0, 0.3], [0.05, 0, 0.1], [0.5, 0, 0.45], [-0.15, 0, -0.5], [0.8, 0, -0.3]].map((p) => [p[0], ctx.ground.h(p[0], p[2]), p[2]]) : [[0, ctx.ground.h(0, 0), 0]]);
const b = birds.list[0], run = (s) => { for (let t = 0; t < s; t += 1 / 60) birds.update(1 / 60); }, hold = (yaw, look = {}) => { b.yaw = yaw; b.act = null; b.q = [{ k: 'idle', d: 99 }]; b.look = { y: 0, p: 0.03, r: 0, t: 99, ...look }; b.blinkT = 99; run(1); b.yaw = yaw; birds.update(0.001); };
const cam = (yaw, d, h, ty = 0.082, fov = 30, x = 0, z = 0) => ctx.look(x + Math.sin(yaw) * d, h, z + Math.cos(yaw) * d, x, ty, z, fov);
if (v === 'front') { cam(0.12, 0.62, 0.16); hold(0.0, { r: 0.12 }); }
if (v === 'face') { cam(0.5, 0.42, 0.13, 0.1); hold(0.1, { y: 0.15, r: -0.2 }); }
if (v === 'side') { cam(0, 0.74, 0.17, 0.085); hold(1.62, { y: -0.35 }); }
if (v === 'back') { cam(0, 0.72, 0.27, 0.075); hold(2.55, { y: 0.7, r: 0.1 }); }
if (v === 'top') { cam(0, 0.6, 0.62, 0.07); hold(2.9, { y: 0.3 }); }
if (v === 'backlit') { cam(-2.45 + Math.PI * 2 + (+(q.get('a') || Math.PI)), 0.7, 0.1, 0.09); const a = Math.atan2(ctx.cam.position.x, ctx.cam.position.z); hold(a - 0.5, { y: 0.3 }); }
if (v === 'fly') { b.act = null; b.q = [{ k: 'fly', x: 2.4, y: 0.02, z: 0.3 }]; run(T || 0.75); ctx.look(b.x + 0.35, b.y + 0.25, b.z + 0.85, b.x, b.y + 0.08, b.z, 32); }
if (v === 'peck') { rock(11, 0.6, 0, 0.3); cam(0.1, 1.15, 0.3, 0.14, 30, 0.35, 0.1); birds.hint({ x: 0.6, y: 0.12, z: 0, r: 0.27 }); run(T || 3); let n = 0; const g = log.length; while (log.length === g && n++ < 400) birds.update(1 / 60); if (!q.get('at')) birds.update(1 / 120); }
if (v === 'joy') { cam(0.3, 0.75, 0.14, 0.1); hold(0.2); birds.cheer({ x: 0.3, y: 1.4, z: 0.6 }); run(T || 0.5); }
if (v === 'spin') { cam(0.1, 0.75, 0.2, 0.1); hold(0.1); birds.poke(0); run(T || 0.85); }
if (v === 'crowd') { ctx.look(0.1, 0.55, 2.4, 0.1, 0.08, 0, 34); run(T || 2.2); }
if (q.get('check')) { // 全部の呼び出しを続けて行い、数が壊れないか・宙に残らないかを見る
  let bad = 0, far = 0, low = 0; const see = (n) => { for (let i = 0; i < n * 60; i++) { birds.update(1 / 60); for (const o of birds.list) { if (![o.x, o.y, o.z, o.yaw, o.hy, o.hp, o.sq, o.pitch, o.open].every(Number.isFinite)) bad++; if (Math.hypot(o.x, o.z) > 9) far++; if (o.y < ctx.ground.h(o.x, o.z) - 0.03) low++; } } };
  see(20); birds.setCount(5); see(12); birds.hint({ x: 1, y: 0.2, z: 1, r: 0.3 }); see(6); birds.startle(1, 1); see(5); birds.hint({ x: -2, y: 0.2, z: -1, r: 0.5 }); see(5); birds.cheer({ x: 0, y: 2, z: 0 }); see(4); for (let i = 0; i < 5; i++) birds.poke(i); see(5); birds.hint(null); birds.setPerches([[2, 0, 2], [-2, 0, 2], [0, 0, -3], [1, 0.4, 0], [-1, 0, -2]]); see(20); birds.startle(1, 0); see(3);
  const p = birds.list[2], ray = new THREE.Ray(ctx.cam.position.clone(), new THREE.Vector3(p.x, p.y + 0.08, p.z).sub(ctx.cam.position).normalize()); window.check = { bad, far, low, pick: birds.pickAt(ray), air: birds.list.map((o) => +(o.y - ctx.ground.h(o.x, o.z)).toFixed(2)), pecks: log.filter((l) => l[0] === 'birdPeck').length, chirps: log.filter((l) => l[0] === 'birdChirp').length };
}
ctx.env(0, 0.3, 0.6); ctx.frame(1); window.info = { made: Math.round(made), ...birds.stats(), pipe: ctx.pipe.stats, act: b.act?.k, t: b.act?.t, p: [b.x, b.y, b.z], log: log.slice(-4), sem: birds.semantics().length }; ctx.done();
