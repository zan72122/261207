// World の一部：しずくがめ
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
export class JarPart {
  jar() { const g = this.jarG = new THREE.Group(); g.position.set(JAR.x, .02, JAR.z); this.scene.add(g); g.add(staticMesh(SC.jarStand())); this.jlv = { value: 0 }; const w = new THREE.Mesh(SC.jarWater(), uber({ P_LEVEL: 1 }, { uLevel: this.jlv }, { side: THREE.DoubleSide })); w.position.y = .38; g.add(w); const gb = new GB(); gb.mat(C(.88, .075, 212), 'water', .05, .25).lathe([[0, 0], [1, 0]].reverse(), 30); this.surf = new THREE.Mesh(gb.build(), uber({}, {}, { side: THREE.DoubleSide })); g.add(this.surf); const G = new THREE.Mesh(SC.jarGeo(), glassMat()); G.position.y = .36; G.renderOrder = 4; g.add(G); this.jarSpin = 0; this.stream = popMesh(SC.stream(), .22); this.stream.visible = false; this.scene.add(this.stream); this.setLevel(0); }
  setLevel(k) { const y = .04 + k * 1.62; this.jlv.value = y; this.surf.position.y = .38 + y; const r = Math.max(.01, SC.jarR(y - .02) - .03) * (k > .002 ? 1 : 0); this.surf.scale.set(r, 1, r); this.lv = k; }
  jarTop(o = V()) { return o.set(JAR.x, 2.45, JAR.z); }
}
