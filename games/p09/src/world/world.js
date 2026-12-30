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
import { TreePart } from './part_tree.js';
import { JarPart } from './part_jar.js';
import { DecoPart } from './part_deco.js';
import { NestPart } from './part_nests.js';
import { CloudPart } from './part_clouds.js';
const PI = Math.PI, V = (x, y, z) => new THREE.Vector3(x, y, z);
export class World {
  constructor(scene) { this.scene = scene; this.isl = []; this.shops = []; this.bridges = []; this.goods = new Goods(scene); this.extra = {}; this.steps = []; const S = (n, f) => this.steps.push([n, f]);
    ISLANDS.forEach((s, i) => S('isl' + i, () => { const g = new THREE.Group(); g.position.set(s.x, s.y, s.z); scene.add(g); const c = staticMesh(shape('isl' + i)); g.add(c); const { geo, obs, cover } = SC.islandScenery(i); const m = staticMesh(geo); g.add(m); obs.forEach(o => obstacles.push({ x: s.x + o[0], z: s.z + o[1], r: o[2] + .25 })); if (i === 0) obstacles.push({ x: 0, z: 0, r: 3.5 }, { x: JAR.x, z: JAR.z, r: 1.7 }); if (s.r < 8) obstacles.push({ x: s.x, z: s.z, r: 2.25 }); this.isl.push({ g, s, c, m, cover: this.cover(g, s, cover) }); }));
    SHOPS.forEach((s, i) => S('shop' + i, () => this.shop(s, i)));
    BRIDGES.forEach((b, i) => S('br' + i, () => { const m = popMesh(SC.bridgeGeo(b), .16, { open: 0 }); m.visible = false; scene.add(m); this.bridges.push(m); }));
    S('tree', () => this.tree()); S('jar', () => this.jar()); S('deco', () => this.deco()); S('nests', () => this.nests()); S('sky', () => this.clouds()); S('goods', () => { this.goods.alloc(); obstacles.length && rebuild(0); });
  }
  shop(s, i) { const I = ISLANDS[s.isl], x = Math.sin(s.a) * s.rho, z = Math.cos(s.a) * s.rho, ry = s.a + PI, { geo, plan } = buildShop(s); const m = popMesh(geo, .34); m.position.set(x, .045, z); m.rotation.y = ry; this.isl[s.isl].g.add(m); const M = new THREE.Matrix4().compose(V(I.x + x, I.y + .045, I.z + z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry), V(1, 1, 1)), Q = new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), ry); const w = (a, b, c) => V(a, b, c).applyMatrix4(M); ZONES[i] = { c: w(0, 1.4, .6), r: 6.2 }; plan.forEach(b => { b.c = w(...b.at); b.items.forEach(it => { it.p = w(...it.p); it.q = Q.clone().multiply(it.q); it.ci ??= b.ci; this.goods.want(b.kind, i); }); }); const sh = { s, i, m, M, ry, plan, lvl: 0, w, stand: (lx = 0) => { const v = w(Math.max(-2.6, Math.min(2.6, lx)), 0, 4.3); return [v.x, v.z]; }, front: w(0, 0, 3.4), cup: 0, cupAt: w(-2.95, .7, 2.0), keepAt: null, bubAt: w(1.7, 3.75, 2.35) }; obstacles.push({ x: I.x + x, z: I.z + z, ry, hx: 4.35, hz: 3.35, cz: -.15 }); this.shops.push(sh); }
  // 段を開く：棚が組み上がり、品物が左上から順にわいて出る
  level(sh, l, t) { for (let k = sh.lvl; k < l; k++) { const bins = sh.plan.filter(b => b.lvl === k), t0 = t + .55 + (k - sh.lvl) * .5; let n = 0; bins.forEach((b, bi) => { b.live = []; b.items.forEach((it, j) => { const h = this.goods.add(b.kind, sh.i, it.p, it.q, it.s, it.ci, t0 + bi * .06 + j * .022); if (h) b.live.push([h, it]); n++; }); }); } if (l > sh.lvl) { sh.lvl = l; sh.target = l * 1.5; } }
  take(sh, b) { const e = b.live.pop(); if (!e) return null; this.goods.hide(e[0]); b.gone = (b.gone || []).concat([e[1]]); return e[1]; }
  refill(sh, b, t) { (b.gone || []).forEach((it, i) => { const h = this.goods.add(b.kind, sh.i, it.p, it.q, it.s, it.ci, t + i * .1); if (h) b.live.push([h, it]); }); b.gone = []; }
  setSleep(i, k) { const I = this.isl[i]; I.g.position.y = I.s.y - 15 * k; I.sleep = k; }
  update(dt, cam) { if (this.mossT !== undefined) U.uMoss.value += (this.mossT - U.uMoss.value) * (1 - Math.exp(-.9 * dt)); for (const I of this.isl) { const v = !(I.sleep > .9) && Math.hypot(I.s.x - cam.x, I.s.z - cam.z) < I.s.r + 34; for (const m of I.cover) m.visible = v && m.count > 0; } this.treeS += (this.treeT - this.treeS) * (1 - Math.exp(-2.2 * dt)); this.treeG.scale.setScalar(this.treeS); for (const s of this.shops) if (s.target !== undefined && s.m.open.value < s.target) s.m.open.value = Math.min(s.target, s.m.open.value + dt * .95); for (const n of this.nestInfo) if (n.target && n.m.open.value < n.target) n.m.open.value = Math.min(n.target, n.m.open.value + dt * .7); for (const k in this.extra) { const m = this.extra[k]; if (m.go && m.open.value < 1.4) { m.visible = true; m.open.value += dt * (m.spd || .5); } } this.goods.lod(cam); }
  pop(k, spd = .5) { const m = this.extra[k]; m.go = true; m.spd = spd; m.visible = true; }
}

// 部位ごとのファイルのメソッドを World に合わせる
for (const K of [TreePart, JarPart, DecoPart, NestPart, CloudPart]) for (const n of Object.getOwnPropertyNames(K.prototype)) if (n !== 'constructor') World.prototype[n] = K.prototype[n];
