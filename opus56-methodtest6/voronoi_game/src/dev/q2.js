// 問い2の見くらべ：同じ岩・同じたたく点で、左＝A 事前（均一に割っておく）、右＝B その場（たたいた点を中心に割る）
// ?v=crack ひびだけ / peel 1回目のタップ（近くの4個が外れる） / open 少し開いた姿   &tap=0|1|2 たたく所   &size=M|L   &focus=たたいた点へ寄せる強さ
import * as THREE from 'three';
import { stand } from './stand.js';
import { octTable } from '../core/rockshape.js';
import { createFracturer, rockOf } from '../core/fracturer.js';
import { rockMaterial, rockDepth, setOct } from '../gfx/minerals.js';
import { xfData, allocRows } from '../gfx/shared.js';
import { oklch } from '../gfx/color.js';
import { SIZES, surf, optA, optB } from '../../bench/q2/common.js';
const Q = new URLSearchParams(location.search), v = Q.get('v') || 'crack', tap = +(Q.get('tap') || 0), z = Q.get('size') || 'M', seed = +(Q.get('seed') || 12);
const ctx = stand(), fr = createFracturer({ worker: false }), rad = SIZES[z].rock.radius, look = { kind: 0, a: oklch(0.74, 0.07, 68), b: oklch(0.62, 0.065, 52), c: oklch(0.82, 0.05, 82) };
const dir = [[0.1, 0.62, 0.78], [-0.72, 0.38, 0.58], [0.68, 0.1, 0.72]][tap], dl = Math.hypot(...dir), gold = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.0, 0.25) });
const put = (x, how, layer) => {
  const s = rockOf(seed, SIZES[z].rock), hit = surf(s, dir.map((c) => c / dl)), f = fr.now(s, how === 'A' ? optA(z, seed) : optB(z, seed, hit, +(Q.get('focus') || SIZES[z].focus))), m = rockMaterial(look), u = m.uniforms;
  setOct(layer, octTable(s));
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(f.position, 3)); g.setAttribute('normal', new THREE.BufferAttribute(f.normal, 4, true)); g.setAttribute('aEdge', new THREE.BufferAttribute(f.edge, 1)); g.setAttribute('aId', new THREE.BufferAttribute(f.id, 4)); g.setIndex(new THREE.BufferAttribute(f.index, 1));
  u.uBase.value = allocRows(f.n); u.uLayer.value = layer; u.uPal.value = 1; u.uRad.value = rad; u.uSc.value.set(...s.sc); u.uOff.value.set(seed * 0.137, seed * 0.291, seed * 0.53);
  if (v !== 'open') { u.uHit.value.set(...hit, rad * (v === 'crack' ? 2.6 : 1.1)); u.uCrack.value.set(0.012 * rad / 0.6, 1); }
  const near = new Float64Array(f.n).fill(1e9), P = f.position; for (let i = 0; i < f.vertexCount; i++) { const c = f.id[i * 4]; near[c] = Math.min(near[c], Math.hypot(P[i * 3] - hit[0], P[i * 3 + 1] - hit[1], P[i * 3 + 2] - hit[2])); }
  const off = new Set([...near.keys()].filter((i) => f.frags[i]).sort((a, b) => near[a] - near[b]).slice(0, 4)), h = hit.map((c) => c / Math.hypot(...hit));
  f.frags.forEach((q, i) => { if (!q) return; const c = q.com, o = (u.uBase.value + i) * 16; let d = [0, 0, 0];
    if (v === 'open') { const w = 0.2 + 0.32 * Math.exp(-((near[i] / rad) ** 2)); d = c.map((k) => k * w); } else if (v === 'peel' && off.has(i)) d = h.map((k, j) => k * rad * 0.42 + (c[j] - hit[j]) * 0.9);
    const y = rad * 0.72 + c[1] + d[1]; xfData.set([x + c[0] + d[0], y, c[2] + d[2], 1, 0, 0, 0, 1, ...c, v === 'crack' ? 0 : 0.001, Math.max(0, y - q.rmax * 0.8), q.rmax, 1, 0], o); });
  const mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; ctx.scene.add(mesh); ctx.pipe.cast(mesh, rockDepth(u));
  if (v === 'crack') { const b = new THREE.Mesh(new THREE.SphereGeometry(rad * 0.035, 16, 12), gold); b.position.set(x + hit[0] * 1.03, rad * 0.72 + hit[1] * 1.03, hit[2] * 1.03); ctx.scene.add(b); } // たたいた所の目印
  return f;
};
put(-rad * 1.25, 'A', 0); put(rad * 1.25, 'B', 1);
ctx.look(0, rad * 2.1, rad * 4.9, 0, rad * 0.74, 0, 36); ctx.env(); ctx.frame(1); ctx.done();
