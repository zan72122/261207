// World の一部：そらの木と草はら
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
export class TreePart {
  // 草・双葉・花の束（島ごと、形ごとに1命令）。段が進むと、広がった草はらの所だけ生える
  cover(g, s, cv) { const CG = this.cg ||= { tuft: SC.tuftGeo(), sprout: SC.sproutGeo(), floret: SC.floretGeo() }, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Y = V(0, 1, 0); const cs = { tuft: [oklch(.70, .13, 138), oklch(.78, .14, 122), oklch(.66, .11, 155)], sprout: [oklch(.80, .15, 125), oklch(.74, .14, 138)], floret: [oklch(.96, .02, 80), oklch(.82, .12, 10), oklch(.90, .13, 95), oklch(.78, .11, 305), oklch(.78, .13, 35)] }; return Object.keys(cv).map(k => { const L = cv[k], m = goodsLike(CG[k], L.length, true); L.forEach((o, i) => { M.compose(V(o[0], 0, o[1]), Q.setFromAxisAngle(Y, o[3]), V(1, 1, 1).multiplyScalar(o[2] * (k === 'tuft' ? 1.15 : k === 'sprout' ? 1.2 : 1.35))); m.setMatrixAt(i, M); const c = cs[k][k === 'floret' ? Math.floor((mossAt(s.x + o[0] * 3, s.z - o[1] * 3) * 13 + o[5] * 1.4)) % 5 : i % cs[k].length], j = .88 + o[5] * .24; m.iCol.setXYZW(i, c[0] * j, c[1] * j, c[2] * j, 1); }); m.castShadow = false; m.frustumCulled = true; m.boundingSphere = new THREE.Sphere(V(0, 0, 0), s.r); m.L = L; m.count = 0; g.add(m); return m; }); }
  // 草はらを th まで広げる（th より値の高い所に草が生える）
  moss(th, t, spread = 2.5) { this.mossT = th; for (const I of this.isl) for (const m of I.cover) { m.L.forEach((o, i) => { if (!o.on && o[4] > th + .02) { o.on = 1; m.iFx.setXY(i, t + (I.s.x ? 0 : Math.hypot(o[0], o[1]) * .11) + o[5] * spread * .4, o[5]); } }); m.count = m.L.filter(o => o.on).length; m.visible = m.count > 0; m.iFx.needsUpdate = true; } }
  tree() {
    const g = this.treeG = new THREE.Group(); this.scene.add(g); this.pulse = { value: new THREE.Vector2(-5, 0) }; const t = new THREE.Mesh(shape('tree'), uber({ P_PULSE: 1 }, { uPulse: this.pulse })); t.castShadow = t.receiveShadow = true; t.customDepthMaterial = depthMat({}); g.add(t); const R = rng(77), br = meta('tree').branch.map(p => V(...p)); br.push(V(.5, 12.4, 0), V(-2, 11.6, 1.6), V(2.2, 11.4, -1.6), V(.3, 10.4, 3), V(-.4, 10.2, -3.2)); this.blobs = br.map((p, i) => ({ p: p.clone().multiplyScalar(1).add(V(0, .5, 0)), r: 1.55 + R() * .75, st: i % 4 })); const N = 2100, geo = SC.leafCluster(), m = this.leaves = goodsLike(geo, N); m.castShadow = false; { const pg = new GB(); this.blobs.forEach(b => pg.at(b.p.x, b.p.y, b.p.z, q => q.sph(b.r * .98, b.r * .72, b.r * .98, 9, 6))); const pm = new THREE.Mesh(pg.build(), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); pm.castShadow = true; g.add(pm); } const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), c1 = oklch(.60, .135, 138), c2 = oklch(.80, .15, 118), c3 = oklch(.50, .10, 155), up = V(0, 1, 0); this.leafSt = [];
    for (let i = 0; i < N; i++) { const b = this.blobs[i % this.blobs.length], a = R.r(0, 6.283), u = R.r(-.55, 1), s = Math.sqrt(1 - u * u), n = V(Math.sin(a) * s, u, Math.cos(a) * s), q = b.r * R.r(.78, 1.08); M.compose(b.p.clone().add(V(n.x * q, n.y * q * .72, n.z * q)), Q.setFromUnitVectors(up, V(n.x, n.y * .8 + .25, n.z).normalize()).multiply(new THREE.Quaternion().setFromAxisAngle(up, R.r(0, 6.283))), V(1, 1, 1).multiplyScalar(R.r(1.05, 1.7))); m.setMatrixAt(i, M); const k = Math.max(0, Math.min(1, n.y * .5 + .45 + R.r(-.2, .2))), cc = [0, 1, 2].map(j => (k < .5 ? c3[j] + (c1[j] - c3[j]) * k * 2 : c1[j] + (c2[j] - c1[j]) * (k * 2 - 1)) * .95); m.iCol.setXYZW(i, ...cc, 1); this.leafSt.push(b.st); } g.add(m);
    const B = this.bloss = goodsLike(SC.blossom(), 420), G = this.glow = goodsLike(SC.glowFruit(), 130); for (const [mm, n, k0, sc, cols] of [[B, 420, .98, 1.25, [oklch(.86, .09, 10), oklch(.94, .04, 60), oklch(.80, .12, 0)]], [G, 130, .86, 1.5, [oklch(.90, .14, 92), oklch(.84, .13, 60), oklch(.86, .12, 20), oklch(.86, .10, 190)]]]) { for (let i = 0; i < n; i++) { const b = this.blobs[(i * 7) % this.blobs.length], a = R.r(0, 6.283), u = mm === G ? R.r(-.9, .1) : R.r(-.5, 1), s = Math.sqrt(1 - u * u), v = V(Math.sin(a) * s, u, Math.cos(a) * s), q = b.r * k0; M.compose(b.p.clone().add(V(v.x * q * 1.12, v.y * q * .76 - (mm === G ? .25 : 0), v.z * q * 1.12)), mm === G ? Q.identity() : Q.setFromUnitVectors(up, v), V(sc, sc, sc)); mm.setMatrixAt(i, M); mm.iCol.setXYZW(i, ...cols[i % cols.length], 1); } mm.count = 0; g.add(mm); }
    g.scale.setScalar(.62); this.treeS = .62; this.growTree(0, -50);
  }
  growTree(st, t) { for (let i = 0; i < this.leafSt.length; i++) if (this.leafSt[i] === st) this.leaves.iFx.setXY(i, t + (i % 97) * .018, (i * .618) % 1); this.leaves.iFx.needsUpdate = true; if (st >= 1) { const a = [0, 90, 240, 420][Math.min(3, st)], b = this.bloss.count; for (let i = b; i < a; i++) this.bloss.iFx.setXY(i, t + 1.2 + (i - b) * .012, (i * .37) % 1); this.bloss.count = a; this.bloss.iFx.needsUpdate = true; } this.treeT = [.62, .76, .89, 1.02][Math.min(3, st)]; }
  bearFruit(t) { for (let i = 0; i < 130; i++) this.glow.iFx.setXY(i, t + i * .035, (i * .37) % 1); this.glow.count = 130; this.glow.iFx.needsUpdate = true; this.treeT = 1.12; }
}
