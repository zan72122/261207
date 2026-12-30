// 岩の見本：割れる前／ひび／開いた中身
import * as THREE from 'three';
import { stand } from './stand.js';
import { makeRock, octTable } from '../core/rockshape.js';
import { fracture } from '../core/voronoi.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
const ctx = stand(), look = { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) };
const put = (seed, x, z, mode, pal, layer) => {
  const s = makeRock(seed, { radius: 0.6, level: 4 }), m = rockMaterial(look), u = m.uniforms; setOct(layer, octTable(s));
  const f = mode ? fracture(s, { n: 26, seed, impact: [0.15, 0.4, 0.35], cavity: 0.42 }) : { frags: [{ com: [0, 0, 0], rmax: 0.6 }], position: s.pos, normal: s.nrm, index: s.idx };
  const g = new THREE.BufferGeometry(), nv = f.position.length / 3;
  g.setAttribute('position', new THREE.BufferAttribute(f.position, 3)); g.setAttribute('normal', mode ? new THREE.BufferAttribute(f.normal, 4, true) : new THREE.BufferAttribute(f.normal, 3));
  g.setAttribute('aEdge', new THREE.BufferAttribute(f.edge || new Float32Array(nv).fill(9), 1)); g.setAttribute('aId', new THREE.BufferAttribute(f.id || new Uint8Array(nv * 4), 4)); g.setIndex(new THREE.BufferAttribute(f.index, 1));
  u.uBase.value = allocRows(f.frags.length); u.uLayer.value = layer; u.uPal.value = pal; u.uRad.value = 0.6; u.uSc.value.set(...s.sc); u.uOff.value.set(seed * 0.137, seed * 0.291, seed * 0.53);
  if (mode === 1) { u.uHit.value.set(0.15, 0.4, 0.35, 0.75); u.uCrack.value.set(0.012, 1); }
  f.frags.forEach((q, i) => { const o = (u.uBase.value + i) * 16, c = q.com, k = mode === 2 ? 0.55 : 0; xfData.set([x + c[0] * (1 + k), 0.42 + c[1] * (1 + k), z + c[2] * (1 + k), 1, 0, 0, 0, 1, ...c, mode === 2 ? 0.001 : 0, Math.max(0, c[1] * (1 + k) - 0.1), q.rmax, 1, 0], o); });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
};
put(11, -1.55, 0, 0, 0, 0); put(12, 0, 0, 1, 1, 1); put(13, 1.7, 0, 2, 0, 2);
ctx.look(0, 1.35, 3.6, 0, 0.35, 0, 45); ctx.env(); ctx.frame(1); ctx.done();
