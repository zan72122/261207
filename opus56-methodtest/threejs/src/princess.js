import * as THREE from 'three';
import { load, geo } from './load.js';
import { PRINCESS } from '../tools/stage.mjs';
import { oklch, mul } from './color.js';
import { hairMesh, hairMat } from './hair.js';
import { clothMat } from './mat_cloth.js';
import { buildJewels } from './jewel.js';
import { skinMat, eyeMat } from './mat_skin.js';
export async function buildPrincess(ctx) {
  const { E, has, clay, Q } = ctx; const g = new THREE.Group(); ctx.princess = g; E.scene.add(g);
  g.position.set(...PRINCESS.pos); g.rotation.y = PRINCESS.yaw;
  const B = await load('body');
  const J = B.body.meta.joints; ctx.J = J; g.updateMatrixWorld(true);
  window.__anchor = (a, local) => { let p; if (a === 'eye') p = new THREE.Vector3(...J['eye.L'].h).add(new THREE.Vector3(...J['eye.R'].h)).multiplyScalar(.5); else { const [n, e] = a.split(':'); p = new THREE.Vector3(...J[n][e || 'h']); } p.applyMatrix4(g.matrixWorld); const m = new THREE.Matrix4(); if (local) { if (a === 'eye') { const q = new THREE.Quaternion(...J.head.q); m.makeRotationFromQuaternion(q); } m.premultiply(new THREE.Matrix4().makeRotationY(g.rotation.y)); } m.setPosition(p); return m; };
  if (has('body')) { const m = new THREE.Mesh(geo(B.body), skinMat(E, { clay, grid: Q.has('grid') })); m.userData.shadow = ['hero', 'env']; g.add(m); }
  if (has('eyes')) buildEyes(ctx, g, B, J, clay);
  if (has('dress')) { const DR = ctx.DR = await load('dress'); if (DR) {
    const pk = oklch(.745, .115, 2), pk2 = oklch(.80, .092, 8), lt = oklch(.87, .080, 3), ro = oklch(.70, .13, 6);
    const satin = clothMat(E, { col: pk, col2: pk2, rough: [.30, .52] }), satinB = clothMat(E, { col: pk, col2: ro, rough: [.32, .5] }), tulle = clothMat(E, { col: lt, kind: 'tulle', alpha: .17, net: .0016, lace: 1, rough: [.4, .5], trans: .5 }), organza = clothMat(E, { col: lt, kind: 'organza', alpha: .82, rough: [.3, .34], trans: .6, sheen: .3 }), ruff = clothMat(E, { col: lt, kind: 'organza', alpha: .74, rough: [.3, .36], trans: .6, sheen: .3 }), pip = clothMat(E, { col: oklch(.66, .13, 5), col2: ro, rough: [.24, .3] });
    const M = { bodice: satinB, piping: pip, piping2: pip, skirt: satin, tulle, puffL: organza, puffR: organza, cuffL: ruff, cuffR: ruff, bandL: pip, bandR: pip, bandTL: pip, bandTR: pip, ruffle: ruff };
    ctx.pip = clothMat(E, { col: oklch(.80, .10, 4), col2: ro, rough: [.24, .3] }); for (const [k, m] of Object.entries(DR)) { if (!M[k]) continue; const me = new THREE.Mesh(geo(m), M[k]); me.userData.shadow = ['hero', 'env']; me.userData.footFull = k === 'skirt'; const al = { tulle: .24, puffL: .7, puffR: .7, cuffL: .55, cuffR: .55, ruffle: .55 }[k]; if (al) me.userData.shadowMat = E.shadowMat(al); g.add(me); }
  } }
  if (has('lash')) { const H = await load('lash'); const a = hairMat(E, { root: oklch(.31, .048, 52), mid: oklch(.37, .052, 54), tip: oklch(.44, .058, 58), rad: .000040, spec: .5, rough: .45, dens: .25, fat: true }), b = hairMat(E, { root: oklch(.13, .025, 40), mid: oklch(.14, .025, 40), tip: oklch(.17, .028, 40), rad: .000105, rough: .4, dens: 1.2, spec: .18, fat: true }); for (const m of [a, b]) m.uniforms.uTaper.value = 1.3; const v = hairMat(E, { root: oklch(.80, .050, 66), mid: oklch(.84, .052, 70), tip: oklch(.88, .048, 74), rad: .0000085, px: 0, spec: 1, rough: .34, dens: .05, fat: true }); v.uniforms.uTaper.value = 1; ctx.lashMats = [a, b]; g.add(hairMesh(E, H.lash, { mat: v, kinds: [2], noShadow: true }), hairMesh(E, H.lash, { mat: a, kinds: [0], shStep: 1, shRad: .00005 }), hairMesh(E, H.lash, { mat: b, kinds: [1], shStep: 1, shRad: .00006 })); }
  if (has('hair')) { const H = await load('hair'); ctx.H = H; if (H) { const px = E.pxAngle; const mat = hairMat(E, { root: oklch(.43, .070, 58), mid: oklch(.60, .092, 63), tip: oklch(.71, .100, 70), fat: !Q.has('lite') }); ctx.hairMats = [mat]; g.add(hairMesh(E, H.hair, { mat, step: +(Q.get('hs') || 1) })); } }
  if (has('jewel')) buildJewels(ctx, g, B, ctx.DR, ctx.H);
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
