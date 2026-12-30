// World の一部：巣の小島
import * as THREE from 'three';
import { ISLANDS, BRIDGES, BW, bridgeY, gatesOf, groundAt } from './layout.js';
import { SHOPS, NESTS, JAR } from './specs.js';
import { buildShop, nest } from './shop.js';
import * as SC from './scenery.js';
import { shape, meta } from '../geo/shapes.js';
import { staticMesh, popMesh, uber, depthMat, U, mossAt } from '../gfx/uber.js';
import { Goods, ZONES } from '../goods/store.js';
import { KI, KINDS, COL } from '../goods/kinds.js';
import { obstacles, rebuild } from './nav.js';
import { rng, GB, curve } from '../geo/gb.js';
import { P, C, oklch, mix } from '../gfx/palette.js';
import { goodsLike, glassMat } from '../actors/actors.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
export class NestPart {
  nests() { this.nestInfo = NESTS.map((n, k) => { const s = ISLANDS[n.isl]; ZONES[10 + k] = { c: V(s.x, s.y + .5, s.z), r: 5 }; const a = gatesOf(n.isl)[0], stand = [s.x + Math.sin(a) * 3.35, s.z + Math.cos(a) * 3.35]; const spots = []; const R = rng(60 + k); const kinds = [['peach', 'apple', 'orange', 'bun'], ['yarn', 'fold', 'croissant', 'berry'], ['yarn', 'vial', 'jam', 'ribbon'], ['starlamp', 'starfruit', 'tart', 'lamp']][k]; const g = new GB(); for (let i = 0; i < 4; i++) { const b = a + PI + (i - 1.5) * .85, x = Math.sin(b) * 3.35, z = Math.cos(b) * 3.35, kd = KI[kinds[i]], ord = i * .15; g.pivot(x, 0, z, ord); g.push().T(x, .02, z); nest(g, .52, .24, 10, i + k * 9); g.pop(); const it = []; const r = kd.r, n2 = kd.pile ? 20 : kd.stack ? 8 : 7; for (let j = 0; j < n2; j++) { const l = kd.pile ? (j < 11 ? 0 : j < 18 ? 1 : 2) : 0; let px, pz, py; if (kd.stack) { px = 0; pz = 0; py = .16 + j * .096; } else { const q = kd.pile ? (l === 0 ? j / 11 : l === 1 ? (j - 11) / 7 : (j - 18) / 2) : j / 6, rr = kd.pile ? (l === 0 ? (j < 3 ? .12 : .34) : l === 1 ? .2 : .06) : j === 6 ? 0 : .27; const th = (j < 3 && kd.pile ? j / 3 : q) * 6.283 + l; px = Math.sin(th) * rr; pz = Math.cos(th) * rr; py = kd.pile ? .15 + r * .9 + l * r * 1.5 : .13 + (kd.hang ? .06 : 0); } it.push({ p: V(s.x + x + px, s.y + .02 + py, s.z + z + pz), q: new THREE.Quaternion().setFromEuler(new THREE.Euler(kd.pile ? R.r(-.5, .5) : 0, R.r(0, 6.28), kd.pile ? R.r(-.5, .5) : 0)), ci: j }); this.goods.want(kd.id, 10 + k); } spots.push({ kd, it, c: V(s.x + x, s.y + .4, s.z + z) }); } const m = popMesh(g.build(), .3); this.isl[n.isl].g.add(m); return { n, k, s, a, stand, spots, m, at: V(s.x, s.y + .30, s.z), chickAt: [-.95, 0, .95].map(d => V(s.x + Math.sin(a + d) * 1.12, s.y + .36, s.z + Math.cos(a + d) * 1.12)) }; }); }
  fillNest(k, t, upto = 4) { const n = this.nestInfo[k]; n.done ||= 0; for (let i = n.done; i < upto; i++) { const sp = n.spots[i]; sp.it.forEach((it, j) => this.goods.add(sp.kd.id, 10 + n.k, it.p, it.q, 1, it.ci, t + .3 + i * .35 + j * .05)); } n.done = Math.max(n.done, upto); n.target = upto * .15 + .35; }
}
