// 「色が戻る」仕組み。物は色の番号（0赤〜6紫、7=はじめから色つき）を頂点に持ち、
// 器からの距離が、その色の波の半径より内側になると、白い陶器から本来の色へ変わる。
import * as THREE from 'three';
import { VASE } from '../core/layout.js';
import { patch } from '../core/patch.js';
export const HUES = ['#ff5f86', '#ff9a3d', '#ffd23f', '#5fcf6a', '#41b0ff', '#5f6cf0', '#b573f5'];
export const HUE = HUES.map(h => new THREE.Color(h));
export const U = {
  uTime: { value: 0 }, uWave: { value: new Float32Array([-9, -9, -9, -9, -9, -9, -9, 999]) }, uHue: { value: [...HUE, new THREE.Color('#ffffff')] }, uSrc: { value: new THREE.Vector2(VASE[0], VASE[2]) },
  uGlow: { value: 1 }, uTap: { value: new THREE.Vector4(0, 0, -9, 0) }, uNight: { value: 0 }, uWalker: { value: new THREE.Vector3(0, -9, 0) }, uRim: { value: new THREE.Color(1, .93, .85) },
};
export const VERT = `attribute float aBand; attribute float aSway;
#ifdef I_BAND
attribute float iBand;
#endif
#ifdef I_BORN
attribute float iBorn;
#endif
uniform float uTime, uWave[8]; uniform vec2 uSrc; uniform vec4 uTap; uniform vec3 uWalker; varying float vR; varying vec3 vWp; varying vec3 vHueC; uniform vec3 uHue[8]; varying float vGlowMe, vPre;`;
const VMAIN = `
  float qBand = aBand;
  #ifdef I_BAND
  if (aBand < -.5) qBand = iBand;
  #endif
  int qI = int(qBand + .5); vGlowMe = qI == 7 ? 0. : 1.; vPre = qI == 3 ? 1. : 0.; vR = uWave[qI]; vHueC = uHue[qI];
  vec4 qO = vec4(0.,0.,0.,1.); 
  #ifdef USE_INSTANCING
  qO = instanceMatrix * qO;
  #endif
  qO = modelMatrix * qO;
  #ifdef I_BORN
  { float qa = clamp((uTime - iBorn) / .85, 0., 1.); float qe = qa - 1.; float qs = qa <= 0. ? 0. : 1. + qe*qe*(2.2*qe + 1.2); transformed *= qs; }
  #endif
  vec4 qW = vec4(transformed, 1.);
  #ifdef USE_INSTANCING
  qW = instanceMatrix * qW;
  #endif
  qW = modelMatrix * qW; float qd = distance(qW.xz, uSrc);
  #ifndef NO_POP
  { float qb = exp(-sq2((vR - qd - .5)/1.1)) * vGlowMe; transformed.y += qb * .10 * (.4 + position.y); transformed.xz *= 1. + qb*.03; }
  #endif
  #ifdef SWAY
  { float qp = qO.x*.7 + qO.z*.9; float w = sin(uTime*1.5 + qp) * .6 + sin(uTime*2.7 + qp*1.7) * .3;
    float td = distance(qO.xz, uTap.xy), tt = uTime - uTap.z; float tw = tt < 0. ? 0. : exp(-tt*2.6) * sin(tt*16. - td*2.) * exp(-td*td*.22) * uTap.w;
    vec2 away = qO.xz - uWalker.xz; float wd = length(away); float wk = exp(-wd*wd*3.2) * step(abs(qO.y - uWalker.y), 1.2);
    vec2 off = vec2(w*.055 + tw*.35, w*.03 + tw*.2) + away/(wd+.05)*wk*.32; 
    #ifdef USE_INSTANCING
    off *= .8 / max(.2, length(instanceMatrix[1].xyz));
    #endif
    transformed.xz += off * aSway; transformed.y += tw * .16 * aSway; }
  #endif
  vWp = qW.xyz;`;
export const PALE = `
vec3 paleOf(vec3 c){ float l = dot(c, vec3(.33,.52,.15)); vec3 p = mix(vec3(.56,.51,.62), vec3(.80,.755,.765), smoothstep(.10,.70,pow(l,.5))); return mix(p, c, .10); }
float qn(vec2 p){ return sin(p.x*1.7+sin(p.y*2.3))*.5 + sin(p.y*3.1+p.x*.9)*.3 + sin(p.x*7.+p.y*5.)*.12; }
float revealAt(vec3 wp, float r){ float d = distance(wp.xz, uSrc) - wp.y*.12 + qn(wp.xz)*.75; return smoothstep(-.35, .9, r - d); }`;
const FHEAD = `varying float vR; varying vec3 vWp; varying vec3 vHueC; varying float vGlowMe, vPre; uniform vec2 uSrc; uniform float uWave[8]; uniform float uGlow, uNight; uniform vec3 uRim;` + PALE;
const FCOLOR = `float qK = revealAt(vWp, vR); if (vPre > .5 && vR < 90.) qK = max(qK, .16*revealAt(vWp,uWave[0]) + .16*revealAt(vWp,uWave[1]) + .18*revealAt(vWp,uWave[2])); /* 草地は、赤・橙・黄の波でも少しずつ緑が芽ぶく */ vec3 qTrue = diffuseColor.rgb; diffuseColor.rgb = mix(paleOf(qTrue), qTrue, qK);`;
const FEMIS = `{ float qd2 = distance(vWp.xz, uSrc) - vWp.y*.12 + qn(vWp.xz)*.75; float qg = exp(-sq2((vR - qd2 - .3)/.75)) * vGlowMe * uGlow; totalEmissiveRadiance += vHueC * qg * .85; }`;
// o: 標準マテリアルの設定、f: {sway,iband,born,nopop,lamp}
export function tint(o = {}, f = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, envMapIntensity: .8, ...o }); m.defines = { ...(m.defines || {}) };
  if (f.sway) m.defines.SWAY = ''; if (f.iband) m.defines.I_BAND = ''; if (f.born) m.defines.I_BORN = ''; if (f.nopop) m.defines.NO_POP = '';
  return patch(m, 'tint' + JSON.stringify(f), { uniforms: U, vHead: VERT, vMain: VMAIN, fHead: FHEAD, fColor: FCOLOR + (f.color || ''), fNorm: f.noflip ? 'normal = normalize(vNormal); nonPerturbedNormal = normal;' : '', fEmis: FEMIS + (f.emis || ''), fEnd: 'float qRim = pow(1.-saturate(dot(normal, normalize(vViewPosition))), 3.); outgoingLight += diffuseColor.rgb * uRim * qRim * ' + (f.rim ?? .28).toFixed(2) + ';' + (f.end || '') });
}
// 影の描画でも同じ揺れ・開花を使う
export function depthFor(f = {}) { const m = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); m.defines = {}; if (f.born) m.defines.I_BORN = ''; if (f.iband) m.defines.I_BAND = ''; m.defines.NO_POP = ''; return patch(m, 'dep' + JSON.stringify(f), { uniforms: U, vHead: VERT, vMain: VMAIN }); }
