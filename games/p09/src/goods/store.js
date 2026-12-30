// 品物の置き場。束ね方は「種類 × 売り場」。1束 = 1 InstancedMesh = 1描画命令。
//  - 種類で分ける  ：形（頂点）が違うので、同じ命令にできない単位
//  - 売り場で分ける：見えない売り場を視錐台で丸ごと捨て、遠い売り場だけ粗い形へ差し替えるため
//  - 色では分けない：個体色 iCol で持つ。素材でも分けない：頂点属性 aMat で持つ
import * as THREE from 'three';
import { KINDS, KI, COL, kindGeo, color } from './kinds.js';
import { uber, depthMat } from '../gfx/uber.js';
export const ZONES = []; // {c:Vector3, r}
let MAT, DEP; const mats = () => { MAT ||= uber({ P_GOODS: 1 }); DEP ||= depthMat({ P_GOODS: 1 }); };
const _m = new THREE.Matrix4(), ONE = new THREE.Vector3(1, 1, 1);
function wrap(k, lo, iCol, iFx) { const b = kindGeo(k, lo), g = new THREE.BufferGeometry(); for (const n in b.attributes) g.setAttribute(n, b.attributes[n]); g.setIndex(b.index); g.setAttribute('iCol', iCol); g.setAttribute('iFx', iFx); g.boundingSphere = b.boundingSphere; g.boundingBox = b.boundingBox; return g; }
export class Goods {
  constructor(scene) { mats(); this.scene = scene; this.groups = {}; this.plan = {}; this.total = 0; }
  want(kind, isl, n = 1) { const q = `${kind}|${isl}`; this.plan[q] = (this.plan[q] || 0) + n; }
  alloc() {
    for (const q in this.plan) { const [kind, isl] = q.split('|'), k = KI[kind], cap = this.plan[q], iCol = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4), iFx = new THREE.InstancedBufferAttribute(new Float32Array(cap * 2), 2); const hi = wrap(k, 0, iCol, iFx), lo = wrap(k, 1, iCol, iFx);
      const m = new THREE.InstancedMesh(hi, MAT, cap); m.count = 0; m.visible = false; m.customDepthMaterial = DEP; m.receiveShadow = true; const s = ZONES[isl]; m.boundingSphere = new THREE.Sphere(s.c.clone(), s.r); m.castShadow = false; this.scene.add(m); this.groups[q] = { m, k, isl: +isl, cap, n: 0, free: [], hi, lo, iCol, iFx }; }
  }
  add(kind, isl, p, quat, sc, ci, born) {
    const g = this.groups[`${kind}|${isl}`]; let i = g.free.pop(); if (i === undefined) { if (g.n >= g.cap) return null; i = g.n++; g.m.count = g.n; g.m.visible = true; }
    _m.compose(p, quat, ONE.clone().multiplyScalar(sc)); g.m.setMatrixAt(i, _m); const c = color(g.k, ci), s = ((i * 0.61803) % 1), j = .90 + s * .2; g.iCol.setXYZW(i, c[0] * j, c[1] * j, c[2] * j, 1); g.iFx.setXY(i, born, s); g.m.instanceMatrix.needsUpdate = g.iCol.needsUpdate = g.iFx.needsUpdate = true; this.total++; return { g, i };
  }
  hide(h) { _m.makeScale(0, 0, 0); h.g.m.setMatrixAt(h.i, _m); h.g.m.instanceMatrix.needsUpdate = true; h.g.free.push(h.i); this.total--; }
  // 近い売り場は細かい形、遠い売り場は粗い形
  lod(cam) { let hi = 0; for (const z of ZONES) z.near = z.c.distanceTo(cam) < (z.near ? 14 : 13) + (z.far || 0); for (const q in this.groups) { const g = this.groups[q]; g.m.geometry = ZONES[g.isl].near ? g.hi : g.lo; if (ZONES[g.isl].near) hi += g.n - g.free.length; } this.hiCount = hi; }
}
// 1個だけ動く品物（車の荷、ふきだしの中、飛んでいく物）
export function single(kind, ci = 0) { mats(); const k = KI[kind], c = color(k, ci), iCol = new THREE.InstancedBufferAttribute(new Float32Array([...c, 1]), 4), iFx = new THREE.InstancedBufferAttribute(new Float32Array([-99, 0]), 2); const m = new THREE.InstancedMesh(wrap(k, 0, iCol, iFx), MAT, 1); m.setMatrixAt(0, new THREE.Matrix4()); m.customDepthMaterial = DEP; m.castShadow = true; m.receiveShadow = true; m.frustumCulled = false; m.userData = { kind, ci, iFx }; return m; }
