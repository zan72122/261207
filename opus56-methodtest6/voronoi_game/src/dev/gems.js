// 宝石の見本：?v=near|one|ground|back|dark|glow
import * as THREE from 'three';
import { stand, LIGHT } from './stand.js';
import { createGems, KINDS, hullOf, facesOf } from '../gfx/gems.js';
import { rng } from '../core/rng.js';
import { oklch, mul } from '../gfx/color.js';
const q = new URLSearchParams(location.search), v = q.get('v') || 'near', rot = +(q.get('r') || 0), t0 = +(q.get('t') || 1);
const dark = { ...LIGHT.valley, amb: LIGHT.valley.amb.map((c) => mul(c, 0.34)), fogCol: oklch(0.36, 0.05, 300), fogSun: oklch(0.5, 0.05, 320), sunCol: mul(oklch(0.93, 0.05, 80), 3.4), ex: 0.9 };
const ctx = stand({ light: v === 'dark' ? dark : LIGHT.valley }), gems = createGems(ctx, { max: 64 }); ctx.scene.add(gems.group);
const E = new THREE.Euler(), Q = new THREE.Quaternion(), Y = new THREE.Quaternion();
const put = (kind, x, y, z, size, e, glow = 0) => { const g = gems.add(kind, size); Q.setFromEuler(E.set(...e)); g.x = x; g.y = y; g.z = z; [g.qx, g.qy, g.qz, g.qw] = Q.toArray(); g.glow = glow; return g; };
// 置いた時の高さ：いちばん低い角が地面にふれる
const rest = (kind, x, z, size, e) => { const h = hullOf(kind), p = new THREE.Vector3(); Q.setFromEuler(E.set(...e)); let m = 0; for (let i = 0; i < h.length; i += 3) m = Math.min(m, p.fromArray(h, i).applyQuaternion(Q).y); return put(kind, x, ctx.ground.h(x, z) - m * size - 0.004, z, size, e); };
if (v === 'near' || v === 'dark' || v === 'glow') {
  for (let i = 0; i < 8; i++) put(i, ((i % 4) - 1.5) * 0.245, 1.52 - ((i / 4) | 0) * 0.235, 0, 0.2, i === 5 ? [0.25, 0.3 + rot, 0.35] : [0.95, rot + i * 0.3, 0.12], +(q.get('g') || (v === 'glow' ? 1 : 0)));
  ctx.look(0, 1.44, 0.98, 0, 1.4, 0, 38);
} else if (v === 'one') { const k = +(q.get('k') || 0); put(k, 0, 1.4, 0, 0.2, k === 5 ? [0.25, 0.3 + rot, 0.35] : [0.95, rot, 0.12], +(q.get('g') || 0)); ctx.look(0, 1.44, 0.7, 0, 1.4, 0, 24); } else {
  const R = rng(5), n = 8; for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.16 + 0.13 * Math.sqrt(i) * 1.6; rest(i % 8, Math.cos(a) * r * 1.5, Math.sin(a) * r, 0.17 + 0.08 * R(), i % 8 === 5 ? [1.5, a, 0.3] : i % 3 ? [2.25, a + rot, 0.1] : [0.75, a + rot, 0]); }
  if (v === 'ground') ctx.look(0.3, 1.15, 1.7, 0, 0.08, 0, 34); else ctx.look(0.9, 0.5, 1.45, 0, 0.1, 0, 38); // back = 太陽に向かって低くのぞく
}
gems.update(0.016, t0); ctx.env(0, 1.2, 1.5); ctx.frame(t0); window.__info = { ...gems.stats(), hull: KINDS.map((_, i) => hullOf(i).length / 3), faces: KINDS.map((_, i) => facesOf(i)), sem: gems.semantics().length, calls: ctx.pipe.stats }; ctx.done();
