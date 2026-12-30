// 束ねて描く物と、共通の材質
import * as THREE from 'three';
import { uber, depthMat } from '../gfx/uber.js';
let SK, SD; export const skinMat = () => SK ||= uber({}), skinDep = () => SD ||= depthMat({});
export function goodsLike(geo, n, grass) { const g = geo.clone(); const iCol = new THREE.InstancedBufferAttribute(new Float32Array(n * 4).fill(1), 4), iFx = new THREE.InstancedBufferAttribute(new Float32Array(n * 2).fill(1e6), 2); g.setAttribute('iCol', iCol); g.setAttribute('iFx', iFx); goodsLike.m ||= uber({ P_GOODS: 1 }); goodsLike.d ||= depthMat({ P_GOODS: 1 }); goodsLike.gm ||= uber({ P_GOODS: 1, P_GRASS: 1 }); const m = new THREE.InstancedMesh(g, grass ? goodsLike.gm : goodsLike.m, n); m.customDepthMaterial = goodsLike.d; m.iCol = iCol; m.iFx = iFx; m.frustumCulled = false; for (let i = 0; i < n; i++) m.setMatrixAt(i, new THREE.Matrix4()); return m; }
let GM; export const glassMat = () => GM ||= uber({ P_GLASS: 1 }, {}, { transparent: true, depthWrite: false, side: THREE.DoubleSide });
