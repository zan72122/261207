// 形と質感の共通部品
import * as THREE from 'three';
import { Parts, cross } from './sdf.js';
import { PI, TAU } from './util.js';

export function toGeo(P) {
  P.fix(); const g = new THREE.BufferGeometry(), f = (n, a, k) => g.setAttribute(n, new THREE.Float32BufferAttribute(a, k));
  f('position', P.pos, 3); f('normal', P.nor, 3); f('color', P.col, 3); f('aMat', P.mat, 2); g.setIndex(P.idx); return g;
}
export const parts = (...fs) => { const P = new Parts(); for (const f of fs) f(P); return P; };
// 向きつきの箱。rot は Z 軸まわり、yaw は Y 軸まわり
export function box(P, c, h, col, { rot = 0, yaw = 0, gloss = 0, fuzz = 0 } = {}) {
  const cr = Math.cos(rot), sr = Math.sin(rot), cy = Math.cos(yaw), sy = Math.sin(yaw), T = (x, y, z) => { const X = x * cr - y * sr, Y = x * sr + y * cr; return [X * cy + z * sy, Y, -X * sy + z * cy]; };
  for (let a = 0; a < 3; a++) for (const s of [1, -1]) {
    const n = [0, 0, 0], u = [0, 0, 0], o = P.pos.length / 3; n[a] = s; u[(a + 1) % 3] = 1; const v = cross(n, u), N = T(...n);
    for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = T(...[0, 1, 2].map(k => (n[k] + u[k] * i + v[k] * j) * h[k])); P.pos.push(c[0] + p[0], c[1] + p[1], c[2] + p[2]); P.nor.push(...N); P.vert(col, 0, gloss, fuzz); }
    P.idx.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  return P;
}
// 回転体。prof = [[半径, 高さ, 色?]...]
export function lathe(P, prof, col, { seg = 24, gloss = 0, fuzz = 0, c = [0, 0, 0], tint = null } = {}) {
  const o = P.pos.length / 3;
  prof.forEach((p, j) => { const a = prof[Math.max(0, j - 1)], b = prof[Math.min(prof.length - 1, j + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nr = (b[1] - a[1]) / l, ny = -(b[0] - a[0]) / l;
    for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, s = Math.sin(t), q = Math.cos(t); P.pos.push(c[0] + s * p[0], c[1] + p[1], c[2] + q * p[0]); P.nor.push(s * nr, ny, q * nr); P.vert(tint ? tint(t, j / (prof.length - 1), p) : p[2] || col, 0, gloss, fuzz); } });
  for (let j = 0; j < prof.length - 1; j++) for (let i = 0; i < seg; i++) { const a = o + j * (seg + 1) + i, b = a + seg + 1; P.idx.push(a, a + 1, b, b, a + 1, b + 1); }
  return P;
}
// 遠くほど空の色に溶ける空気。太陽の方向は明るくかすむ。
export const AIR = `
#ifdef USE_FOG
 vec3 airV=normalize(vViewPosition); float airS=max(dot(-airV,normalize((viewMatrix*vec4(uSunDir,0.)).xyz)),0.);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,uFog+uGlow*pow(airS,7.)*.5,1.-exp(-vFogDepth*uHaze));
#endif`;
export const AIR_U = 'uniform vec3 uSunDir,uFog,uGlow; uniform float uHaze;';
export function air(mat, shared, edit) {
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, shared); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + AIR_U).replace('#include <fog_fragment>', AIR); edit?.(s);
  };
  mat.customProgramCacheKey = () => 'air' + (edit ? edit.toString().length + mat.uuid : ''); return mat;
}
// 布・木・家などに使う、やわらかい質感
export function softMat(shared, { sway = 0, side, rim = 1 } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, side: side ?? 0 });
  air(m, shared, s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec2 aMat; varying vec2 vMat; uniform float uTime,uWind;').replace('#include <begin_vertex>', `#include <begin_vertex>
 vMat=aMat;
 #if defined(USE_INSTANCING) && ${sway ? 1 : 0}
 { vec3 ip=instanceMatrix[3].xyz; float w=sin(uTime*1.7+ip.x*.35+ip.z*.22)+.5*sin(uTime*3.1+ip.x*.9+position.y*1.4); float k=max(position.y,0.); k*=k; transformed.x+=k*(w*.5+1.3)*uWind*${(+sway).toFixed(4)}; transformed.z+=k*(w*.4+1.)*uWind*${(+sway).toFixed(4)}; }
 #endif`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMat; uniform vec3 uRim;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.16,clamp(vMat.x,0.,1.));')
      .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*uRim*pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.)*${rim.toFixed(2)};\n#include <opaque_fragment>`);
  });
  const key = 'soft' + sway + rim; m.customProgramCacheKey = () => key; return m;
}
export const merge = (...Ps) => { const O = new Parts(); for (const P of Ps) O.addSkin(P); return O; };
export { PI, TAU };
