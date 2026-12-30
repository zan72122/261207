// 木・街灯・柵・石垣・遠景
import * as THREE from 'three';
import { Builder, G, T } from './kit.js';
import { patch, U, mats } from './look.js';
import { snowCap, snowMaterial, SNOWF } from './houses.js';
import { h0, heightAt, cliffZ, STEP, RAMPS, stampAO, POND } from './terrain.js';
import { oklch, shade, mixc, clamp, lerp, smooth, rng, noise2, noise3, fbm2, TAU, V } from './util.js';
const C = oklch;

const tiers = (n, H = 3.1, R = 1.18, y0 = 0.42) => Array.from({ length: n }, (_, i) => { const t = i / n; return { r: R * (1 - t * 0.74), y1: y0 + t * (H - 0.55), h: H * (0.44 - t * 0.09), ph: i * 1.7 }; });
const tierS = (t, sc = 1) => (u, v) => { const a = u * TAU, w = Math.cos(a * 8 + t.ph), r = t.r * sc * (0.02 + Math.pow(v, 0.86)) * (1 + 0.095 * w * v); return V(Math.sin(a) * r, t.y1 + t.h * (1 - v) - 0.10 * v * v * (0.6 + 0.6 * w) + 0.05, Math.cos(a) * r); };

export function treeGeos(n, nu, nv, nuS, nvS) {
  const B = new Builder(), ts = tiers(n), dk = C(0.30, 0.060, 172), md = C(0.44, 0.085, 162), lt = C(0.56, 0.095, 155);
  B.add(G.cyl(0.13, 0.19, 0.7, 10), C(0.42, 0.055, 48), T(0, 0.25, 0));
  for (const t of ts) {
    const S = tierS(t), P = [], I = [], id = (i, j) => j * (nu + 1) + i;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = S(i / nu, j / nv); P.push(p.x, p.y, p.z); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(i, j), b = id(i + 1, j), c = id(i, j + 1), d = id(i + 1, j + 1); I.push(a, c, b, b, c, d); }
    const k = P.length / 3; for (let i = 0; i <= nu; i++) { const p = S(i / nu, 1); P.push(p.x * 0.45, p.y + 0.22, p.z * 0.45); } for (let i = 0; i < nu; i++) I.push(id(i, nv), k + i, id(i + 1, nv), id(i + 1, nv), k + i, k + i + 1);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals();
    const nn = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = id(0, j), b = id(nu, j), x = nn.getX(a) + nn.getX(b), y = nn.getY(a) + nn.getY(b), z = nn.getZ(a) + nn.getZ(b), l = Math.hypot(x, y, z) || 1; nn.setXYZ(a, x / l, y / l, z / l); nn.setXYZ(b, x / l, y / l, z / l); }
    B.add(g, (p, q) => { const v = clamp((t.y1 + t.h - p.y) / t.h); return q.y < -0.1 ? dk : mixc(mixc(dk, md, smooth(0, 0.6, v)), lt, smooth(0.6, 1, v) * 0.75); }, null, { rough: 0.85, vary: 0.10 });
  }
  const green = B.build({ ao: 0.55, aoRange: 0.5, grid: 0.11 });
  const cap = snowCap(ts.map(t => { const S = tierS(t, 1.015); return (u, v) => { const a = u * TAU, k = 0.60 + 0.16 * Math.cos(a * 8 + t.ph) + 0.05 * Math.cos(a * 5 + 1); return S(u, v * k); }; }), { wrap: true, nu: nuS, nv: nvS, thick: 0.24, drip: 0.0, seed: 2 }).geometry;
  return { green, cap };
}

const WOBV = `attribute vec3 iFx; `; // x:雪 y:揺れ幅 z:位相
const WOBB = `{ float wy = max(0.0, transformed.y - 0.2); transformed.x += (sin(uTime * 19.0 + iFx.z) * iFx.y * 0.16 + sin(uTime * 1.1 + iFx.z) * 0.012) * wy * wy * 0.5; }`;
export class Forest {
  constructor(list, geos, shadows) {
    this.list = list; const n = list.length, fx = this.fx = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); fx.setUsage(THREE.DynamicDrawUsage);
    const green = geos.green.clone(), cap = geos.cap.clone(); green.setAttribute('iFx', fx); cap.setAttribute('iFx', fx);
    const gm = patch(new THREE.MeshStandardMaterial({ vertexColors: true }), { surf: true, key: 'tree', vertPars: WOBV, vert: WOBB });
    const cm = patch(new THREE.MeshStandardMaterial({ color: C(0.945, 0.016, 255), roughness: 0.93 }), { key: 'treecap', dust: 0, rim: 1.2, vertPars: WOBV + 'attribute vec3 aN, aDown; attribute float aRun;', vert: `transformed += aN * iFx.x; ${WOBB}`, frag: SNOWF });
    this.g = new THREE.InstancedMesh(green, gm, n); this.c = new THREE.InstancedMesh(cap, cm, n);
    const dep = (cap) => { const m = new THREE.MeshDepthMaterial(); m.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uTime;\n' + WOBV + (cap ? 'attribute vec3 aN;' : '')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (cap ? 'transformed += aN * iFx.x;' : '') + WOBB); }; m.customProgramCacheKey = () => 'td' + cap; return m; };
    this.g.customDepthMaterial = dep(false); this.c.customDepthMaterial = dep(true);
    const r = rng(n * 7), col = new THREE.Color();
    list.forEach((t, i) => { t.i = i; t.f = this; const m = T(t.x, t.y, t.z, 0, r() * TAU, 0, t.s * r.range(0.94, 1.06), t.s, t.s * r.range(0.94, 1.06)); this.g.setMatrixAt(i, m); this.c.setMatrixAt(i, m); const q = r.range(0.82, 1.18); this.g.setColorAt(i, col.setRGB(q * r.range(0.92, 1.05), q, q * r.range(0.95, 1.1))); fx.setXYZ(i, t.snow, 0, r() * 6); });
    this.g.castShadow = this.c.castShadow = shadows; this.g.receiveShadow = this.c.receiveShadow = shadows; this.g.computeBoundingSphere(); this.c.computeBoundingSphere(); this.c.boundingSphere.copy(this.g.boundingSphere); this.busy = true;
  }
  set(t, snow, wob) { this.fx.array[t.i * 3] = snow; this.fx.array[t.i * 3 + 1] = wob; this.fx.needsUpdate = true; }
}

// 冬のもみの大木（丘の頂上）
export function bigTree(propMat) {
  const g = new THREE.Group(), B = new Builder(), n = 6, H = 5.4, R = 1.95, ts = Array.from({ length: n }, (_, i) => { const t = i / n; return { r: R * (1 - t * 0.80), y1: 0.62 + t * (H - 0.75), h: 1.85 - t * 0.62, ph: i * 1.3 }; }), dk = C(0.27, 0.060, 170), md = C(0.42, 0.085, 160), lt = C(0.55, 0.10, 152);
  const S = t => (u, v) => { const a = u * TAU, w = Math.cos(a * 11 + t.ph), w2 = Math.cos(a * 23 + t.ph * 2), r = t.r * (0.02 + Math.pow(v, 0.84)) * (1 + (0.075 * w + 0.03 * w2) * v); return V(Math.sin(a) * r, t.y1 + t.h * (1 - v) - 0.13 * v * v * (0.7 + 0.5 * w), Math.cos(a) * r); };
  B.add(G.rcyl(0.24, 0.34, 1.1, 0.05, 14), C(0.42, 0.055, 48), T(0, 0.4, 0)); const nu = 66, nv = 8;
  for (const t of ts) { const s = S(t), P = [], I = [], id = (i, j) => j * (nu + 1) + i; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const p = s(i / nu, j / nv); P.push(p.x, p.y, p.z); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = id(i, j), b = a + 1, c = id(i, j + 1), d = c + 1; I.push(a, c, b, b, c, d); } const k = P.length / 3; for (let i = 0; i <= nu; i++) { const p = s(i / nu, 1); P.push(p.x * 0.4, p.y + 0.34, p.z * 0.4); } for (let i = 0; i < nu; i++) I.push(id(i, nv), k + i, id(i + 1, nv), id(i + 1, nv), k + i, k + i + 1);
    const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setIndex(I); q.computeVertexNormals(); B.add(q, (p, m) => { const v = clamp((t.y1 + t.h - p.y) / t.h); return m.y < -0.1 ? dk : mixc(mixc(dk, md, smooth(0, .6, v)), lt, smooth(.6, 1, v) * .8); }, null, { rough: .85, vary: .12 }); }
  // 鉢がわりの雪まみれの石囲い
  const r = rng(8); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; B.add(G.rbox(0.40, r.range(.3, .42), .30, .1), shade(C(.62, .02, 285), r.range(.8, 1.15)), T(Math.sin(a) * .95, .12, Math.cos(a) * .95, 0, a, 0)); }
  const m = new THREE.Mesh(B.build({ aoRange: .8, grid: .14 }), propMat); m.castShadow = m.receiveShadow = true; g.add(m);
  const cap = snowCap(ts.map(t => { const s = S(t); return (u, v) => { const a = u * TAU, k = .56 + .17 * Math.cos(a * 11 + t.ph) + .05 * Math.cos(a * 7); return s(u, v * k); }; }), { wrap: true, nu: 60, nv: 7, thick: .24, drip: 0, seed: 31 }); g.add(cap);
  // 飾りの場所（11個）と電飾のらせん
  const slots = []; const order = [[0, -.42], [0, .38], [1, 0.0], [1, -.72], [1, .70], [2, -.40], [2, .40], [3, 0.0], [3, -.62], [3, .62], [4, .02]]; for (const [ti, a] of order) { const t = ts[ti], p = S(t)(((a / TAU) + 1) % 1, .95), o = V(Math.sin(a), 0, Math.cos(a)); slots.push(p.addScaledVector(o, .10).add(V(0, -.14, 0))); }
  const lights = []; for (const [ti, t] of ts.entries()) { const cnt = Math.round(20 * (1 - ti / 8)); for (let i = 0; i < cnt; i++) { const u = (i + ti * .37) / cnt, p = S(t)(u % 1, .80 + .10 * Math.sin(i * 2.4)), a = u * TAU; lights.push(p.add(V(Math.sin(a) * .07, .07, Math.cos(a) * .07))); } }
  const ss = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU + Math.PI / 2, q = i % 2 ? .21 : .46; ss[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q); } ss.closePath();
  const starM = patch(new THREE.MeshStandardMaterial({ color: C(.86, .15, 88), roughness: .3, metalness: .25, emissive: C(.78, .16, 80), emissiveIntensity: 0 }), { dust: 0, key: 'star' }), sg = new THREE.ExtrudeGeometry(ss, { depth: .06, bevelEnabled: true, bevelSize: .07, bevelThickness: .11, bevelSegments: 2 }); sg.translate(0, 0, -.03);
  const star = new THREE.Mesh(sg, starM); star.position.y = H + .70; star.castShadow = true; g.add(star);
  return { group: g, cap, slots, lights, star, top: H + .7 };
}

export function lampPost(propMat) {
  const B = new Builder(), ir = C(0.36, 0.045, 200); B.add(G.rcyl(.15, .20, .22, .04, 12), ir, T(0, .08, 0), { rough: .55, metal: .35 }); B.add(G.cyl(.05, .07, 2.1, 10), ir, T(0, 1.15, 0), { rough: .55, metal: .35 }); for (const y of [.42, 1.9]) B.add(G.tor(.075, .025, 8, 16), ir, T(0, y, 0, Math.PI / 2), { rough: .55, metal: .35 });
  B.add(G.rcyl(.15, .10, .07, .02, 6), ir, T(0, 2.22, 0), { rough: .55, metal: .35 }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; B.add(G.cyl(.012, .012, .40, 5), ir, T(Math.sin(a) * .165, 2.44, Math.cos(a) * .165, Math.cos(a) * .10, 0, -Math.sin(a) * .10), { rough: .55, metal: .35 }); } B.add(G.cone(.27, .20, 6), ir, T(0, 2.74, 0), { rough: .55, metal: .35 }); B.add(G.sph(.05, 8, 6), ir, T(0, 2.87, 0), { rough: .55, metal: .35 });
  B.add(G.tor(.13, .035, 8, 20), C(.60, .20, 26), T(0, 1.72, .09), { rough: .5 }); // 赤いリボン飾り
  return B.build({ aoRange: .3, grid: .06 });
}

export function fence(len, seed = 1) { const B = new Builder(), r = rng(seed), w = C(.90, .022, 80); for (let x = 0; x <= len + .01; x += .30) { const s = new THREE.Shape(), h = .62 + r.range(-.03, .03); s.moveTo(-.075, 0); s.lineTo(.075, 0); s.lineTo(.075, h); s.quadraticCurveTo(0, h + .13, -.075, h); B.add(G.ext(s, .05, .012, 1, 4), shade(w, r.range(.92, 1.04)), T(x, 0, 0, 0, 0, r.range(-.04, .04))); } for (const y of [.20, .47]) B.add(G.rbox(len + .2, .075, .05, .02), shade(w, .95), T(len / 2, y, -.05)); return B.build({ aoRange: .25, grid: .06 }); }

export function rocks(propMat) { // 段差の石垣
  const g = new THREE.Group();
  for (let k = 0; k < 2; k++) { const B = new Builder(), r = rng(60 + k); for (let row = 0; row < 5; row++) for (let x = -15; x < 15;) { const w = r.range(.55, 1.05), h = r.range(.46, .58), xx = x + w / 2, t = (row + .5) / 5, cz = cliffZ[k](xx) + lerp(.50, -.22, t); const off = row % 2 ? .3 : 0; B.add(G.rbox(w * .98, h, .58, .15, 2), shade(mixc(C(.60, .028, 285), C(.64, .035, 60), r()), r.range(.78, 1.12)), T(xx + off, k * STEP + t * (STEP - .02), cz, -.20, r.range(-.12, .12), r.range(-.05, .05)), { vary: .10, rough: .92 }); x += w; } const m = new THREE.Mesh(B.build({ aoRange: .4, grid: .16, ground: false }), propMat); m.receiveShadow = true; m.castShadow = true; g.add(m); }
  return g;
}

export function mountains() {
  const g = new THREE.Group(), mk = (z, h, w, seed, a, b) => { const nx = 150, nz = 16, P = [], Cc = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = (i / nx - .5) * w, t = j / nz; const ridge = h * (.42 + .85 * Math.pow(1 - Math.abs(2 * fbm2(x * .021 + seed, seed, 4) - 1), 2.4)) * (.82 + .2 * fbm2(x * .09, seed + 3, 3)); const y = ridge * Math.pow(t, .92) * (1 + .22 * (fbm2(x * .07 + 5, t * 2.6 + seed, 4) - .5) * Math.sin(t * Math.PI)) - 1; P.push(x, y, z - t * 14 + 5 * (fbm2(x * .06, t * 3 + seed, 3) - .5)); const rock = smooth(.56, .70, fbm2(x * .16 + seed * 3, t * 5, 4)) * smooth(.22, .5, t) * (1 - smooth(.86, 1, t)), c = mixc(a, b, rock * .75); Cc.push(c.r, c.g, c.b); } for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const q = j * (nx + 1) + i; I.push(q, q + 1, q + nx + 1, q + 1, q + nx + 2, q + nx + 1); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); q.setIndex(I); q.computeVertexNormals(); const m = new THREE.Mesh(q, patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 }), { dust: 0, warm: 0, rim: 0, key: 'mt' })); m.frustumCulled = false; g.add(m); };
  mk(-78, 15, 210, 2.3, C(.93, .025, 250), C(.60, .055, 262)); mk(-104, 27, 300, 9.1, C(.93, .025, 250), C(.62, .055, 262)); return g;
}
