// ブラウザ側：実物の外見を着せたまま同じ台本を流し、姿勢列の記録と、はめ合いの計測をする。
import * as THREE from 'three';
import b64 from '../../.cache/baked.bin';
import { loadBaked } from '../../src/core/baked.js';
import { Wearer } from '../../src/look/wearer.js';
import { J, S, DIM } from '../../src/motion/rig.js';
import { v as V, q as Q } from '../../src/core/m.js';
import { groundY } from '../../src/core/layout.js';
import { record } from './script.js';
const pack = f => { const u = new Uint8Array(f.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
window.ready = loadBaked(b64);
const wearer = i => { const w = new Wearer(new THREE.Scene()); w.wear(i); return w; };
// swap: [[秒, 外見], …]　mutate: わざと境界を破る細工　fit: はめ合いも測る
window.run = ({ outfit = 0, swap = [], seconds, mutate, fit = false }) => {
  let hero; const w = outfit < 0 ? null : wearer(outfit); if (w) w.floor = (x, z) => groundY(hero.st, x, z); const q = swap.slice(), m = fit ? meter(w) : null, log = [], buf = [], bef = []; let touched = 0;
  const r = record({ seconds, onFrame: (P, i, t, h) => {
    hero = h; if (!w) return; while (q.length && t >= q[0][0]) { log.push([+t.toFixed(2), h.state, q[0][1]]); w.wear(q.shift()[1]); }
    bef.length = 0; P.dump(bef); w.update(1 / 60, P);
    if (mutate === 'look-writes-pose' && w.index === 1) { P.q[J.armL][2] += .06; P.q[J.armR][2] -= .06; }       // 誘惑その1：広いスカートに合わせて腕を開く
    if (mutate === 'lift-in-motion') h.motion.pose.root[1] += w.now.lift;                                            // 誘惑その2：靴の高さを腰の高さへ足す
    buf.length = 0; P.dump(buf); for (let k = 0; k < buf.length; k++) if (!Object.is(buf[k], bef[k])) { touched++; break; }
    m?.add(P, i, h);
  } }); return { frames: r.frames, seen: r.seen, width: r.width, touched, log, data: pack(r.data), fit: m?.result() };
};
// ---- はめ合い ----
const seg = (x, p, q) => { const d = V.sub(q, p), k = Math.max(0, Math.min(1, V.dot(V.sub(x, p), d) / V.dot(d, d))); return V.len(V.sub(x, V.mad(p, d, k))); };
const foot = (P, j, z) => V.add(P.wp[j], Q.rot(P.wq[j], [0, -DIM.ankle, z])); // 素足の裏の点（かかと・指の付け根）
function meter(w) {
  const acc = {}, A = s => acc[s] ??= { n: 0, gap: [], skate: [], skirtIn: 0, skirtV: 0, skirtMax: 0, at: '', legIn: 0, legMax: 0, hand: 0, handN: 0, hairIn: 0, hairN: 0, hairMax: 0, hem: [], jump: [] }, feet = [J.footL, J.footR]; let last = null, pf = null, pc = [0, 0];
  return { add(P, i, h) {
    const st = h.state === 'ready' || h.state === 'settle' ? 'sit' : h.state === 'climb' && h.speed > 1.45 ? 'hurry' : h.state, a = A(st), c = [P.s[S.contactL], P.s[S.contactR]], now = feet.map(j => [foot(P, j, -.03), foot(P, j, DIM.ball)]);
    if (P.s[S.stand] > .5) for (let k = 0; k < 2; k++) if (c[k] > .5) { if (pc[k] > .5 && pf) a.skate.push(Math.min(...[0, 1].map(z => Math.hypot(now[k][z][0] - pf[k][z][0], now[k][z][2] - pf[k][z][2]))) * 60); if (i % 3 === 0) { const e = w.bones[feet[k]].matrixWorld.elements; let m = 9; for (const v of w.now.sole[k]) m = Math.min(m, e[1] * v[0] + e[5] * v[1] + e[9] * v[2] + e[13]); a.gap.push(m - groundY(h.st, P.wp[feet[k]][0], P.wp[feet[k]][2])); } }
    pf = now; pc = c; { // 描いた布の全体：腰から見た高さと、1こまで動いた量（腰の向きにそろえて比べる）
      const X = w.now.skirt.outer.mesh.geometry.attributes.position.array, h0 = w.wp[J.hips], F = Q.rot(P.q[J.hips], [0, 0, 1]), l = Math.hypot(F[0], F[2]) || 1, fx = F[0] / l, fz = F[2] / l, now = []; let t = -9, jump = 0; for (let k = 109 * 3 * 4; k < X.length; k += 21) { const x = X[k] - h0[0], y = X[k + 1] - h0[1], z = X[k + 2] - h0[2], q = now.length; now.push(x * fz - z * fx, y, x * fx + z * fz); if (y > t) t = y; if (last) jump = Math.max(jump, Math.hypot(now[q] - last[q], now[q + 1] - last[q + 1], now[q + 2] - last[q + 2])); } last = now; a.hem.push(t); a.jump.push(jump); } if (i % 9) return; a.n++;
    const s = P.support, wp = w.wp, g = w.now.skirt.outer.mesh.geometry.attributes, pos = g.position.array, nor = g.normal.array;
    const depth = x => { if (h.state === 'ride' || h.state === 'hop') return -1; if (s.r > 0) { const o = V.sub(x, V.mad(s.p, s.n, s.r)), T = V.dot(o, s.t), d = V.len(V.mad(o, s.t, -T)); return d < s.r * 1.25 && Math.abs(T) < .6 ? d - s.r : -1; } return groundY(h.st, x[0], x[2]) - x[1]; };
    for (let k = 0; k < pos.length; k += 9) { const x = [pos[k], pos[k + 1], pos[k + 2]], d = depth(x); a.skirtV++; if (d > .004) a.skirtIn++; if (d > a.skirtMax) { a.skirtMax = d; a.at = h.state + ' t=' + h.t.toFixed(2) + ' s=' + h.s.toFixed(1) + ' phi=' + h.phi.toFixed(2); } if (V.dist(x, wp[J.hips]) > .16) { const e = .05 - Math.min(seg(x, wp[J.thighL], wp[J.shinL]), seg(x, wp[J.thighR], wp[J.shinR])); if (e > .004) a.legIn++; a.legMax = Math.max(a.legMax, e); } }
    for (const j of [J.handL, J.handR]) { a.handN++; const H = V.add(wp[j], [0, -.03, 0]); let near = 9, n = 0; for (let k = 0; k < pos.length; k += 9) { const d = Math.hypot(pos[k] - H[0], pos[k + 1] - H[1], pos[k + 2] - H[2]); if (d < near) { near = d; n = k; } } if (near < .12 && V.dot(V.sub(H, [pos[n], pos[n + 1], pos[n + 2]]), [nor[n], nor[n + 1], nor[n + 2]]) < -.02) a.hand++; }
    const L = w.now.locks, X = L.sim.x; for (let k = 0; k < X.length / 3; k++) { if (k % 7 === 0) continue; const x = [X[k * 3], X[k * 3 + 1], X[k * 3 + 2]], e = Math.max(.108 - seg(x, wp[J.hips], wp[J.neck]), .272 - V.dist(x, L.hc), depth(x)); a.hairN++; if (e > .004) a.hairIn++; a.hairMax = Math.max(a.hairMax, e); }
  }, result() { const st = l => { if (!l.length) return null; const s = l.slice().sort((a, b) => a - b), q = f => s[Math.min(s.length - 1, Math.floor(f * s.length))]; return { med: q(.5), p5: q(.05), p95: q(.95), min: s[0], max: s.at(-1), n: s.length }; }; return Object.fromEntries(Object.entries(acc).filter(([, a]) => a.n).map(([k, a]) => [k, { n: a.n, gap: st(a.gap), skate: st(a.skate), skirt: [a.skirtIn / (a.skirtV || 1), a.skirtMax, a.at], leg: [a.legIn / (a.skirtV || 1), a.legMax], hem: [st(a.hem).p95, st(a.hem).max, a.hem.filter(x => x > .2).length / a.hem.length], jump: [st(a.jump).med, st(a.jump).p95, st(a.jump).max, a.jump.filter(x => x > .2).length / a.jump.length], hand: a.hand / (a.handN || 1), hair: [a.hairIn / (a.hairN || 1), a.hairMax] }])); } };
}
