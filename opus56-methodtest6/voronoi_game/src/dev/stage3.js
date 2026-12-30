// ひかりのほらあなの見本。?v=start,sky,wall,floor,gate,back（複数なら並べて1枚に） &p=道,窓 &w=目ざめの秒数
import * as THREE from 'three';
import { stand, applyLight } from './stand.js';
import { createStage } from '../gfx/stage3.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
const Q = new URLSearchParams(location.search), ctx = stand({ bare: true }), t0 = performance.now(), st = createStage(ctx), ms = performance.now() - t0;
ctx.ground = st.ground; applyLight(ctx.pipe, st.light); ctx.scene.add(st.group);
// 岩の仮置き
const look = { kind: 2, a: oklch(0.72, 0.045, 305), b: oklch(0.6, 0.05, 290), c: oklch(0.8, 0.04, 330) }, R = { S: 0.34, M: 0.6, L: 0.95, G: 2 };
st.rocks.forEach((q, i) => {
  const s = makeRock(40 + i, { radius: R[q.size], level: q.size === 'G' ? 5 : 4 }), m = rockMaterial(look), u = m.uniforms, g = new THREE.BufferGeometry(), nv = s.pos.length / 3; setOct(i, octTable(s));
  g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(nv).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(new Uint8Array(nv * 4), 4)); g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  u.uBase.value = allocRows(1); u.uLayer.value = i; u.uPal.value = st.pals[i % st.pals.length]; u.uRad.value = R[q.size]; u.uSc.value.set(...s.sc); u.uOff.value.set(i * 0.137, i * 0.291, i * 0.53);
  const y = st.ground.h(q.x, q.z) + R[q.size] * 0.66; xfData.set([q.x, y, q.z, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, R[q.size], 1, st.ground.h(q.x, q.z)], u.uBase.value * 16);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
});
const e = (x, z) => st.ground.h(x, z) + 1.55, V = {
  start: [0, e(0, 8.2), 8.2, 0, e(0, 8.2) + 0.5, 0, 50], eye: [0, e(0, 8.2), 8.2, 0, e(0, 8.2) - 0.6, 0, 50], sky: [1.4, e(1.4, 1.5), 1.5, -2.4, 9.5, -5.5, 58], in: [-1.2, e(-1, 1), 0.9, -3.4, 9, -6.6, 70], wall: [-6.9, e(-6.9, -4.6) - 0.2, -4.5, -7.6, 2.0, -7.4, 58], up: [-3.2, e(-3, -3), -4.6, -7.6, 4.8, -4.6, 50], wallR: [4.4, e(4, -2), -1.8, 8, 2.2, -6, 55],
  floor: [2.2, e(2.2, 2.4) - 0.75, 3.4, 0.4, 0.1, 1.2, 45], gate: [1.4, e(1.4, -2.6), -2.6, 0, 2.6, -9.5, 55], back: [0.6, e(0.6, -6), -6, 0, 2.6, 8, 60], left: [2, e(2, 1), 1, -8, 2.6, 0, 60], right: [-3, e(-3, 2.2), 2.2, 8, 2.6, 0, 60], roof: [0, 2, 6.5, 0, 8, 1.5, 65],
};
const [a, b] = (Q.get('p') || '0,0').split(',').map(Number), T = 6; st.progress(a, b); st.update(30, T); st.update(30, T); if (Q.has('w')) { st.awaken(st.rocks.at(-1).x, 1.2, st.rocks.at(-1).z, T); st.update(0.02, T + +Q.get('w')); }
ctx.env(0, 1.8, 1.5);
const vs = (Q.get('v') || 'start').split(','), W = innerWidth, H = innerHeight, cv = ctx.pipe.r.domElement, n = Math.ceil(Math.sqrt(vs.length)), rows = Math.ceil(vs.length / n), sheet = document.createElement('canvas'), c2 = sheet.getContext('2d');
const stat = {}; sheet.width = W; sheet.height = H; if (vs.length > 1) ctx.pipe.resize(Math.floor(W / n), Math.floor(H / rows));
vs.forEach((v, i) => { ctx.look(...V[v]); st.update(0.0001, T + +(Q.get('w') || 0)); ctx.frame(T); if (vs.length > 1) c2.drawImage(cv, (i % n) * Math.floor(W / n), Math.floor(i / n) * Math.floor(H / rows)); const s = document.createElement('canvas'); s.width = 64; s.height = 48; const x = s.getContext('2d'); x.drawImage(cv, 0, 0, 64, 48); const d = x.getImageData(0, 0, 64, 48).data; let sum = 0, lo = 0; for (let k = 0; k < d.length; k += 4) { const l = (d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11) / 255; sum += l; if (l < 0.2) lo++; } stat[v] = { mean: +(sum / 3072).toFixed(3), dark: +(lo / 3072).toFixed(3) }; });
if (vs.length > 1) { cv.style.display = 'none'; sheet.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.appendChild(sheet); }
// 置き場所の点検：岩と動かない物の重なり・壁との間・道の上でないこと・道が歩けること・連鎖の列が下り坂か
const near = (q) => Math.min(...st.statics.map((s) => Math.hypot(s.x - q.x, s.z - q.z) - s.r - R[q.size])), wallGap = (q) => { let m = 9; for (let k = 0; k < 24; k++) { const a = k * 0.2618; for (let d = 0; d < 2.5; d += 0.1) { const rr = R[q.size] + d; if (Math.hypot(q.x + Math.cos(a) * rr, q.z + Math.sin(a) * rr) > 10.4 || !st.walkable(q.x + Math.cos(a) * rr, q.z + Math.sin(a) * rr)) { m = Math.min(m, d); break; } } } return m; };
const check = st.rocks.map((q) => [q.size + (q.egg ? '*' : ''), +near(q).toFixed(2), +wallGap(q).toFixed(1), +st.ground.h(q.x, q.z).toFixed(2)].join(' ')), pathOk = st.path.points.map(([x, z]) => st.walkable(x, z)).join();
window.__info = { ms: Math.round(ms), stats: ctx.pipe.stats, counts: st.counts(), items: st.semantics().length, statics: st.statics.length, bright: stat, check, pathOk };
ctx.done();
