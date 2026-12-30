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
  jar() {
    const g = this.jarG = new THREE.Group(); g.position.set(JAR.x, .02, JAR.z); this.scene.add(g); g.add(staticMesh(SC.jarStand())); this.jlv = { value: 0 };
    const w = new THREE.Mesh(SC.jarWater(), SC.waterMat(this.jlv)); w.position.y = SC.WY; g.add(w); this.surf = new THREE.Mesh(SC.jarSurf(), SC.surfMat()); g.add(this.surf);
    const G = new THREE.Mesh(SC.jarGeo(), SC.vesselGlass()); G.position.y = SC.GY; G.renderOrder = 4; g.add(G); this.jarSpin = 0; w.receiveShadow = this.surf.receiveShadow = false;
    // 水位の花。開き具合は水位そのもので決まる
    const f = this.jarFl = popMesh(SC.jarFlowers(), .10, { open: -9 }); f.castShadow = false; g.add(f);
    this.stream = popMesh(SC.stream(), .22); this.stream.material = SC.flowMat({ uOpen: this.stream.open, uSpan: { value: .22 } }); this.stream.castShadow = false;
    // 初回の1こまだけ、つぶれた形で描いてシェーダを先に用意する（連鎖の最中に止まらないように）
    this.stream.open.value = -9; this.stream.frustumCulled = false; this.stream.onAfterRender = () => { if (this.stream.open.value < 0) this.stream.visible = false; }; this.scene.add(this.stream); this.lvR = 0; this.ripI = 0; this.setLevel(0);
  }
  setLevel(k) {
    const y = SC.LV(k), t = U.uTime.value, J = SC.JU; this.jlv.value = k > .002 ? y : -9; this.surf.position.y = SC.WY + y; const r = Math.max(.01, SC.jarR(y - .02) - .014) * (k > .002 ? 1 : 0); this.surf.scale.set(r, 1, r); J.uR.value = r; this.jarFl.open.value = SC.WY + y;
    // 1粒ぶん上がるたびに波紋。満ちた瞬間に下から上へ光が走る
    if (k < this.lvR) this.lvR = k; if (k > this.lvR + .035 && t - (this.ripT ?? -9) > .16) { this.lvR = k; this.ripT = t; J.uRp.value.setComponent(this.ripI = (this.ripI + 1) % 3, t); } if (k > .985 && (this.lv ?? 0) <= .985) J.uFull.value = t; this.lv = k;
  }
  jarTop(o = V()) { return o.set(JAR.x, 2.45, JAR.z); }
}
