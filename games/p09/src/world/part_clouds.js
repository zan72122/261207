// World の一部：遠くの積雲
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
export class CloudPart {
  clouds() { const R = rng(9), M = new THREE.Matrix4(), Q = new THREE.Quaternion(); this.cum = [0, 1, 2].map(i => { const n = 24, mat = this.cumM ||= uber({ P_LITE: 0 }), m = new THREE.InstancedMesh(shape('cum' + i), mat, n); for (let k = 0; k < n; k++) { let x, z, d, y, s, tr = 0; const near = k < 8; do { const a = R.r(0, 6.283); d = near ? R.r(34, 95) : R.r(120, 330); s = near ? R.r(.5, .95) : d / 100 * R.r(.55, 1.15) * (k > 20 ? 1.45 : 1); x = Math.sin(a) * d; z = -20 + Math.cos(a) * d; y = near ? R.r(-21, -14) : -25 + R.r(0, 5); } while (tr++ < 60 && (ISLANDS.some(q => Math.hypot(q.x - x, q.z - z) < q.r + 10 * s + 3) || BRIDGES.some(b => { const dx = x - b.p0[0], dz = z - b.p0[2], t = dx * b.ux + dz * b.uz; return t > -8 && t < b.len + 8 && Math.abs(-dx * b.uz + dz * b.ux) < 9 * s + 3; }))); M.compose(V(x, y, z), Q.setFromAxisAngle(V(0, 1, 0), R.r(0, 6.283)), V(s, s * R.r(.8, 1.05), s)); m.setMatrixAt(k, M); } m.receiveShadow = false; m.frustumCulled = false; this.scene.add(m); return m; }); }
}
