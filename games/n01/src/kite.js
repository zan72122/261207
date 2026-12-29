// 凧・しっぽ・糸・旗
import * as THREE from 'three';
import { baked } from './store.js';
import { clamp, damp, easeOutBack, lch, mix, noise3, sat, PI, TAU } from './util.js';
import { air, parts, toGeo } from './kit.js';

const V3 = THREE.Vector3, U = 1.75, css = (L, C, H, a = 1) => `oklch(${L} ${C} ${H} / ${a})`, INK = css(.26, .04, 40), WHITE = css(.985, .008, 90), BLUSH = css(.76, .13, 15, .75);
export const RAIN = [25, 48, 72, 98, 128, 155, 190, 225, 255, 290, 325, 355].map((h, i) => lch([.66, .74, .82, .88, .82, .76, .8, .72, .64, .66, .74, .74][i], [.2, .18, .16, .16, .19, .15, .11, .13, .16, .17, .18, .17][i], h));

// 点を通るなめらかな輪郭。[x, y, 角ばり]
function smoothLoop(P, n = 14) {
  const o = [], N = P.length; for (let i = 0; i < N; i++) { const a = P[(i + N - 1) % N], b = P[i], c = P[(i + 1) % N], d = P[(i + 2) % N], kb = b[2] ? 0 : 1, kc = c[2] ? 0 : 1; for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, f = q => { const m0 = kb * (c[q] - a[q]) * .5 + (1 - kb) * (c[q] - b[q]), m1 = kc * (d[q] - b[q]) * .5 + (1 - kc) * (c[q] - b[q]); return (2 * t3 - 3 * t2 + 1) * b[q] + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * c[q] + (t3 - t2) * m1; }; o.push([f(0), f(1)]); } } return o;
}
const face = (c, x, y, s, { eye = 'dot', mouth = 'smile', gap = .3 } = {}) => {
  for (const q of [-1, 1]) { const X = x + q * gap * s; c.fillStyle = BLUSH; c.beginPath(); c.ellipse(X + q * .17 * s, y + .2 * s, .13 * s, .09 * s, 0, 0, TAU); c.fill(); c.strokeStyle = c.fillStyle = INK; c.lineWidth = .055 * s; c.lineCap = 'round';
    if (eye === 'dot') { c.beginPath(); c.ellipse(X, y, .085 * s, .125 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X - .025 * s, y - .05 * s, .035 * s, 0, TAU); c.arc(X + .03 * s, y + .05 * s, .018 * s, 0, TAU); c.fill(); }
    if (eye === 'happy') { c.beginPath(); c.arc(X, y + .05 * s, .11 * s, PI * 1.08, PI * 1.92); c.stroke(); }
    if (eye === 'big') { c.fillStyle = WHITE; c.beginPath(); c.ellipse(X, y, .24 * s, .28 * s, 0, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.ellipse(X - q * .05 * s, y + .03 * s, .13 * s, .165 * s, 0, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(X - q * .05 * s - .04 * s, y - .05 * s, .055 * s, 0, TAU); c.arc(X - q * .05 * s + .05 * s, y + .09 * s, .026 * s, 0, TAU); c.fill(); } }
  c.strokeStyle = INK; c.lineWidth = .05 * s; c.lineCap = c.lineJoin = 'round'; if (mouth === 'smile') { c.beginPath(); c.arc(x, y + .1 * s, .16 * s, PI * .16, PI * .84); c.stroke(); } if (mouth === 'open') { c.beginPath(); c.arc(x, y + .16 * s, .15 * s, 0, PI); c.closePath(); c.fillStyle = css(.55, .17, 20); c.fill(); c.stroke(); }
};
const stitch = (c, path) => { c.save(); c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = .022; c.setLineDash([.07, .05]); path(); c.stroke(); c.restore(); };
const poly = (c, p) => { c.beginPath(); p.forEach(([x, y], i) => i ? c.lineTo(x, y) : c.moveTo(x, y)); c.closePath(); };

// 図案。輪郭（y上）と絵（y下）、しっぽ
const rb = (x, y, len, w, col, o = {}) => ({ x, y, len, w, col, n: 20, ...o });
export const DESIGNS = [
  { // にこにこ四角だこ
    out: [[0, 1.5, 1], [-1.22, .3, 1], [0, -1.5, 1], [1.22, .3, 1]], c: [0, .15], rim: lch(.985, .01, 90),
    paint(c) { const q = [[[0, -1.5], [-1.22, -.3], [0, -.3]], [[0, -1.5], [1.22, -.3], [0, -.3]], [[-1.22, -.3], [0, 1.5], [0, -.3]], [[1.22, -.3], [0, 1.5], [0, -.3]]], k = [[.7, .19, 32], [.88, .165, 92], [.74, .13, 225], [.82, .16, 145]]; q.forEach((p, i) => { c.fillStyle = css(...k[i]); poly(c, p); c.fill(); }); stitch(c, () => { c.beginPath(); c.moveTo(0, -1.5); c.lineTo(0, -.95); c.moveTo(0, .35); c.lineTo(0, 1.5); c.moveTo(-1.22, -.3); c.lineTo(-.66, -.3); c.moveTo(.66, -.3); c.lineTo(1.22, -.3); }); c.fillStyle = WHITE; c.beginPath(); c.arc(0, -.3, .64, 0, TAU); c.fill(); stitch(c, () => { c.beginPath(); c.arc(0, -.3, .69, 0, TAU); }); face(c, 0, -.38, .92, { mouth: 'open' }); },
    tails: [rb(0, -1.5, 5.2, .035, lch(.97, .02, 90), { n: 26, bows: RAIN }), rb(-1.2, .3, 1.3, .16, lch(.7, .19, 32), { n: 10 }), rb(1.2, .3, 1.3, .16, lch(.88, .165, 92), { n: 10 })],
  },
  { // たこの たこ
    out: [[0, 1.42], [-.7, 1.22], [-1.12, .6], [-1.12, -.05], [-.98, -.52], [-.62, -.82], [-.2, -.72], [.2, -.72], [.62, -.82], [.98, -.52], [1.12, -.05], [1.12, .6], [.7, 1.22]], c: [0, .25], rim: lch(.62, .2, 28),
    paint(c) { const g = c.createRadialGradient(-.3, -.8, .1, 0, 0, 1.9); g.addColorStop(0, css(.76, .18, 35)); g.addColorStop(1, css(.62, .21, 26)); c.fillStyle = g; c.fillRect(-2, -2, 4, 4); c.fillStyle = 'rgba(255,255,255,.16)'; for (const [x, y, r] of [[.7, -.86, .1], [.86, -.62, .07], [-.82, .34, .08], [.84, .3, .09], [-.3, .56, .06], [.42, .54, .07]]) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); } c.save(); c.translate(0, -.8); c.rotate(-.06); c.fillStyle = WHITE; c.beginPath(); c.moveTo(-1.5, -.02); c.quadraticCurveTo(0, -.2, 1.5, -.02); c.lineTo(1.5, .24); c.quadraticCurveTo(0, .06, -1.5, .24); c.fill(); c.fillStyle = css(.6, .17, 255); for (let i = -4; i < 5; i++) { c.beginPath(); c.arc(i * .29, .01 + i * i * .0085, .062, 0, TAU); c.fill(); } c.restore(); face(c, 0, -.12, 1.12, { eye: 'big', mouth: '', gap: .36 }); c.fillStyle = css(.72, .19, 32); c.strokeStyle = css(.52, .19, 25); c.lineWidth = .05; c.beginPath(); c.ellipse(0, .27, .2, .17, 0, 0, TAU); c.fill(); c.stroke(); c.fillStyle = css(.42, .13, 20); c.beginPath(); c.ellipse(0, .27, .09, .08, 0, 0, TAU); c.fill(); },
    tails: Array.from({ length: 8 }, (_, i) => { const t = (i - 3.5) / 3.5; return rb(t * .86, -.74 + (1 - Math.abs(t)) * .06 + Math.abs(t) ** 3 * .28, 2.7 + (1 - Math.abs(t)) * .7, .3, lch(i % 2 ? .68 : .63, .2, 29), { n: 16, taper: .55, spots: lch(.9, .07, 40) }); }),
  },
  { // ながれぼし
    out: Array.from({ length: 10 }, (_, i) => { const a = i / 10 * TAU + PI / 2, r = i % 2 ? .78 : 1.55; return [Math.cos(a) * r, Math.sin(a) * r, 0]; }), c: [0, 0], rim: lch(.98, .05, 95),
    paint(c) { const g = c.createRadialGradient(0, -.3, .1, 0, 0, 1.6); g.addColorStop(0, css(.95, .12, 98)); g.addColorStop(1, css(.84, .17, 82)); c.fillStyle = g; c.fillRect(-2, -2, 4, 4); stitch(c, () => { c.beginPath(); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - PI / 2; c.moveTo(Math.cos(a) * .72, Math.sin(a) * .72); c.lineTo(Math.cos(a) * 1.36, Math.sin(a) * 1.36); } }); face(c, 0, -.06, 1.15, { eye: 'happy' }); },
    tails: [0, 1, 2, 3, 4, 5].map(i => rb((i - 2.5) * .2, -.72 - (i % 5 ? .02 : 0), 4.6 - Math.abs(i - 2.5) * .25, .2, lch([.68, .78, .88, .8, .72, .68][i], [.2, .17, .16, .17, .14, .16][i], [25, 55, 98, 145, 235, 300][i]), { n: 24 })),
  },
  { // こい
    out: [[0, 1.55], [-.42, 1.34], [-.72, .8], [-.78, .42], [-1.3, .02], [-1.16, -.36], [-.66, -.3], [-.46, -.85], [-.3, -1.3], [.3, -1.3], [.46, -.85], [.66, -.3], [1.16, -.36], [1.3, .02], [.78, .42], [.72, .8], [.42, 1.34]], c: [0, .1], rim: lch(.98, .015, 90),
    paint(c) { c.fillStyle = css(.66, .2, 28); c.fillRect(-2, -2, 4, 4); c.fillStyle = css(.8, .15, 55); c.beginPath(); c.ellipse(-1.2, .12, .5, .42, .3, 0, TAU); c.ellipse(1.2, .12, .5, .42, -.3, 0, TAU); c.fill(); for (let j = 0; j < 9; j++) for (let i = -4; i < 5; i++) { const x = (i + (j % 2) * .5) * .3, y = -.36 + j * .2; if (Math.abs(x) > .74 - Math.max(0, y) * .3) continue; c.fillStyle = [css(.98, .015, 90), css(.84, .13, 60), css(.72, .19, 35)][(i + j * 2 + 20) % 3]; c.strokeStyle = css(.56, .18, 26, .5); c.lineWidth = .02; c.beginPath(); c.arc(x, y, .17, 0, PI); c.closePath(); c.fill(); c.stroke(); } c.fillStyle = WHITE; c.beginPath(); c.moveTo(-1, -.44); c.quadraticCurveTo(0, -.24, 1, -.44); c.lineTo(1, -2); c.lineTo(-1, -2); c.fill(); c.fillStyle = css(.66, .2, 28); c.beginPath(); c.arc(0, -1.5, .3, 0, TAU); c.fill(); face(c, 0, -.86, 1, { eye: 'dot', gap: .34 }); },
    tails: [rb(-.17, -1.28, 3.2, .46, lch(.66, .2, 28), { n: 18, taper: -.5, flick: -1 }), rb(.17, -1.28, 3.2, .46, lch(.8, .15, 55), { n: 18, taper: -.5, flick: 1 }), rb(0, -1.28, 2.6, .2, lch(.97, .02, 90), { n: 14 })],
  },
  { // ロケット
    out: [[0, 1.62, 1], [-.46, .98], [-.62, .4], [-.62, -.3], [-1.16, -.86], [-1.14, -1.26, 1], [-.5, -.96], [.5, -.96], [1.14, -1.26, 1], [1.16, -.86], [.62, -.3], [.62, .4], [.46, .98]], c: [0, -.1], rim: lch(.98, .01, 90),
    paint(c) { c.fillStyle = css(.965, .015, 240); c.fillRect(-2, -2, 4, 4); c.fillStyle = css(.66, .2, 28); c.beginPath(); c.moveTo(-1, -.86); c.quadraticCurveTo(0, -.7, 1, -.86); c.lineTo(1, -2); c.lineTo(-1, -2); c.fill(); for (const s of [-1, 1]) { c.fillStyle = css(.62, .15, 250); c.beginPath(); c.moveTo(s * .6, .22); c.lineTo(s * 1.4, .8); c.lineTo(s * 1.4, 1.5); c.lineTo(s * .42, .97); c.closePath(); c.fill(); } c.fillStyle = css(.85, .16, 90); c.fillRect(-.7, .62, 1.4, .14); c.fillStyle = css(.62, .15, 250); c.beginPath(); c.arc(0, -.08, .52, 0, TAU); c.fill(); c.fillStyle = css(.86, .08, 215); c.beginPath(); c.arc(0, -.08, .42, 0, TAU); c.fill(); c.save(); c.clip(); c.fillStyle = css(.9, .15, 95); c.beginPath(); c.ellipse(0, .1, .34, .36, 0, 0, TAU); c.fill(); c.fillStyle = css(.72, .18, 50); c.beginPath(); c.moveTo(-.08, .06); c.lineTo(.08, .06); c.lineTo(0, .17); c.fill(); face(c, 0, -.02, .58, { mouth: '', gap: .28 }); c.restore(); stitch(c, () => { c.beginPath(); c.arc(0, -.08, .57, 0, TAU); c.moveTo(-.6, .52); c.lineTo(.6, .52); }); },
    tails: [-2, -1, 0, 1, 2].map(i => rb(i * .19, -.95, 3.3 - Math.abs(i) * .5, .27, lch([.86, .74, .66][Math.abs(i)] || .8, [.17, .19, .2][Math.abs(i)] || .1, [95, 55, 28][Math.abs(i)]), { n: 18, taper: .75 })),
  },
];

const texCache = {}, geoCache = {};
function clothTex(i) {
  if (texCache[i]) return texCache[i]; const S = 1024, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d'); c.setTransform(S / U / 2, 0, 0, S / U / 2, S / 2, S / 2); DESIGNS[i].paint(c);
  c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = .05; c.fillStyle = '#403020'; for (let k = 0; k < S; k += 6) { c.fillRect(k, 0, 1.4, S); c.fillRect(0, k, S, 1.4); } // 布目
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return texCache[i] = t;
}
function sailGeo(i) {
  if (geoCache[i]) return geoCache[i]; const D = DESIGNS[i], L = smoothLoop(D.out, Math.ceil(120 / D.out.length)), N = L.length, K = 8, pos = [], uv = [], e = [], idx = [];
  for (let k = 0; k <= K; k++) for (let j = 0; j < N; j++) { const t = k / K, x = mix(D.c[0], L[j][0], t), y = mix(D.c[1], L[j][1], t); pos.push(x, y, 0); uv.push(x / U / 2 + .5, y / U / 2 + .5); e.push(t); }
  for (let k = 0; k < K; k++) for (let j = 0; j < N; j++) { const a = k * N + j, b = k * N + (j + 1) % N, c = a + N, d = b + N; idx.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(pos.map((v, q) => q % 3 === 2 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aE', new THREE.Float32BufferAttribute(e, 1)); g.setIndex(idx);
  const rim = parts(P => { P.tube([...L, L[0]].map(p => [p[0], p[1], .012]), .034, D.rim, 0, { seg: 6 }); }), rg = toGeo(rim); rg.setAttribute('aE', new THREE.Float32BufferAttribute(new Array(rim.pos.length / 3).fill(1), 1)); return geoCache[i] = { g, rg };
}
const BEND = `float bE=aE*aE; float fl=sin(uTime*9.+position.x*3.4+position.y*2.1)+.6*sin(uTime*14.3+position.y*5.2-position.x*2.); transformed.z+=-.26*(1.-bE)+fl*.028*bE*(.5+uWind)+.10*abs(position.x);`;
export function clothMat(shared, map, bend, lines) {
  const m = new THREE.MeshStandardMaterial({ map: map || null, vertexColors: !map, roughness: .82, side: THREE.DoubleSide });
  air(m, shared, s => {
    if (bend) s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; uniform float uTime,uWind;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal=normalize(normal+(abs(normal.z)>.99?vec3(-position.x*.24-sign(position.x)*.08,-position.y*.2,0.):vec3(0.)));').replace('#include <begin_vertex>', '#include <begin_vertex>\n' + BEND);
    // 日が裏から差すと布が透けて光る
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 uSunCol;').replace('#include <opaque_fragment>', `{ vec3 Ls=normalize((viewMatrix*vec4(uSunDir,0.)).xyz); float tr=clamp(-dot(normal,Ls),0.,1.); outgoingLight+=diffuseColor.rgb*(uSunCol*tr*.62+.10); }\n#include <opaque_fragment>`);
  }); const key = 'cloth' + !!map + !!bend + !!lines; m.customProgramCacheKey = () => key; return m;
}

// しっぽ：節をつないだ帯。風に流されてあとからついてくる。
class Tails {
  constructor(list, shared, scale) {
    this.scale = scale; this.t = Math.random() * 9; this.R = list.map(t => ({ ...t, seg: t.len / (t.n - 1) * scale, p: Array.from({ length: t.n }, () => new V3()), q: Array.from({ length: t.n }, () => new V3()), ph: Math.random() * 6 })); let v = 0; const idx = [];
    for (const r of this.R) { r.o = v; for (let i = 0; i < r.n - 1; i++) { const a = v + i * 2; idx.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } v += r.n * 2; if (r.bows) { r.bo = v; r.bn = Math.floor((r.n - 2) / 4); for (let i = 0; i < r.bn; i++) { const a = v + i * 6; idx.push(a, a + 1, a + 2, a + 3, a + 4, a + 5); } v += r.bn * 6; } }
    this.pos = new Float32Array(v * 3); this.nor = new Float32Array(v * 3); this.col = new Float32Array(v * 3); const g = this.geo = new THREE.BufferGeometry(); for (const [n, a] of [['position', this.pos], ['normal', this.nor], ['color', this.col]]) { const b = new THREE.BufferAttribute(a, 3); if (n !== 'color') b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(n, b); } g.setIndex(idx);
    for (const r of this.R) { for (let i = 0; i < r.n; i++) for (const s of [0, 1]) { const c = r.spots && i % 2 ? r.spots.map((x, j) => mix(x, r.col[j], .45)) : r.col; this.col.set(c, (r.o + i * 2 + s) * 3); } if (r.bows) for (let i = 0; i < r.bn; i++) for (let k = 0; k < 6; k++) this.col.set(r.bows[(i * 2) % r.bows.length], (r.bo + i * 6 + k) * 3); }
    this.mesh = new THREE.Mesh(g, clothMat(shared)); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.fresh = true; this.A = new V3(); this.X = new V3(); this.Z = new V3();
  }
  update(dt, M, wind, floor) {
    this.t += dt; const { A, X, Z } = this, T = new V3(), S = new V3(), N = new V3(), Y = new V3(), h = Math.min(dt, 1 / 40); M.extractBasis(X, Y, Z); X.normalize(); Y.normalize(); Z.normalize();
    for (const r of this.R) {
      A.set(r.x, r.y, .02).applyMatrix4(M); if (this.fresh) for (let i = 0; i < r.n; i++) { r.p[i].copy(A).addScaledVector(Y, -r.seg * i); r.q[i].copy(r.p[i]); }
      if (A.distanceToSquared(r.p[0]) > 16) { const d = A.clone().sub(r.p[0]); r.p.forEach((p, i) => { p.add(d); r.q[i].add(d); }); }
      for (let i = 1; i < r.n; i++) { const p = r.p[i], q = r.q[i], k = i / r.n, n = this.t * 2.6 + r.ph; const vx = (p.x - q.x) * .94, vy = (p.y - q.y) * .94, vz = (p.z - q.z) * .94; q.copy(p); const w = 1.2 + wind * 3.4; p.x += vx + (Math.sin(n - i * .5) * w * 1.3 + noise3(p.x * .4, p.y * .4 - this.t, r.ph) * w * 1.5 + .5) * h * h * 6; p.y += vy - (5.2 - wind * 2.2) * h * h * 6; p.z += vz + (Math.cos(n * .8 - i * .42) * w * .8 + .9 + wind * 1.6) * h * h * 6 * (.4 + k); if (floor && p.y < 8) p.y = Math.max(p.y, floor(p.x, p.z) + .06); }
      r.p[0].copy(A); r.q[0].copy(A); for (let it = 0; it < 3; it++) for (let i = 1; i < r.n; i++) { const a = r.p[i - 1], b = r.p[i]; T.subVectors(b, a); const l = T.length() || 1e-4, d = (l - r.seg) / l; if (i === 1) b.addScaledVector(T, -d); else { a.addScaledVector(T, d * .28); b.addScaledVector(T, -d * .72); } }
      for (let i = 0; i < r.n; i++) {
        const t = i / (r.n - 1); T.subVectors(r.p[Math.min(r.n - 1, i + 1)], r.p[Math.max(0, i - 1)]).normalize(); const tw = Math.sin(this.t * 2.1 + r.ph - i * .4) * .75 * t; S.copy(X).multiplyScalar(Math.cos(tw)).addScaledVector(Z, Math.sin(tw)); S.addScaledVector(T, -S.dot(T)).normalize(); N.crossVectors(S, T).negate().normalize(); if (!(N.lengthSq() > .5)) N.set(0, 0, 1);
        let w = r.w * .5 * this.scale; if (r.taper > 0) w *= 1 - r.taper * t; else if (r.taper < 0) w *= (1 - r.taper * t) * (t > .93 ? .8 : 1);
        for (const s of [0, 1]) { const o = (r.o + i * 2 + s) * 3, k = (s ? 1 : -1) * w + (r.flick ? r.flick * t * t * .3 * this.scale : 0), P = r.p[i]; this.pos[o] = P.x + S.x * k; this.pos[o + 1] = P.y + S.y * k; this.pos[o + 2] = P.z + S.z * k; this.nor[o] = N.x; this.nor[o + 1] = N.y; this.nor[o + 2] = N.z; }
        if (r.bows && i % 4 === 3 && (i >> 2) < r.bn) { const b = i >> 2, P = r.p[i], a = Math.sin(this.t * 3 + b) * .25, q = .27 * this.scale; for (const s of [0, 1]) for (let k = 0; k < 3; k++) { const o = (r.bo + b * 6 + s * 3 + (s && k ? 3 - k : k)) * 3, sg = s ? 1 : -1, l = k ? sg * q : 0, u = k === 1 ? q * .5 : k === 2 ? -q * .5 : 0; this.pos[o] = P.x + S.x * l + T.x * (u + l * a) + N.x * .02; this.pos[o + 1] = P.y + S.y * l + T.y * (u + l * a) + N.y * .02; this.pos[o + 2] = P.z + S.z * l + T.z * (u + l * a) + N.z * .02; this.nor[o] = N.x; this.nor[o + 1] = N.y; this.nor[o + 2] = N.z; } }
      }
    }
    this.fresh = false; this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}

export class Kite {
  constructor(scene, shared, i, scale = 1) { this.scene = scene; this.shared = shared; this.g = new THREE.Group(); this.g.scale.setScalar(scale); this.scale = scale; scene.add(this.g); this.p = new V3(); this.roll = 0; this.pitch = 0; this.yaw = 0; this.spin = 0; this.pop = 1; this.set(i); }
  set(i) {
    this.i = i = (i + DESIGNS.length) % DESIGNS.length; const { g, rg } = sailGeo(i); this.g.clear(); if (this.tail) { this.scene.remove(this.tail.mesh); this.tail.geo.dispose(); }
    this.sail = new THREE.Mesh(g, clothMat(this.shared, clothTex(i), true)); this.rim = new THREE.Mesh(rg, clothMat(this.shared, null, true)); for (const m of [this.sail, this.rim]) { m.castShadow = true; m.frustumCulled = false; this.g.add(m); }
    this.tail = new Tails(DESIGNS[i].tails, this.shared, this.scale); this.scene.add(this.tail.mesh); this.pop = 0;
  }
  remove() { this.scene.remove(this.g, this.tail.mesh); this.tail.geo.dispose(); }
  update(dt, wind, floor) {
    this.pop = Math.min(1, this.pop + dt * 2.2); const s = this.scale * mix(.55, 1, easeOutBack(this.pop)); this.g.position.copy(this.p); this.g.scale.setScalar(s); this.g.rotation.set(this.pitch, this.yaw, this.roll + this.spin, 'YXZ'); this.g.updateMatrixWorld(); this.tail.update(dt, this.g.matrixWorld, wind, floor);
  }
  anchor() { return new V3(0, .12, -.3).applyMatrix4(this.g.matrixWorld); }
}

// 糸。たるみ・はじいた震えつきの曲線を、画面で細くなりすぎない太さの管にする。
export class Line {
  constructor(scene, mat, seg = 90) {
    this.n = seg; this.k = 5; const v = (seg + 1) * this.k; this.pos = new Float32Array(v * 3); this.nor = new Float32Array(v * 3); const idx = []; for (let i = 0; i < seg; i++) for (let j = 0; j < this.k; j++) { const a = i * this.k + j, b = i * this.k + (j + 1) % this.k; idx.push(a, b, a + this.k, b, b + this.k, a + this.k); }
    const g = this.geo = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3).setUsage(THREE.DynamicDrawUsage)); const cl = lch(.52, .13, 30); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(v * 3).map((_, i) => cl[i % 3]), 3)); g.setAttribute('aMat', new THREE.BufferAttribute(new Float32Array(v * 2), 2)); g.setIndex(idx); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; scene.add(this.mesh); this.a = new V3(); this.b = new V3(); this.sag = 0; this.pl = 0; this.pt = 0; this.len = 1;
  }
  pluck(k = 1) { this.pl = k; this.pt = 0; }
  // 凧から d メートル下の点
  at(t, o = new V3()) { const s = 4 * t * (1 - t); o.lerpVectors(this.a, this.b, t); o.y -= s * this.sag; const v = this.pl * Math.sin(this.pt * 34) * Math.sin(Math.min(1, t * 6) * PI * .5) * Math.exp(-t * 2.2); o.x += v * Math.sin(t * 40); return o; }
  update(dt, cam, a, b, sag, px) {
    this.a.copy(a); this.b.copy(b); this.sag = sag; this.pt += dt; this.pl *= Math.exp(-dt * 3.2); this.len = a.distanceTo(b); const P = new V3(), Q = new V3(), T = new V3(), X = new V3(), Y = new V3();
    for (let i = 0; i <= this.n; i++) { const t = Math.pow(i / this.n, 1.9); this.at(t, P); this.at(Math.min(1, t + .004), Q); T.subVectors(Q, P); if (T.lengthSq() < 1e-9) T.subVectors(b, a); T.normalize(); X.set(1, 0, 0).addScaledVector(T, -T.x).normalize(); Y.crossVectors(T, X); const r = Math.max(.016, P.distanceTo(cam) / px * 1.05); for (let j = 0; j < this.k; j++) { const u = j / this.k * TAU, c = Math.cos(u), s = Math.sin(u), o = (i * this.k + j) * 3; for (const [q, e] of [[0, 'x'], [1, 'y'], [2, 'z']]) { const n = X[e] * c + Y[e] * s; this.nor[o + q] = n; this.pos[o + q] = P[e] + n * r; } } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = true;
  }
}

// 旗：1段のばすごとに1枚、風に乗って糸をのぼっていく
export class Flags {
  constructor(scene, shared, max = 12) {
    this.max = max; const n = 9, pos = [], nor = [], idx = [], e = []; for (let i = 0; i <= n; i++) { const t = i / n, h = .2 * (1 - t * .35), cut = i === n ? .1 : 0; pos.push(t * .78 - cut * 0, h, 0, t * .78 - (i === n ? .2 : 0), 0, 0, t * .78, -h, 0); for (let k = 0; k < 3; k++) { nor.push(0, 0, 1); e.push(t); } if (i < n) for (const k of [0, 1]) { const a = i * 3 + k; idx.push(a, a + 1, a + 3, a + 3, a + 1, a + 4); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(e, 1)); g.setAttribute('color', new THREE.Float32BufferAttribute(new Array(pos.length).fill(1), 3)); g.setIndex(idx); const m = clothMat(shared, null, false, true), base = m.onBeforeCompile;
    m.onBeforeCompile = s => { base(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aE; uniform float uTime,uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ float w=uTime*(7.+uWind*5.)-aE*5.5+instanceMatrix[3].x*2.+instanceMatrix[3].y*1.7; transformed.z+=sin(w)*.13*aE; transformed.y+=cos(w*.7)*.05*aE-aE*aE*.12*(1.-uWind); }'); }; m.customProgramCacheKey = () => 'flag';
    this.m = new THREE.InstancedMesh(g, m, max); this.m.frustumCulled = false; this.m.castShadow = true; scene.add(this.m); this.f = Array.from({ length: max }, (_, i) => ({ on: 0, t: 0, d: 0, s: 0, v: 0 })); RAIN.forEach((c, i) => this.m.setColorAt(i, new THREE.Color(...c))); this.P = new V3(); this.Q = new THREE.Quaternion(); this.M = new THREE.Matrix4();
  }
  slot(i) { return 1.35 + i * .66; }
  add(i, d) { Object.assign(this.f[i], { on: 1, d, t: 0, s: 0 }); }
  update(dt, line, wind) {
    this.f.forEach((f, i) => { f.t += dt; const D = this.slot(i); if (f.on) f.d = damp(f.d, D, f.t < .18 ? 0 : 3.4, dt); else f.d += dt * (6 + f.d); f.s = damp(f.s, f.on ? 1 : 0, f.on ? 9 : 3, dt); const far = 1; line.at(clamp(f.d / Math.max(line.len, .1), 0, .97), this.P); const s = f.s * (1 + .25 * Math.max(0, Math.sin(Math.min(1, f.t * 1.6) * PI))) * far; this.Q.setFromEuler(new THREE.Euler(0, -.42 + Math.sin(f.t * 1.3 + i) * .12, .06 + Math.sin(f.t * 1.9 + i * 1.3) * .1)); this.M.compose(this.P, this.Q, new V3(s, s, s)); this.m.setMatrixAt(i, this.M); }); this.m.instanceMatrix.needsUpdate = true; this.m.visible = this.f.some(f => f.s > .01);
  }
}

// 次の1段をまきとった毛糸玉。ここをタップすると糸がのびる。
export const yarnGeo = () => baked('yarn', () => {
  return toGeo(parts(P => { P.ball([0, 0, 0], [.36, .36, .36], [.86, .86, .86], 0, { seg: 22 }); for (let k = 0; k < 5; k++) { const ax = new V3(Math.sin(k * 2.4), Math.cos(k * 1.7), Math.sin(k * 1.1 + 1)).normalize(), u = new V3(0, 0, 1).cross(ax).normalize(), w = new V3().crossVectors(ax, u); for (const o of [-.17, -.057, .057, .17]) { const pts = []; for (let i = 0; i <= 26; i++) { const a = i / 26 * TAU, r = Math.sqrt(.375 * .375 - o * o); pts.push([ax.x * o + (u.x * Math.cos(a) + w.x * Math.sin(a)) * r, ax.y * o + (u.y * Math.cos(a) + w.y * Math.sin(a)) * r, ax.z * o + (u.z * Math.cos(a) + w.z * Math.sin(a)) * r]); } P.tube(pts, .05, k % 2 ? [1, 1, 1] : [1.12, 1.12, 1.12], 0, { seg: 5, fuzz: .5 }); } } }));
});
export { sat };
