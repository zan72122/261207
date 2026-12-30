// 段階1の撮影台。?v=名前,名前 で、いくつかの向きを1枚にならべて撮る。名前の末尾 1＝progress(1,1)、5＝progress(.5,.5)。&gate=1 で門も置く
import * as THREE from 'three';
import { stand, applyLight } from './stand.js';
import { createStage } from '../gfx/stage1.js';
import { createGate } from '../gfx/gate.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
const q = new URLSearchParams(location.search), names = (q.get('v') || 'start').split(','), t0 = performance.now();
const ctx = stand(), tmpSky = ctx.scene.children.find((o) => o.renderOrder === -10); ctx.scene.remove(ctx.floor);
const st = createStage(ctx), ms = Math.round(performance.now() - t0); ctx.ground = st.ground; ctx.scene.add(st.group); applyLight(ctx.pipe, st.light); if (st.hasSky) ctx.scene.remove(tmpSky);
const look = { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) };
if (!q.has('norocks')) st.rocks.forEach((r, i) => {
  const R = { S: 0.34, M: 0.6, L: 0.95, G: 2 }[r.size], s = makeRock(700 + i, { radius: R, level: 4 }), m = rockMaterial(look), u = m.uniforms; setOct(i, octTable(s));
  const g = new THREE.BufferGeometry(), n = s.pos.length / 3; g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(n).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  u.uBase.value = allocRows(1); u.uLayer.value = i; u.uPal.value = st.pals[i % 3]; u.uRad.value = R; u.uSc.value.set(...s.sc); u.uOff.value.set(i * 0.137, i * 0.291, i * 0.53); const y = st.ground.h(r.x, r.z); xfData.set([r.x, y + R * 0.62, r.z, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, R, 1, y], u.uBase.value * 16);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
});
let G = null; if (q.get('gate')) { G = createGate(ctx, { ...st.gate, look, cells: 14, seed: 1 }); ctx.scene.add(G.group); }
const GEM = [[0.6, 0.22, 20], [0.72, 0.17, 65], [0.62, 0.17, 155], [0.55, 0.19, 262], [0.55, 0.21, 305], [0.7, 0.14, 215]].map((c) => oklch(...c)); let filled = 0;
const E = (x, z, y = 1.55) => [x, st.ground.h(x, z) + y, z];
const views = {
  start: () => ctx.look(...E(0, 8.2), 0, 0.75, -4, 50), left: () => ctx.look(...E(0.8, 2.6), -7, 0.7, -2.2, 55), right: () => ctx.look(...E(-1.2, 1.5), 7, 0.8, -1.6, 55), low: () => ctx.look(...E(-0.2, 4.6, 0.42), -1.3, 0.22, 1.4, 50),
  wall: () => ctx.look(...E(5.2, 0.4, 1.4), 10.5, 1.9, -1.4, 55), wallL: () => ctx.look(...E(-5.6, 0.8, 1.4), -10.5, 1.8, -1.6, 55), back: () => ctx.look(...E(0.9, -4.8), -0.3, 0.8, 8, 55), top: () => ctx.look(0, 27, 6, 0, 0, -0.5, 50), light: () => ctx.look(...E(0.4, -2.2), 1.3, 0.1, -7.2, 55),
  grass: () => ctx.look(...E(-3.3, 3.4, 0.38), -4.3, 0.42, 0.2, 45), flower: () => ctx.look(...E(-0.35, 4.3, 0.5), -1.75, 0.15, 2.2, 38), base: () => ctx.look(...E(6.6, 1.6, 0.7), 8.6, 0.55, 3.1, 50), mid: () => ctx.look(...E(-0.4, 1.8), 0.9, 0.7, -8, 50), gate: () => ctx.look(...E(1.2, -2.6), 0, 1.7, -9.5, 60), sky: () => ctx.look(...E(0, 2), 0, 4.4, -9, 60),
};
const W = innerWidth, H = innerHeight, c = Math.ceil(Math.sqrt(names.length)), rows = Math.ceil(names.length / c), w = Math.floor(W / c), h = Math.floor(H / rows);
const sheet = document.body.appendChild(document.createElement('canvas')); sheet.width = W; sheet.height = H; sheet.style.cssText = 'position:fixed;inset:0'; const g2 = sheet.getContext('2d'), gl = document.querySelector('canvas');
ctx.pipe.resize(w, h); let T = 3; const stat = {};
ctx.look(0, 1.6, 8, 0, 1, 0); ctx.frame(T); ctx.env(0, 1.6, 1);
names.forEach((n, i) => {
  const p = /1$/.test(n) ? 1 : /5$/.test(n) ? 0.5 : +(q.get('p') || 0); st.progress(p, p); for (let k = 0; k < 120; k++) st.update(0.05, (T += 0.05));
  if (G) { for (; filled < Math.round(p * G.cellCount); filled++) G.setGem(filled, GEM[filled % GEM.length]); for (let k = 0; k < 20; k++) G.update(0.1, T); }
  (views[n] || views[n.replace(/[15]$/, '')])(); ctx.frame(T); stat[n] = [ctx.pipe.stats.calls, ctx.pipe.stats.tris]; g2.drawImage(gl, (i % c) * w, Math.floor(i / c) * h, w, h);
});
const tris = {}; st.group.traverse((m) => { if (m.isMesh) { const g = m.geometry; tris[m.name || m.type] = Math.round((g.index ? g.index.count : g.attributes.position.count) / 3) * (g.isInstancedBufferGeometry ? g.instanceCount : 1); } });
window.__info = { ms, counts: st.counts, items: st.semantics().length, tris, sum: Object.values(tris).reduce((a, b) => a + b, 0), calls: Object.keys(tris).length, stat };
window.__stage = st; ctx.done();
