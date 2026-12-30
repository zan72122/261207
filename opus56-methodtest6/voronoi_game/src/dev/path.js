// 道の見本。?v=見る場所:はめた枚数[:途中の秒],…  1枚の紙にならべて撮る
import * as THREE from 'three';
import { stand } from './stand.js';
import { mat } from '../gfx/shared.js';
import { rng } from '../core/rng.js';
import { createPath } from '../gfx/path.js';
const Q = new URLSearchParams(location.search), num = (k, d) => +(Q.get(k) ?? d), ctx = stand();
const S1 = [[0, 6.4], [0.7, 4.5], [0.95, 2.4], [0.35, 0.2], [-0.65, -2.1], [-0.95, -4.4], [-0.45, -6.6], [0, -8.4]];
const t0 = performance.now(), P = createPath(ctx, { points: S1, ground: ctx.ground, seed: num('seed', 1) }), ms = performance.now() - t0; ctx.scene.add(P.group);
// 映りこみを確かめるため、本番の谷に似た「まわりの丘」を置く
{ const r = rng(4), m = mat({ vs: 'out vec3 vW,vN; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; vN=mat3(modelMatrix)*normal; gl_Position=projectionMatrix*viewMatrix*w; }', fs: 'in vec3 vW,vN; void main(){ vec4 a=nz(vW*.07),b=nz(vW*.35); Surf s; s.N=bump(normalize(vN),a.xyz*.5+b.xyz*.6,.9); s.alb=mix({oklch(.5,.07,128)},{oklch(.66,.06,75)},sat(a.a*2.+.4))*(1.+.4*b.a); s.rough=.9; s.f0=.03; s.ao=1.; s.wrap=0.; s.trans=vec3(0.); s.emit=vec3(0.); oC=vec4(fogged(shade(s,vW,normalize(cameraPosition-vW),normalize(vN)),vW),1.); }' });
  for (let i = 0; i < 26; i++) { const a = (i / 26) * 6.283 + r.range(-0.1, 0.1), d = r.range(11.5, 15), q = r.range(1.6, 3.6), h = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), m); h.position.set(Math.cos(a) * d, -0.4, Math.sin(a) * d); h.scale.set(q * 1.2, q * r.range(0.7, 1.3), q); ctx.scene.add(h); } }
const pals = (Q.get('pals') || '0,1,2,0,7').split(',').map(Number);
const VIEW = { start: [0, 1.55, 8.2, 0, 0.35, -2, 50], near: [0.55, 0.78, 5.0, 0.72, 0, 4.25, 50], glint: [1.75, 1.2, 5.2, 0.6, 0, 3.6, 50], macro: [0.55, 0.42, 4.75, 0.7, 0, 4.4, 50], low: [0.1, 0.3, 6.9, 0.75, 0.0, 3.2, 45], walk: [0.6, 1.55, 5, 0.6, 0, 1.6, 50], top: [0.3, 9, 0.5, 0.0, 0, 0.2, 60], back: [-0.6, 1.2, -4, 0.8, 0, 2, 50] };
const vs = (Q.get('v') || 'start:24').split(','), c = Math.ceil(Math.sqrt(vs.length)), rows = Math.ceil(vs.length / c), cv = document.querySelector('canvas'), out = document.createElement('canvas'), W = innerWidth, H = innerHeight;
ctx.look(0, 1.5, 6, 0, 0, 0); ctx.env(0.6, 0.6, 3);
if (vs.length > 1) { out.width = W; out.height = H; out.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.appendChild(out); ctx.pipe.resize(Math.floor(W / c), Math.floor(H / rows)); }
let stats;
vs.forEach((s, k) => {
  const [v, n, a] = s.split(':'); P.reset(); const N = Math.min(P.count, +(n || 0)), mid = a !== undefined ? 1 : 0;
  for (let i = 0; i < N - mid; i++) P.place(i, { pal: pals[(i * 7 + (i >> 2)) % pals.length], seed: num('ts', 5) * 100 + i, instant: true });
  if (mid) { P.place(N - 1, { pal: pals[1], seed: 77 }); for (let t = 0; t < +a - 1e-6; t += 1 / 60) P.update(1 / 60, t); }
  ctx.look(...VIEW[v]); ctx.frame(1); stats = { ...ctx.pipe.stats }; if (vs.length > 1) out.getContext('2d').drawImage(cv, (k % c) * Math.floor(W / c), Math.floor(k / c) * Math.floor(H / rows));
});
const rr = P.slots.map((s) => +(s.inn / s.r).toFixed(2)).sort(); const lift = P.slots.map((s) => s.p[1] - ctx.ground.h(s.p[0], s.p[2]));
window.info = { ms: Math.round(ms), count: P.count, tris: P.triangles, L: P.length, draws: P.group.children.length, stats, thin: rr.slice(0, 5), r: [Math.min(...P.slots.map((s) => s.r)), Math.max(...P.slots.map((s) => s.r))], lift: [Math.min(...lift), Math.max(...lift)], sem: P.semantics().length, order: P.slots.every((s, i) => !i || s.s >= P.slots[i - 1].s) };
window.P = P; window.ctx = ctx; ctx.done();
