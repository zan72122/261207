// 段階2の撮影台。?v=名前,名前 で、いくつかの向きを1枚の紙にならべて撮る
import * as THREE from 'three';
import { stand, applyLight } from './stand.js';
import { createStage } from '../gfx/stage2.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { createGate } from '../gfx/gate.js';
import { World } from '../core/physics.js';
import { oklch } from '../gfx/color.js';
const q = new URLSearchParams(location.search), names = (q.get('v') || 'start').split(','), t0 = performance.now();
const ctx = stand(), tmpSky = ctx.scene.children.find((o) => o.renderOrder === -10); ctx.scene.remove(ctx.floor);
const st = createStage(ctx); window.__ms = Math.round(performance.now() - t0); ctx.ground = st.ground; ctx.scene.add(st.group); applyLight(ctx.pipe, st.light); if (st.hasSky) ctx.scene.remove(tmpSky);
// 門と窓の光（別の担当）を置いて、構図と光の落ちる所を見る。?nogate で外す
const LK = { kind: 1, a: oklch(0.66, 0.03, 235), b: oklch(0.55, 0.035, 250), c: oklch(0.77, 0.03, 195) }; let G = null;
if (!q.has('nogate')) { G = createGate(ctx, { ...st.gate, look: LK }); ctx.scene.add(G.group); }
const gems = (n) => { if (G) for (let i = 0; i < Math.min(n, G.cellCount); i++) G.setGem((i * 5) % G.cellCount, [[0.6, 0.22, 20], [0.72, 0.17, 65], [0.62, 0.17, 155], [0.55, 0.19, 262], [0.55, 0.21, 305], [0.7, 0.14, 215]].map((c) => oklch(...c))[i % 6]); };
// 割れる前の岩を、仮に置く
if (!q.has('norocks')) st.rocks.forEach((r, i) => {
  const R = { S: 0.34, M: 0.6, L: 0.95, G: 2 }[r.size], s = makeRock(700 + i, { radius: R, level: 4 }), m = rockMaterial({ kind: 1, a: oklch(0.66, 0.03, 235), b: oklch(0.55, 0.035, 250), c: oklch(0.77, 0.03, 195) }), u = m.uniforms; setOct(i, octTable(s));
  const g = new THREE.BufferGeometry(), n = s.pos.length / 3; g.setAttribute('position', new THREE.BufferAttribute(s.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(s.nrm, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(new Float32Array(n).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(new Uint8Array(n * 4), 4)); g.setIndex(new THREE.BufferAttribute(s.idx, 1));
  u.uBase.value = allocRows(1); u.uLayer.value = i; u.uPal.value = st.pals[i % 3]; u.uRad.value = R; u.uSc.value.set(...s.sc); const y = st.ground.h(r.x, r.z); xfData.set([r.x, y + R * 0.62, r.z, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, R, 1, y], u.uBase.value * 16);
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
});
const E = (x, z, y = 1.55) => [x, Math.max(st.ground.h(x, z), 0) + y, z];
const views = {
  start: () => ctx.look(...E(0, 8.2), 0, 0.55, -4, 50), start1: () => ctx.look(...E(0, 8.2), 0, 0.55, -4, 50), top: () => ctx.look(0, 25, 4, 0, 0, -1, 50),
  near: () => ctx.look(...E(1.9, 5.3, 0.85), 3.0, -0.1, 3.2, 45), low: () => ctx.look(...E(-1.2, 5.2, 0.28), -2.6, 0.12, -1, 50), clear: () => ctx.look(1.6, 1.1, 1.3, 3.1, -0.15, 0.2, 40),
  fall: () => ctx.look(...E(3.1, -2.2, 1.2), 5.1, 1.0, -7, 48), fall1: () => ctx.look(...E(2.4, -1.0, 1.2), 5.1, 1.0, -7, 48), left: () => ctx.look(...E(0.6, 3.4), -5, 0.3, -1.6, 55), right: () => ctx.look(...E(-0.4, -0.5), 7, 0.5, 0.2, 55), back: () => ctx.look(...E(-0.6, -4), 0.5, 0.6, 6, 55),
  bank: () => ctx.look(...E(-3.3, 4.2, 0.8), -5.4, 0.35, 2.4, 45), bank1: () => ctx.look(...E(-1.4, 5.8, 0.75), -2.8, 0.05, 3.6, 45), lily: () => ctx.look(...E(1.6, 5.4, 0.7), 2.8, 0, 4.2, 38), chain: () => ctx.look(...E(-2.0, 2.6, 1.3), -6.0, 0.5, -2.2, 58), edge1: () => ctx.look(...E(0.6, 4.6, 0.9), 0.2, 0.1, 2.0, 50), fern: () => ctx.look(...E(-6.0, 1.6, 1.1), -9, 0.5, -2.0, 52), // 遊ぶ人が実際に向く向き：(0,0) から前後左右、門の前から入口をふり返る、道の途中、岸
  cf: () => ctx.look(...E(0, 0), 0, 0.7, -8, 50), cb: () => ctx.look(...E(0, 0), 0, 0.7, 8, 50), cl: () => ctx.look(...E(0, 0), -8, 0.7, 0, 50), cr: () => ctx.look(...E(0, 0), 8, 0.7, 0, 50), gb: () => ctx.look(...E(0, -6.5), 0, 0.7, 6, 50), gl: () => ctx.look(...E(0, -6.5), -8, 0.7, -5, 50), gr: () => ctx.look(...E(0, -6.5), 8, 0.7, -5, 50), sb: () => ctx.look(...E(0, 8.2), 0, 1.0, 16, 50), sl: () => ctx.look(...E(0, 7.6), -8, 0.6, 5, 50), sr: () => ctx.look(...E(0, 7.6), 8, 0.6, 5, 50), bl: () => ctx.look(...E(-6.3, 2.4), 3, 0.5, -3, 50), br: () => ctx.look(...E(6.0, 3.0), -3, 0.5, -3, 50), up: () => ctx.look(...E(0, 2), 6, 3.4, -6, 50),
  spot: () => ctx.look(...E(0.2, -2.4), 0, 0, -6.2, 50), zoom: () => ctx.look(0, 1.73, 8.2, -0.5, 0.0, -5.5, 14), leaf1: () => ctx.look(-1.9, 0.5, 5.0, -1.75, 0.1, 4.4, 40), pad1: () => ctx.look(2.2, 0.9, 4.9, 2.75, 0, 4.35, 30), splash: () => ctx.look(0.9, 1.4, 1.9, 2.9, -0.2, 0.9, 50), gate: () => ctx.look(...E(-0.7, -3), 0, 1.0, -9.5, 55), wall: () => ctx.look(...E(4.6, 0.6), 9.6, 1.0, -2, 50),
};
const W = innerWidth, H = innerHeight, c = Math.ceil(Math.sqrt(names.length)), rows = Math.ceil(names.length / c), w = Math.floor(W / c), h = Math.floor(H / rows);
const sheet = document.body.appendChild(document.createElement('canvas')); sheet.width = W; sheet.height = H; sheet.style.cssText = 'position:fixed;inset:0'; const g2 = sheet.getContext('2d'), gl = document.querySelector('canvas');
ctx.pipe.resize(w, h); let T = 3; const run = (s) => { for (let i = 0; i < s * 20; i++) st.update(0.05, (T += 0.05)), G?.update(s, T); };
if (names.includes('stats')) names.splice(names.indexOf('stats'), 1);
ctx.look(0, 1.5, 8, 0, 1, 0); ctx.frame(T); ctx.env(); window.__stat = {};
names.forEach((n, i) => {
  st.progress(/1$/.test(n) ? 1 : +(q.get('p') || 0), /1$/.test(n) ? 1 : +(q.get('p') || 0)); run(8);
  if (/1$/.test(n)) { gems(99); G?.update(2, T); }
  if (n === 'splash') { st.splash(2.9, 0.9, 1); run(0.45); st.splash(3.9, 0.2, 0.8); run(0.2); st.splash(2.2, 1.2, 0.6); for (let k = 0; k < 30; k++) st.splash(4.0 + Math.sin(k * 2.4) * 0.5, 1.5 + Math.cos(k * 3.1) * 0.5, 0.35); run(0.25); }
  (views[n] || views[n.replace(/1$/, '')])(); ctx.frame(T); window.__stat[n] = [ctx.pipe.stats.calls, ctx.pipe.stats.tris]; g2.drawImage(gl, (i % c) * w, Math.floor(i / c) * h, w, h);
});
window.__info = { ms: window.__ms, counts: st.counts, items: st.semantics().length, tris: Object.fromEntries(st.group.children.filter((m) => m.geometry).map((m) => [m.name, ((m.geometry.index?.count || 0) / 3) * (m.geometry.instanceCount && m.geometry.isInstancedBufferGeometry ? m.geometry.instanceCount : 1)])) };
// ころがり玉が坂を下り、次の岩へ当たるか。押さずに置いた玉と、次の岩へ軽く押した玉の両方で確かめる
window.__roll = () => st.rocks.map((r, i) => [r, i]).filter(([r]) => r.egg).map(([r, i]) => [0, 0.8].map((push) => {
  const w = new World(st.ground), n = st.rocks[i + 1], d = Math.hypot(n.x - r.x, n.z - r.z), R = { S: 0.34, M: 0.6, L: 0.95 }; w.water = st.water; let hit = null; st.rocks.forEach((o, j) => { if (j > i) w.statics.push({ x: o.x, y: st.ground.h(o.x, o.z) + R[o.size] * 0.6, z: o.z, r: R[o.size], ref: j }); }); st.statics.forEach((o) => w.statics.push({ ...o, ref: 'wall' }));
  w.onStatic = (b, s) => { hit ??= s.ref; }; const b = w.add({ x: r.x, z: r.z, y: st.ground.h(r.x, r.z) + 0.2, r: 0.17, rmax: 0.17, sphere: true, vx: ((n.x - r.x) / d) * push, vz: ((n.z - r.z) / d) * push }); let t = 0; for (; t < 8 && hit === null; t += 1 / 60) w.step(1 / 60); return { from: i, push, hit, t: +t.toFixed(2), at: [+b.x.toFixed(2), +b.z.toFixed(2)] }; }));
window.__check = () => { const P = st.path.points, o = {}; o.heights = P.map(([x, z]) => +st.ground.h(x, z).toFixed(2)); o.walkPath = P.every(([x, z]) => st.walkable(x, z)); o.start = st.walkable(st.start.x, st.start.z); o.rockH = st.rocks.map((r) => +st.ground.h(r.x, r.z).toFixed(2)); o.rockWalk = st.rocks.map((r) => [0, 1, 2, 3, 4, 5, 6, 7].filter((k) => st.walkable(r.x + Math.cos(k * 0.785) * 1.5, r.z + Math.sin(k * 0.785) * 1.5)).length); o.near = st.statics.filter((s) => Math.abs(s.x) < 2.6 + s.r && s.z < -8.5 && s.z > -10.5).length; let mn = 9; for (let x = -9; x < 9; x += 0.1) for (let z = -9; z < 9; z += 0.1) mn = Math.min(mn, st.ground.h(x, z)); o.deepest = +mn.toFixed(3); const by = {}; st.semantics().forEach((s) => (by[s.type] = (by[s.type] || 0) + (s.count || 1))); o.by = by; return o; };
window.__stage = st; ctx.done();
