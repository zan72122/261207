// つちと粉の見本。?s=場面（hammer strip poses trail ring petals puff spark cpu all）
import * as THREE from 'three';
import { stand } from './stand.js';
import { createFx } from '../gfx/fx.js';
import { createHammer, HIT_DELAY } from '../gfx/hammer.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { fracture } from '../core/voronoi.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows, U } from '../gfx/shared.js';
import { makeGround } from '../core/ground.js';
import { oklch } from '../gfx/color.js';
const Q = new URLSearchParams(location.search), s = Q.get('s') || 'hammer', num = (k, d) => +(Q.get(k) ?? d);
const ctx = stand({ ground: makeGround((x, z) => 0.05 * Math.sin(x * 1.3) * Math.cos(z * 1.1) + 0.02 * x * x * 0.3, 18, 90) }), fx = createFx(ctx), hm = createHammer(ctx); ctx.scene.add(fx.group, hm.group);
const look = { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) }, GEM = [[0.62, 0.21, 18], [0.76, 0.16, 68], [0.68, 0.15, 158], [0.62, 0.16, 252], [0.6, 0.19, 305]].map((c) => oklch(...c));
const cv = document.querySelector('canvas'), out = document.createElement('canvas'); out.width = innerWidth; out.height = innerHeight; out.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh';
const tile = (i, n) => { const m = Math.ceil(Math.sqrt(n)), r = Math.ceil(n / m); if (!out.parentNode) document.body.appendChild(out); out.getContext('2d').drawImage(cv, ((i % m) * innerWidth) / m, (Math.floor(i / m) * innerHeight) / r, innerWidth / m, innerHeight / r); };
let time = 1; const step = (dt = 1 / 60) => { time += dt; hm.update(dt, time); fx.update(dt, time); }, run = (sec) => { for (let k = 0, n = Math.round(sec * 60); k < n; k++) step(); };
const draw = () => ctx.frame(time);
// 仮の岩。open で割れて広がる（本番は物理。ここでは決めた動き）
const rock = (x, z, seed = 11, layer = 0, R = 0.6) => {
  const S = makeRock(seed, { radius: R, level: 4 }), hit = [0.12 * R, 0.62 * R, 0.62 * R], f = fracture(S, { n: 24, seed, impact: hit, cavity: 0.42 }), M = [], y0 = ctx.ground.h(x, z) + R * 0.72; setOct(layer, octTable(S));
  const mk = (p, n, e, id, I, cnt, vis) => { const g = new THREE.BufferGeometry(), m = rockMaterial(look), u = m.uniforms, nv = p.length / 3; g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('normal', n.length === nv * 4 ? new THREE.BufferAttribute(n, 4, true) : new THREE.BufferAttribute(n, 3)); g.setAttribute('aEdge', new THREE.BufferAttribute(e || new Float32Array(nv).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(id || new Uint8Array(nv * 4), 4)); g.setIndex(new THREE.BufferAttribute(I, 1)); u.uBase.value = allocRows(cnt); u.uLayer.value = layer; u.uRad.value = R; u.uSc.value.set(...S.sc); u.uOff.value.set(seed * 0.137, seed * 0.291, seed * 0.53); const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.visible = vis; ctx.scene.add(me); ctx.pipe.cast(me, rockDepth(u)); M.push(me); return u.uBase.value; };
  const a = mk(S.pos, S.nrm, null, null, S.idx, 1, true); xfData.set([x, y0, z, 1, 0, 0, 0, 1, 0, 0, 0, 0, 0, R, 1, 0], a * 16); const b = mk(f.position, f.normal, f.edge, f.id, f.index, f.frags.length, false);
  const open = (t) => { const o = t >= 0; M[0].visible = !o; M[1].visible = o; if (o) f.frags.forEach((q, i) => { const c = q.com, l = Math.hypot(c[0], c[2]) || 1, k = Math.min(t, 0.55), out_ = 1.3 * k, X = x + c[0] + (c[0] / l) * out_, Zz = z + c[2] + (c[2] / l) * out_, g = ctx.ground.h(X, Zz) + q.rmax * 0.55, Y = Math.max(g, y0 + c[1] + 1.1 * t - 4.9 * t * t), w = Math.min(t, 0.6) * 2.5, sn = Math.sin(w / 2); xfData.set([X, Y, Zz, 1, (c[2] / l) * sn, 0, (-c[0] / l) * sn, Math.cos(w / 2), ...c, Math.max(0.001, 0.9 - t * 2), Math.max(0, Y - g), q.rmax, 1, 0], (b + i) * 16); }); };
  open(-1); return { open, hit: [x + hit[0], y0 + hit[1], z + hit[2]], c: [x, y0, z], n: [0.1, 0.72, 0.68] };
};
// 本体が割れた瞬間に呼ぶ組み合わせの見本
const burst = (r) => { const [x, y, z] = r.c; fx.glowAt(x, y + 0.05, z, { color: oklch(0.85, 0.09, 40), size: 1.05, life: 0.7 }); fx.puff(x, y - 0.1, z, { size: 0.34, n: 7 }); fx.chips(...r.hit, { color: look.a, color2: oklch(0.8, 0.1, 15), n: 26, speed: 1.7, dir: [0, 1, 0] }); fx.sparkle(x, y + 0.2, z, { n: 20, spread: 0.6, color: [oklch(0.92, 0.06, 80), oklch(0.86, 0.09, 20)] }); };
const half = (k) => ctx.pipe.resize(innerWidth * k, innerHeight * k);
window.info = {}; step(0);
if (s === 'hammer') { // 近景：待機・ふりかぶり・当たり・もどり
  const r = rock(0, 0); half(0.5); ctx.env(0, 1, 1.5); const L = [0.02, 0.05, HIT_DELAY, HIT_DELAY + 0.1]; ctx.look(0, 1.45, 2.3, 0.1, 0.75, 0, 40);
  L.forEach((t, i) => { hm.strike(r.hit, r.n, ctx.cam.position, () => {}); hm.update(t, time); draw(); tile(i, 4); });
} else if (s === 'close') { // 頭と柄を大きく
  ctx.env(0, 1, 1.5); ctx.look(num('x', 0.25), num('y', 0.75), num('z', 0.75), 0.1, 0.55, 0, 40); ctx.cam.updateMatrixWorld(true); hm.strike([0, 0.5, 0], [0, 1, 0.2], new THREE.Vector3(0.1, 1.2, 1.6), () => {}); hm.update(num('a', HIT_DELAY), 1); draw();
} else if (s === 'poses') { // いろいろな位置と面の向き
  half(1 / 3); ctx.env(0, 1, 1.5); const C = [[0, 1.55, 3.4, 0, 0.6, 0], [2.4, 1.55, 2, 0, 0.5, 0], [0, 1.55, 6.5, 0, 0.6, 0]], D = [[[0, 0.75, 0.3], [0, 0.7, 0.7]], [[1.05, 0.9, 0.2], [-0.2, 0.9, 0.2]], [[-1.1, 0.2, 0.5], [-0.5, 0.1, 0.85]]]; let i = 0; const r = rock(0, 0);
  for (const c of C) for (const [p, n] of D) { ctx.look(...c, 50); ctx.cam.updateMatrixWorld(true); hm.strike(p, n, ctx.cam.position, () => {}); hm.update(i % 2 ? HIT_DELAY : 0.06, 1); draw(); tile(i++, 9); }
} else if (s === 'strip' || s === 'open') { // 岩がひらくまでの連続
  const r = rock(0, 0, num('seed', 11)); let t0 = -1; ctx.env(0, 1, 1.5); ctx.look(0, 1.5, num('d', 3.1), 0, 0.5, 0, 48); ctx.cam.updateMatrixWorld(true); hm.strike(r.hit, r.n, ctx.cam.position, () => { t0 = time; burst(r); });
  const T = s === 'open' ? [num('t', 0.12)] : [-0.03, 0.05, 0.16, 0.32, 0.55, 0.85], n = T.length; if (n > 1) half(0.5); let k = 0; for (let g = 0; g < 400 && k < n; g++) { step(1 / 120); const a = t0 < 0 ? time - 1 - HIT_DELAY : time - t0; if (a >= T[k]) { r.open(t0 < 0 ? -1 : time - t0); draw(); if (n > 1) tile(k, n); k++; } }
} else if (s === 'puff' || s === 'spark') {
  half(0.5); ctx.env(); ctx.look(0, 1.2, 2.6, 0, 0.5, 0, 45); const c = [{}, { color: oklch(0.88, 0.05, 235) }][num('c', 0)]; if (s === 'puff') fx.puff(0, 0.35, 0, { size: 0.4, n: 9, ...c }); else fx.sparkle(0, 0.6, 0, { n: 26, spread: 0.7, ...c });
  [0.1, 0.25, 0.5, 0.75].forEach((t, i) => { while (time - 1 < t) step(1 / 120); draw(); tile(i, 4); });
} else if (s === 'trail') {
  ctx.env(); ctx.look(0, 1.55, 5, 0, 1.4, 0, 50); for (let k = 0; k < num('k', 60); k++) { step(); for (let g = 0; g < 5; g++) { const a = k / 60 - g * 0.09; if (a > 0) { const e = a * a * (3 - 2 * a) * 1.6; fx.trail(-2 + g * 0.3 + e * 2.6 + Math.sin(e * 3 + g) * 0.2, 0.4 + Math.sin(Math.min(e, 1.5) * 1.5) * (1.5 + g * 0.2), 1 - e * 2.2, GEM[g]); } } } fx.update(0, time); draw();
} else if (s === 'ring') {
  half(0.5); ctx.env(); rock(0.9, -0.6, 12, 1); ctx.look(0, 1.55, 4, 0, 0.2, 0, 48); fx.ring(-0.3, 0.1, 0.2, { color: oklch(0.86, 0.1, 85), radius: 1.8 }); fx.ring(0.98, 0.72, -0.08, { color: oklch(0.8, 0.12, 200), radius: 0.4, normal: [0.05, 0.6, 0.8] }); [0.12, 0.28, 0.5, 0.7].forEach((t, i) => { while (time - 1 < t) step(1 / 120); draw(); tile(i, 4); });
} else if (s === 'petals') {
  half(0.5); ctx.env(); ctx.look(0, 1.55, 5, 0, 1.5, 0, 52); fx.confettiArc(0, 0.5, 0, { n: 160, colors: GEM }); [0.35, 0.9, 2.2, 4.6].forEach((t, i) => { while (time - 1 < t) step(1 / 60); draw(); tile(i, 4); });
} else if (s === 'cpu') { // 混んだ場面での CPU 時間（描画は1回だけ）
  ctx.env(); ctx.look(0, 1.55, 5, 0, 1, 0); fx.warm(); draw(); const N = 600; let up = 0, mx = 0, em = 0, n = 0; for (let k = 0; k < N; k++) { let a = performance.now(); step(); let b = performance.now() - a; up += b; mx = Math.max(mx, b); a = performance.now(); for (let g = 0; g < 12; g++) fx.trail(Math.sin(k * 0.03 + g), 1 + g * 0.05, Math.cos(k * 0.03 + g), GEM[g % 5]); if (k % 20 === 0) { fx.chips(0, 0.5, 0, { n: 26 }); fx.puff(0, 0.5, 0, {}); fx.sparkle(0, 0.5, 0, { n: 20 }); fx.glowAt(0, 0.5, 0, {}); fx.ring(0, 0, 0, {}); n++; } em += performance.now() - a; }
  fx.confettiArc(0, 0.5, 0, {}); draw(); info.updateMs = up / N; info.updateMax = mx; info.emitMsPerFrame = em / N; { const a = performance.now(); for (let k = 0; k < 200; k++) burst({ c: [0, 0.4, 0], hit: [0, 0.8, 0] }); info.burstMs = (performance.now() - a) / 200; }
  let hits = 0, order = []; hm.strike([0, 0.5, 0], [0, 1, 0], ctx.cam.position, () => order.push('a')); hm.update(0.05); hm.strike([0, 0.5, 0], [0, 1, 0], ctx.cam.position, () => { order.push('b'); hits++; }); order.push('|'); let tt = 0; while (!hits && tt < 1) { hm.update(1 / 60); tt += 1 / 60; } info.order = order.join(''); info.hitAt = tt; for (let k = 0; k < 60; k++) hm.update(1 / 60); info.hits = hits; info.idle = !hm.busy;
}
info.fx = fx.stats(); info.hammerTris = hm.tris; info.sem = hm.semantics().length; info.gl = ctx.pipe.r.getContext().getError(); ctx.done();
