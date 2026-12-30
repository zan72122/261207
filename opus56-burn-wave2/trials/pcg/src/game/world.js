import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { ok, css, PLANK } from './color.js';
import { rng } from '../common.mjs';

export const BANK_Y = .3, ROCK_Y = .27, SPAN = 6; // SPAN = 岸の幅 (次の川の手前の岸まで)
const edge = (z, s) => .3 + .055 * Math.sin(z * 2.1 + s) + .035 * Math.sin(z * 4.7 + s * 2.3);
const NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.55+vn(p*2.1+7.3)*.3+vn(p*4.3+3.1)*.15;}`;
const glsl = c => `vec3(${c.r.toFixed(4)},${c.g.toFixed(4)},${c.b.toFixed(4)})`;
export const shared = { uTime: { value: 0 } };

function inject(m, uniforms, { color = '', normal = '' }) {
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared, uniforms);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vP;varying vec2 vWP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=(vec4(transformed,1.)).xz;vWP=(modelMatrix*vec4(transformed,1.)).xz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec2 vP;varying vec2 vWP;uniform float uTime;${Object.keys(uniforms).map(k => k === 'uRocks' ? 'uniform vec2 uRocks[24];' : k === 'uN' ? 'uniform int uN;' : `uniform float ${k};`).join('')}${NOISE}`)
      .replace('#include <color_fragment>', '#include <color_fragment>\n' + color).replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + normal);
  };
  m.customProgramCacheKey = () => color.length + ':' + normal.length;
  return m;
}
const grassMat = inject(new T.MeshStandardMaterial({ vertexColors: true, roughness: .95, envMapIntensity: .55 }), {}, { color: `
  float g1=fbm(vWP*.9); float g2=vn(vWP*vec2(26.,9.)+g1*6.);
  diffuseColor.rgb*=mix(.86,1.12,g1)*mix(.93,1.06,g2);
  diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.16,1.05,.78),smoothstep(.52,.72,fbm(vWP*.45+9.)));` });

function bankGeo(xOut, seed, dir) { // dir=+1: 右がわが川 (手前の岸) / -1: 左がわが川
  const Z0 = -15, Z1 = 13, n = 190, prof = [[0, .3, 0], [.16, .3, 0], [.07, .29, 0], [.015, .24, .35], [0, .16, 1], [.03, .02, 1], [.05, -.4, 1]];
  const top = ok(.77, .145, 128), lip = ok(.70, .15, 132), soil = ok(.58, .075, 62), wet = ok(.44, .06, 62);
  const pos = [], col = [], idx = [], N = prof.length;
  for (let i = 0; i <= n; i++) { const z = Z0 + (Z1 - Z0) * i / n, e = edge(z, seed);
    prof.forEach(([dx, y, t], k) => { const x = k === 0 ? xOut : k < 5 ? e - dx : e + dx * .4; pos.push(k === 0 ? xOut : x, y, z); const c = k < 2 ? top : k === 2 ? lip : k === 3 ? lip.clone().lerp(soil, .45) : k === 4 ? soil : wet; col.push(c.r, c.g, c.b); }); }
  for (let i = 0; i < n; i++) for (let k = 0; k < N - 1; k++) { const a = i * N + k, b = a + N; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new T.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals();
  if (dir < 0) { g.scale(-1, 1, 1); const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const q = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = q; } g.computeVertexNormals(); }
  return g;
}
export function filler() { const g = new T.PlaneGeometry(14, 28, 1, 1); g.rotateX(-Math.PI / 2); g.translate(0, BANK_Y, -1); const c = ok(.77, .145, 128); g.setAttribute('color', new T.Float32BufferAttribute(new Array(4).fill([c.r, c.g, c.b]).flat(), 3)); const m = new T.Mesh(g, grassMat); m.receiveShadow = true; return m; }

const deep = ok(.60, .115, 222), shal = ok(.76, .10, 200), foam = ok(.965, .018, 200), glint = ok(.90, .06, 195);
const waterColor = `
  vec2 p=vP; float t=uTime;
  float eL=.3+.055*sin(p.y*2.1+uSeed)+.035*sin(p.y*4.7+uSeed*2.3), eR=uW-(.3+.055*sin(p.y*2.1+uSeed+4.)+.035*sin(p.y*4.7+(uSeed+4.)*2.3));
  float d=min(p.x-eL,eR-p.x);
  float warp=fbm(vec2(p.x*1.4,p.y*.6-t*.35));
  float f1=fbm(vec2(p.x*2.6+warp*1.6,p.y*1.05-t*.85)), f2=fbm(vec2(p.x*3.4-warp*1.2+5.,p.y*1.3-t*1.15));
  float line=pow(1.-abs(2.*f1-1.),9.)*.6+pow(1.-abs(2.*f2-1.),11.)*.55;
  vec3 c=mix(${glsl(shal)},${glsl(deep)},smoothstep(.0,.95,d+warp*.35-.1));
  c=mix(c,${glsl(glint)},clamp(line,0.,1.)*.55);
  float fo=smoothstep(.11+.05*sin(t*1.3+p.y*3.),.0,d-.05*f1)*.9;
  for(int i=0;i<24;i++){ if(i>=uN)break; vec2 q=p-uRocks[i]; float a=atan(q.y,q.x); float r=length(q)-.035*sin(a*5.+t*1.1+float(i))-.02*sin(a*9.-t*1.7);
    fo=max(fo,smoothstep(.47,.37,r)*.95); float ring=abs(r-.44-fract(t*.28+float(i)*.37)*.24); fo=max(fo,smoothstep(.022,.0,ring)*(1.-fract(t*.28+float(i)*.37))*.55);
    float wk=smoothstep(.0,.35,q.y)*smoothstep(1.35,.4,q.y); float lat=abs(abs(q.x)-.27-q.y*.09); fo=max(fo,wk*smoothstep(.075,.0,lat+f2*.05)*.55); c=mix(c,${glsl(deep)}*.72,smoothstep(.62,.36,r)*.45*(1.-fo)); }
  diffuseColor.rgb=mix(c,${glsl(foam)},clamp(fo,0.,1.));`;
const waterNormal = `
  { vec2 q=vec2(vP.x*3.2,vP.y*1.5-uTime*.9); float e=.12; float a=fbm(q),b=fbm(q+vec2(e,0.)),cc=fbm(q+vec2(0.,e)); normal=normalize(normal+(viewMatrix*vec4((a-b)*1.5,0.,(a-cc)*1.5,0.)).xyz); }`;

function woodTex(seed) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'), r = rng(seed);
  g.fillStyle = css(.76, .095, 68); g.fillRect(0, 0, 256, 64);
  for (let i = 0; i < 46; i++) { const y = r() * 64, a = r() * 3; g.strokeStyle = css(.6 + r() * .25, .08, 60 + r() * 14, .28); g.lineWidth = .6 + r() * 1.8; g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + Math.sin(x * .02 + a) * 2.4); g.stroke(); }
  for (let i = 0; i < 2; i++) { const x = 30 + r() * 196, y = 12 + r() * 40; for (let k = 5; k > 0; k--) { g.strokeStyle = css(.5, .08, 52, .5); g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, k * 2.4, k * 1.3, 0, 0, 7); g.stroke(); } }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 4; return t;
}
let wood;
export const plankW = .46;
export function makePlank(len, i = 0) {
  wood ??= [1, 2, 3].map(s => new T.MeshStandardMaterial({ map: woodTex(s), roughness: .78, envMapIntensity: .7 }));
  const g = new T.Group(), L = len - .14, inner = new T.Group(); g.add(inner);
  [-1, 1].forEach((s, k) => { const b = new T.Mesh(new RoundedBoxGeometry(L - (k ? .02 : 0), .085, plankW / 2 - .012, 2, .024), wood[(i + k) % 3]); const uv = b.geometry.attributes.uv, p = b.geometry.attributes.position; for (let q = 0; q < uv.count; q++) uv.setXY(q, (p.getX(q) + i * .37) * .55, (p.getZ(q) + .5) * 1.1); b.position.z = s * plankW / 4; b.castShadow = b.receiveShadow = true; inner.add(b); });
  const paint = new T.MeshStandardMaterial({ color: ok(...PLANK[len]), roughness: .55, envMapIntensity: .8 });
  const bar = x => { const b = new T.Mesh(new RoundedBoxGeometry(.085, .12, plankW + .02, 2, .03), paint); b.position.x = x; b.castShadow = true; inner.add(b); };
  bar(-L / 2 + .1); bar(L / 2 - .1);
  for (let k = 0; k < len; k++) { const d = new T.Mesh(new T.CylinderGeometry(.075, .075, .02, 20), paint); d.position.set((k - (len - 1) / 2) * (len === 1 ? 0 : .8), .046, 0); inner.add(d); }
  g.userData = { inner, len, paint }; return g;
}
export function makeGhost(len) { // 置ける場所の光
  const L = len - .14, sh = new T.Shape(), w = plankW / 2 + .05, l = L / 2 + .03, r = .12;
  sh.moveTo(-l + r, -w); sh.lineTo(l - r, -w); sh.quadraticCurveTo(l, -w, l, -w + r); sh.lineTo(l, w - r); sh.quadraticCurveTo(l, w, l - r, w); sh.lineTo(-l + r, w); sh.quadraticCurveTo(-l, w, -l, w - r); sh.lineTo(-l, -w + r); sh.quadraticCurveTo(-l, -w, -l + r, -w);
  const [cl, cc, ch] = PLANK[len];
  const fill = new T.Mesh(new T.ShapeGeometry(sh, 6), new T.MeshBasicMaterial({ color: ok(cl + .06, cc, ch), transparent: true, opacity: .6, depthWrite: false, toneMapped: false }));
  const pts = sh.getPoints(8).map(p => new T.Vector3(p.x, p.y, 0)), tube = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, true, 'catmullrom', .1), 90, .034, 6, true), new T.MeshBasicMaterial({ color: ok(.985, .04, ch), transparent: true, toneMapped: false }));
  const g = new T.Group(), q = new T.Group(); q.rotation.x = -Math.PI / 2; q.add(fill, tube); g.add(q); g.userData = { fill, tube }; return g;
}
function lump(rad, detail, seed, amp, sy) {
  const g = new T.IcosahedronGeometry(rad, detail), p = g.attributes.position, v = new T.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); const n = v.clone().normalize(); const k = 1 + amp * (Math.sin(n.x * 3.1 + seed) * Math.cos(n.z * 2.7 + seed * 1.7) + .5 * Math.sin(n.y * 5 + seed * 2.1 + n.x * 4)); v.multiplyScalar(k); v.y *= sy; p.setXYZ(i, v.x, v.y, v.z); }
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = mergeVerts(g); m.computeVertexNormals(); return m;
}
function mergeVerts(g) { const p = g.attributes.position, map = new Map(), pos = [], idx = []; for (let i = 0; i < p.count; i++) { const k = [p.getX(i), p.getY(i), p.getZ(i)].map(v => v.toFixed(4)).join(); if (!map.has(k)) { map.set(k, pos.length / 3); pos.push(p.getX(i), p.getY(i), p.getZ(i)); } idx.push(map.get(k)); } const o = new T.BufferGeometry(); o.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); o.setIndex(idx); return o; }
const paintY = (g, lo, hi, a, b) => { const p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const k = T.MathUtils.smoothstep(p.getY(i), lo, hi), q = a.clone().lerp(b, k); c.push(q.r, q.g, q.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); return g; };
const lumpMat = new T.MeshStandardMaterial({ vertexColors: true, roughness: .92, envMapIntensity: .6 });
let G; // 使い回す形
function geos() {
  if (G) return G; G = {};
  G.rock = [0, 1, 2, 3].map(s => { const g = lump(.345, 4, s * 2.3 + 1, .055, .86); const p = g.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) > .2) p.setY(i, .2 + (p.getY(i) - .2) * .18); g.computeVertexNormals(); return paintY(g, .02, .19, ok(.56, .028, 250), ok(.79, .034, 88)); });
  G.leaf = [0, 1, 2].map(s => paintY(lump(.6, 3, s * 3.1 + 2, .13, .92), -.5, .5, ok(.52, .12, 146), ok(.79, .15, 124)));
  G.leafP = [0, 1, 2].map(s => paintY(lump(.6, 3, s * 3.1 + 2, .13, .92), -.5, .5, ok(.68, .12, 355), ok(.90, .065, 5)));
  G.trunk = paintY(new T.CylinderGeometry(.1, .16, .9, 10), -.4, .4, ok(.44, .06, 50), ok(.58, .07, 58));
  const pet = []; for (let i = 0; i < 5; i++) { const s = new T.SphereGeometry(.05, 8, 6); s.scale(1, .35, .72); s.translate(.055, .13, 0); s.rotateY(i * Math.PI * .4); pet.push(s); } G.petal = mergeGeometries(pet);
  G.core = new T.SphereGeometry(.032, 8, 6); G.core.translate(0, .142, 0);
  const bl = []; for (let i = 0; i < 5; i++) { const b = new T.ConeGeometry(.018, .16 + (i % 3) * .035, 4); b.translate(0, .08, 0); b.rotateZ((i - 2) * .24); b.rotateY(i * 1.9); bl.push(b); } G.tuft = mergeGeometries(bl);
  return G;
}
const flowerMat = new T.MeshStandardMaterial({ roughness: .8, envMapIntensity: .8 }), coreMat = new T.MeshStandardMaterial({ color: ok(.86, .16, 88), roughness: .7 }), tuftMat = new T.MeshStandardMaterial({ color: ok(.68, .155, 134), roughness: .95 });
const PETALS = [[.95, .03, 90], [.82, .11, 5], [.86, .13, 95], [.76, .11, 300], [.80, .10, 235]];

export function buildLevel(board, cb, seed, deco = true) {
  const g = new T.Group(), r = rng(seed), half = (board.h - 1) / 2, W1 = board.w + 1, Q = geos();
  const own = []; const keep = o => { own.push(o); return o; };
  const s1 = (seed % 97) * .31;
  const L = new T.Mesh(keep(bankGeo(-SPAN / 2, s1, 1)), grassMat), R = new T.Mesh(keep(bankGeo(-SPAN / 2, s1 + 4, -1)), grassMat); R.position.x = W1; [L, R].forEach(m => { m.receiveShadow = true; g.add(m); });
  const uRocks = Array.from({ length: 24 }, (_, i) => board.rocks[i] ? new T.Vector2(board.rocks[i][0], board.rocks[i][1] - half) : new T.Vector2(99, 99));
  const wg = keep(new T.PlaneGeometry(W1, 28)); wg.rotateX(-Math.PI / 2); wg.translate(W1 / 2, 0, -1);
  const wm = keep(inject(new T.MeshStandardMaterial({ roughness: .22, envMapIntensity: .5 }), { uRocks: { value: uRocks }, uN: { value: board.rocks.length }, uSeed: { value: s1 }, uW: { value: W1 } }, { color: waterColor, normal: waterNormal }));
  const water = new T.Mesh(wg, wm); water.receiveShadow = true; g.add(water);
  const rocks = board.rocks.map(([x, y], i) => { const m = new T.Mesh(Q.rock[(i + seed) % 4], lumpMat); m.position.set(x, .06, y - half); m.rotation.y = r() * 6.3; m.castShadow = m.receiveShadow = true; g.add(m); return m; });
  const sway = [];
  if (deco) {
    const back = -Math.max(half + 1.9, 2.95), front = half + 1.15, spots = [];
    const free = (x, z, d) => spots.every(([a, b, c]) => Math.hypot(a - x, b - z) > c + d);
    for (const [x0, x1] of [[-SPAN / 2, -.35], [W1 + .35, W1 + SPAN / 2]]) for (let i = 0; i < 9; i++) { // 木は奥だけ (手前に置くと盤面を隠す)
      const x = x0 + r() * (x1 - x0), z = back - r() * 5; if (!free(x, z, .55)) continue; spots.push([x, z, .55]);
      const t = new T.Group(), k = .75 + r() * .5, set = r() < .33 ? Q.leafP : Q.leaf; const tr = new T.Mesh(Q.trunk, lumpMat); tr.position.y = .42; t.add(tr);
      [[0, 1.12, 0, 1], [-.34, .92, .1, .68], [.34, .98, -.05, .72]].forEach(([a, b, c, s], j) => { const m = new T.Mesh(set[j], lumpMat); m.position.set(a, b, c); m.scale.setScalar(s); m.rotation.y = r() * 6; t.add(m); });
      t.traverse(o => { o.castShadow = o.receiveShadow = true; }); t.position.set(x, BANK_Y, z); t.scale.setScalar(k); g.add(t); sway.push([t, r() * 6]);
    }
    const put = (n, fn) => { const o = new T.Object3D(), list = []; for (let i = 0; i < n; i++) { const side = r() < .5, x = side ? -SPAN / 2 + r() * (SPAN / 2 - .1) : W1 + .1 + r() * (SPAN / 2 - .1), z = -9 + r() * 17; const mid = z > back + .4 && z < front - .1; if (mid && (side || Math.abs(z) < half + .3) && r() < .97) continue; o.position.set(x, BANK_Y - .01, z); o.rotation.y = r() * 6; o.scale.setScalar(.75 + r() * .75); o.updateMatrix(); list.push(o.matrix.clone()); } fn(list); };
    put(260, l => { const m = keep(new T.InstancedMesh(Q.tuft, tuftMat, l.length)); l.forEach((q, i) => m.setMatrixAt(i, q)); g.add(m); });
    put(150, l => { const m = keep(new T.InstancedMesh(Q.petal, flowerMat, l.length)), c = keep(new T.InstancedMesh(Q.core, coreMat, l.length)); l.forEach((q, i) => { m.setMatrixAt(i, q); c.setMatrixAt(i, q); m.setColorAt(i, ok(...PETALS[Math.floor(r() * 5)])); }); m.castShadow = true; g.add(m, c); });
  }
  return { g, rocks, water, sway, half, W1, dispose() { own.forEach(o => o.dispose?.()); g.parent?.remove(g); } };
}
