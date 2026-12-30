// 体の皮と、体に密着する服（身ごろ・袖）。安静時の形に作り、骨の重みで曲げる。
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { J, JOINTS, OFFSET, PARENT } from '../motion/rig.js';
import { clamp, lerp, smooth } from '../core/m.js';
export const REST = JOINTS.map(() => [0, 0, 0]); JOINTS.forEach((_, i) => { const p = PARENT[i]; REST[i] = p < 0 ? [0, 0, 0] : OFFSET[i].map((v, k) => v + REST[p][k]); });
const cat = (a, x) => { let i = 0; while (i < a.length - 2 && a[i + 1][0] < x) i++; const t = clamp((x - a[i][0]) / (a[i + 1][0] - a[i][0])), s = t * t * (3 - 2 * t), l = (k) => lerp(a[i][k], a[i + 1][k], lerp(t, s, .5)); return a[i].slice(1).map((_, k) => l(k + 1)); };
export const C = h => new THREE.Color(h);
// rows×cols の格子から形を作る。at(u,v) → {p, c, w:[[joint,weight],...]}
export function sheet(cols, rows, at, { close = true, uv = false } = {}) {
  const pos = [], col = [], si = [], sw = [], idx = [], uvs = [], W = cols + 1;
  for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const a = at(i / cols, j / rows), w = a.w.slice(0, 4), t = w.reduce((s, x) => s + x[1], 0); pos.push(...a.p); col.push(a.c.r, a.c.g, a.c.b); uvs.push(i / cols, j / rows); for (let k = 0; k < 4; k++) { si.push(w[k] ? w[k][0] : 0); sw.push(w[k] ? w[k][1] / t : 0); } }
  for (let j = 0; j < rows; j++) for (let i = 0; i < cols; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; idx.push(a, b, d, a, d, c); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); if (uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setIndex(idx); g.computeVertexNormals();
  if (close) { const n = g.attributes.normal; for (let j = 0; j <= rows; j++) { const a = j * W, b = a + cols, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; for (const k of [a, b]) n.setXYZ(k, x / l, y / l, z / l); } }
  return g;
}
// 骨に固定する部品（頭・手・靴・髪の下地）
export function rigid(g, joint, off = [0, 0, 0]) {
  g = g.clone(); g.translate(REST[joint][0] + off[0], REST[joint][1] + off[1], REST[joint][2] + off[2]); const n = g.attributes.position.count, si = new Uint16Array(n * 4), sw = new Float32Array(n * 4); for (let i = 0; i < n; i++) { si[i * 4] = joint; sw[i * 4] = 1; }
  g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4)); g.deleteAttribute('uv'); return g;
}
export const merge = list => { for (const g of list) if (g.attributes.uv) g.deleteAttribute('uv'); return mergeGeometries(list.map(g => { if (g.index.array instanceof Uint32Array) return g; const h = g.clone(); h.setIndex(new THREE.BufferAttribute(new Uint32Array(g.index.array), 1)); return h; })); };

const TORSO = [[-.07, .075, .066], [-.03, .112, .096], [.02, .114, .095], [.085, .083, .07], [.15, .092, .078], [.205, .105, .086], [.265, .106, .08], [.3, .088, .068], [.33, .058, .054], [.36, .049, .048], [.42, .05, .049]];
const spineW = y => y < .06 ? [[J.hips, 1]] : y < .13 ? [[J.hips, 1 - smooth(.06, .13, y)], [J.spine, smooth(.06, .13, y)]] : y < .235 ? [[J.spine, 1 - smooth(.14, .235, y)], [J.chest, smooth(.14, .235, y)]] : y < .33 ? [[J.chest, 1]] : [[J.chest, 1 - smooth(.33, .38, y)], [J.neck, smooth(.33, .38, y)]];
const ringP = (u, y, add) => { const a = u * Math.PI * 2, [rx, rz] = cat(TORSO, y); const f = Math.cos(a) > 0 ? smooth(.13, .19, y) * (1 - smooth(.22, .27, y)) * .012 * Math.cos(a) : 0; return [Math.sin(a) * (rx + add), y, Math.cos(a) * (rz + add + f)]; };
export function torso(skin) { return sheet(30, 26, (u, v) => { const y = lerp(-.07, .42, v); return { p: ringP(u, y, 0), c: skin, w: spineW(y) }; }); }

// 身ごろ。上端は首もとの線 neck(方位) に沿わせる。
export function bodice({ neck, color, add = .009, belt, y0 = .055 }) {
  return sheet(56, 18, (u, v) => { const top = neck(u * Math.PI * 2), y = lerp(y0, top, v), roll = v > .94 ? -(v - .94) / .06 * .008 : 0; return { p: ringP(u, y, add + roll), c: color(u, v, y), w: spineW(y) }; });
}
// 首もと・胴まわりに沿う細い飾りひも
export function trim(neck, r, color, add = .012, beads = 0, n = 112) {
  const pts = []; for (let i = 0; i < n; i++) pts.push(ringP(i / n, neck(i / n * Math.PI * 2), add));
  return sheet(n, 7, (u, v) => { const i = Math.round(u * n) % n, a = pts[i], b = pts[(i + 1) % n], c = pts[(i + n - 1) % n], t = new THREE.Vector3(b[0] - c[0], b[1] - c[1], b[2] - c[2]).normalize(), o = new THREE.Vector3(a[0], 0, a[2]).normalize(), up = new THREE.Vector3().crossVectors(t, o), k = v * Math.PI * 2, R = r * (beads ? .55 + .6 * Math.abs(Math.sin(u * Math.PI * beads)) : 1); return { p: [a[0] + (o.x * Math.cos(k) + up.x * Math.sin(k)) * R, a[1] + (o.y * Math.cos(k) + up.y * Math.sin(k)) * R, a[2] + (o.z * Math.cos(k) + up.z * Math.sin(k)) * R], c: color, w: spineW(a[1]) }; });
}
export function limb(kind, side, color, { from = 0, to = 1, add = 0 } = {}) {
  const arm = kind === 'arm', s = side > 0 ? 'L' : 'R', A = J[(arm ? 'arm' : 'thigh') + s], B = J[(arm ? 'fore' : 'shin') + s], E = J[(arm ? 'hand' : 'foot') + s], la = -OFFSET[B][1], lb = -OFFSET[E][1], L = la + lb, k = la / L;
  const R = arm ? [[-.12, .012], [-.08, .036], [0, .043], [.22, .036], [k, .0315], [.72, .0315], [.94, .0235], [1.02, .023]] : [[-.1, .03], [0, .062], [.25, .058], [k, .045], [.7, .046], [.92, .032], [1.04, .032]];
  return sheet(16, arm ? 26 : 26, (u, v) => { const t = lerp(arm ? -.12 : -.1, 1.02, lerp(from, to, v)), a = -u * Math.PI * 2, r = cat(R, t)[0] + add, w = smooth(k - .11, k + .11, t), top = arm ? 1 : smooth(-.12, .1, t), ww = []; if (top < 1) ww.push([J.hips, 1 - top]); ww.push([A, top * (1 - w)], [B, top * w]);
    const bulge = arm ? 0 : -.006 * smooth(k, .68, t) * (1 - smooth(.72, .95, t)); return { p: [REST[A][0] + Math.sin(a) * r, REST[A][1] - t * L, REST[A][2] + Math.cos(a) * r + bulge], c: color(t), w: ww }; });
}
// ふくらんだ袖。ひだを寄せた提灯の形。
export function puff(side, { r = .078, len = .1, pleats = 11, color, drop = 0, flat = .92 }) {
  const A = J['arm' + (side > 0 ? 'L' : 'R')], c = REST[A];
  return sheet(66, 20, (u, v) => { const a = -u * Math.PI * 2, prof = Math.pow(Math.sin(Math.PI * lerp(.1, .93, v)), .62), y = lerp(.052, -len, v) - drop, R = lerp(.038, r, prof) * (1 + .075 * Math.cos(a * pleats) * (.35 + .65 * Math.abs(v - .5) * 2)); return { p: [c[0] + side * .012 + Math.sin(a) * R, c[1] + y, c[2] + Math.cos(a) * R * flat], c: color(v, Math.cos(a * pleats)), w: [[A, .86], [J.chest, .14 * (1 - v)]] }; });
}
export function cuff(kind, side, t, r, tube, color, beads = 0) { // 腕や脚を巻く輪
  const arm = kind === 'arm', s = side > 0 ? 'L' : 'R', A = J[(arm ? 'arm' : 'thigh') + s], B = J[(arm ? 'fore' : 'shin') + s], E = J[(arm ? 'hand' : 'foot') + s], la = -OFFSET[B][1], L = la - OFFSET[E][1], k = la / L;
  return sheet(40, 8, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, T = tube * (beads ? .7 + .45 * Math.abs(Math.sin(u * Math.PI * beads)) : 1), R = r + Math.cos(b) * T; return { p: [REST[A][0] + Math.sin(a) * R, REST[A][1] - t * L + Math.sin(b) * T, REST[A][2] + Math.cos(a) * R], c: color, w: [[t < k ? A : B, 1]] }; });
}
