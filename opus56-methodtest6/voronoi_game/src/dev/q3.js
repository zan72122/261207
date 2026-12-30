// 問い3の見くらべ台：記録した位置（results/q3_poses.json）で、同じ岩の破片を方式ごとに置く。?set=0&m=F&t=2&n=列の数
import * as THREE from 'three';
import { stand } from './stand.js';
import { octTable } from '../core/rockshape.js';
import { pieces, ground } from '../../bench/q3/scene.mjs';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
import P from '../../results/q3_poses.json';
const q = new URLSearchParams(location.search), S = P.sets[+(q.get('set') || 0)], ctx = stand({ ground });
const { shape: s, f } = pieces(S.seed, S.n, P.size), look = { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) };
const m = rockMaterial(look), u = m.uniforms, g = new THREE.BufferGeometry(); setOct(0, octTable(s));
g.setAttribute('position', new THREE.BufferAttribute(f.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.normal, 4, true)); g.setAttribute('aEdge', new THREE.BufferAttribute(f.edge, 1)); g.setAttribute('aId', new THREE.BufferAttribute(f.id, 4)); g.setIndex(new THREE.BufferAttribute(f.index, 1));
u.uBase.value = allocRows(f.frags.length); u.uLayer.value = 0; u.uPal.value = 0; u.uRad.value = P.size; u.uSc.value.set(...s.sc); u.uOff.value.set(S.seed * 0.137, S.seed * 0.291, S.seed * 0.53);
const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
ctx.look(0, 1.9, 3.1, 0, 0.18, 0.1, 42); ctx.env();
window.show = (id, ti) => { const a = S.m[id][ti]; let k = 0; f.frags.forEach((e, i) => { if (!e) return; const [x, y, z, ...r] = a.slice(k, k + 7); k += 7; xfData.set([x, y, z, 1, ...r, ...e.com, 0.001, Math.max(0, y - ground.h(x, z) - e.r), e.rmax, 1, 0], (u.uBase.value + i) * 16); }); ctx.frame(1); ctx.pipe.r.getContext().finish(); return document.querySelector('canvas').toDataURL('image/jpeg', 0.85); };
window.show(q.get('m') || 'R', +(q.get('t') || 0)); ctx.done();
