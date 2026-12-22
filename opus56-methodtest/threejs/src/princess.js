import * as THREE from 'three';
import { load, geo } from './load.js';
import { PRINCESS } from '../tools/stage.mjs';
import { oklch, mul } from './color.js';
import { skinMat, eyeMat } from './mat_skin.js';
export async function buildPrincess(ctx) {
  const { E, has, clay, Q } = ctx; const g = new THREE.Group(); ctx.princess = g; E.scene.add(g);
  g.position.set(...PRINCESS.pos); g.rotation.y = PRINCESS.yaw;
  const B = await load('body');
  const J = B.body.meta.joints; ctx.J = J; g.updateMatrixWorld(true);
  window.__anchor = (a, local) => { let p; if (a === 'eye') p = new THREE.Vector3(...J['eye.L'].h).add(new THREE.Vector3(...J['eye.R'].h)).multiplyScalar(.5); else { const [n, e] = a.split(':'); p = new THREE.Vector3(...J[n][e || 'h']); } p.applyMatrix4(g.matrixWorld); const m = new THREE.Matrix4(); if (local) { if (a === 'eye') { const q = new THREE.Quaternion(...J.head.q); m.makeRotationFromQuaternion(q); } m.premultiply(new THREE.Matrix4().makeRotationY(g.rotation.y)); } m.setPosition(p); return m; };
  if (has('body')) { const m = new THREE.Mesh(geo(B.body), skinMat(E, { clay, grid: Q.has('grid') })); m.userData.shadow = ['hero', 'env', 'hall']; g.add(m); }
  if (has('eyes')) buildEyes(ctx, g, B, J, clay);
}
function buildEyes({ E, Q }, g, B, J, clay) {
  // 回転体: 強膜球 + 角膜ドーム(半径1, +Z)
  const RL = .455, Rc = .60; const zc = Math.sqrt(1 - RL * RL) - Math.sqrt(Rc * Rc - RL * RL); const prof = []; const nA = 180;
  for (let i = 0; i <= nA; i++) { const t = Math.pow(i / nA, 1.15) * Math.PI * .72; let r = Math.sin(t), z = Math.cos(t); const rs = r; let zcor = -9; if (rs < Rc && t < 1.2) zcor = zc + Math.sqrt(Math.max(0, Rc * Rc - rs * rs)); const k = 24; const zs = z; if (t < 1.2) z = Math.log(Math.exp(k * zs) + Math.exp(k * Math.min(zcor, 3))) / k - Math.log(2) / k * Math.exp(-(((rs - RL) / .5) ** 2)) * .55; prof.push([r, z]); }
  const seg = 128, pos = [], idx = []; for (let i = 0; i <= nA; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * Math.PI * 2; pos.push(prof[i][0] * Math.cos(a), prof[i][0] * Math.sin(a), prof[i][1]); } for (let i = 0; i < nA; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('rest', new THREE.Float32BufferAttribute(pos, 3)); ge.setIndex(idx); ge.computeVertexNormals();
  const hq = new THREE.Quaternion(...J.head.q); g.updateMatrixWorld(true);
  for (const [k, n, s] of [['eyeHelperL', 'eye.L', 1], ['eyeHelperR', 'eye.R', -1]]) {
    const a = B[k].attrs.rest.a; const mn = [9, 9, 9], mx = [-9, -9, -9]; for (let i = 0; i < a.length; i++) { const c = i % 3; mn[c] = Math.min(mn[c], a[i]); mx[c] = Math.max(mx[c], a[i]); }
    const R = (mx[0] - mn[0]) / 2 * .985; const c = new THREE.Vector3(...J[n].h); const m = new THREE.Mesh(ge, eyeMat(E)); m.scale.setScalar(R); m.position.copy(c);
    const dir = new THREE.Vector3(...B.body.meta.gaze[n]); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir);
    m.userData.shadow = ['hero', 'env']; g.add(m); m.updateMatrixWorld(true); m.material.uniforms.uQ.value.setFromMatrix4(new THREE.Matrix4().extractRotation(m.matrixWorld));
  }
}
