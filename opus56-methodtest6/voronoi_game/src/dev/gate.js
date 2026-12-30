// 門と窓の見本。?v=見る場所,… &g=はめる数 &o=開き具合 &kind=岩の種類 &a=染み広がりの途中 &rot=向き &fix=1（色の光の計算の改善案）
import * as THREE from 'three';
import { stand } from './stand.js';
import { createGate } from '../gfx/gate.js';
import { oklch } from '../gfx/color.js';
const Q = new URLSearchParams(location.search), num = (k, d) => +(Q.get(k) ?? d), ctx = stand();
const LOOK = [{ kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) }, { kind: 1, a: oklch(0.6, 0.035, 235), b: oklch(0.5, 0.04, 255), c: oklch(0.72, 0.03, 220) }, { kind: 2, a: oklch(0.66, 0.05, 305), b: oklch(0.54, 0.06, 295), c: oklch(0.78, 0.04, 325) }];
const GEM = [[0.6, 0.22, 20], [0.72, 0.17, 65], [0.62, 0.17, 155], [0.55, 0.19, 262], [0.55, 0.21, 305], [0.7, 0.14, 215], [0.65, 0.22, 350], [0.8, 0.16, 95]].map((c) => oklch(...c));
const t0 = performance.now(), G = createGate(ctx, { x: 0, z: -9.5, rotY: num('rot', 0), look: LOOK[num('kind', 0)], cells: num('cells', 14), seed: num('seed', 1) }); const ms = performance.now() - t0;
ctx.scene.add(G.group);
const ng = Math.min(G.cellCount, num('g', 0)); for (let i = 0; i < ng; i++) G.setGem((i * 5) % G.cellCount, GEM[i % GEM.length]);
G.open(num('o', 0)); G.update(num('a', 1) * 0.6, 1);
if (Q.get('fix')) ctx.scene.traverse((m) => { if (m.material) m.material.fragmentShader = m.material.fragmentShader.replace(/if\(t>0\.&&r<1\.05\)\{.*?\}/s, 'if(t>.02&&r<1.){ vec3 g=textureLod(tWin,w*.5+.5,1.2+t*.12).rgb; float sh=max(c.g/max(uSunCol.g,1e-3),uWinS.z); c=mix(c,uSunCol*g*uWinS.y*sh,smoothstep(1.,.96,r)); }'); });
const VIEW = { f17: [0, 1.55, 7.5, 0, 2.1, -9.5, 50], f8: [0, 1.55, -1.5, 0, 2.45, -9.5, 50], left: [-5.2, 1.55, -4.6, 0, 2.3, -9.5, 50], right: [5.6, 1.6, -4.2, 0.2, 2.1, -9.5, 50], back: [2.6, 1.0, -5.6, 0, 3.2, -9.5, 45], floor: [2.2, 5.2, -1.6, 2.2, 0, -6.4, 45], win: [0.3, 2.3, -6.6, 0, 3.3, -9.5, 48], base: [2.6, 1.0, -7.2, 1.7, 0.3, -9.3, 42], door: [0, 1.5, -6.3, 0, 1.2, -9.5, 50], glass: [0.5, 3.0, -8.2, 0.35, 3.2, -9.5, 45], rim: [0.75, 2.4, -8.6, 0.6, 2.42, -9.4, 40] };
const vs = (Q.get('v') || 'f8').split(','), n = Math.ceil(Math.sqrt(vs.length)), cv = document.querySelector('canvas'), out = document.createElement('canvas');
ctx.env(0, 1.6, 0);
if (vs.length > 1) { out.width = innerWidth; out.height = innerHeight; out.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh'; document.body.appendChild(out); }
vs.forEach((v, i) => { ctx.look(...VIEW[v]); ctx.frame(num('t', 1)); if (vs.length > 1) out.getContext('2d').drawImage(cv, ((i % n) * innerWidth) / n, (Math.floor(i / n) * innerHeight) / n, innerWidth / n, innerHeight / n); });
let tris = 0, calls = 0; G.group.traverse((m) => { if (m.isMesh) { calls++; tris += m.geometry.index.count / 3; } });
const per = {}; G.group.traverse((m) => { if (m.isMesh) per[m.name] = m.geometry.index.count / 3; }); const by = {}; G.semantics().forEach((s) => (by[s.type] = (by[s.type] || 0) + 1));
window.info = { ms: Math.round(ms), tris, per, calls, cells: G.cellCount, filled: G.filled, by, statics: G.statics.length, hit: G.hit(new THREE.Ray(new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(0, 0, -1))), miss: G.hit(new THREE.Ray(new THREE.Vector3(0, 1.5, 0), new THREE.Vector3(0.6, 0, -1).normalize())) };
window.G = G; window.ctx = ctx; ctx.done();
