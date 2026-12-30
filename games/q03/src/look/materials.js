import * as THREE from 'three';
import { patch } from '../core/patch.js';
// 縁にやわらかい光。布の毛羽・肌の透け・髪のつやを安く表す。
const VIEW = 'vec3 qV = normalize(vViewPosition); float qF = 1.0 - saturate(dot(normal, qV));';
export const env = { uRim: { value: new THREE.Color(1, .93, .86) }, uTime: { value: 0 } };
export function skinMat() {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .62, envMapIntensity: .75 });
  return patch(m, 'skin', { uniforms: env, fHead: 'uniform vec3 uRim;', fEnd: VIEW + 'outgoingLight += diffuseColor.rgb*(vec3(.34,.12,.09)*pow(qF,1.6)*.55 + vec3(.05,.022,.016)) + uRim*pow(qF,4.)*.10;' });
}
export function clothMat(o = {}) {
  const { sheen = '#ffffff', sheenK = .32, glitter = 0, ...r } = o, m = new THREE.MeshStandardMaterial({ roughness: .74, envMapIntensity: .8, side: THREE.DoubleSide, ...r });
  return patch(m, 'cloth' + (glitter > 0 ? 'g' : ''), { uniforms: { uRim: env.uRim, uTime: env.uTime, uSheen: { value: new THREE.Color(sheen) }, uSK: { value: sheenK }, uGl: { value: glitter } }, fHead: 'uniform vec3 uRim,uSheen; uniform float uSK,uGl,uTime;',
    fEnd: VIEW + 'outgoingLight += (diffuseColor.rgb*.55+uSheen*.45)*pow(qF,2.4)*uSK;' + (glitter > 0 ? 'vec2 gp=vMapUv*vec2(420.,120.); vec2 gc=floor(gp); vec3 gh=fract(sin(vec3(dot(gc,vec2(127.1,311.7)),dot(gc,vec2(269.5,183.3)),dot(gc,vec2(419.2,371.9))))*43758.5453); float gd=length(fract(gp)-.5-.3*(gh.xy-.5)); float gs=pow(saturate(sin(gh.z*6.28+uTime*2.+dot(qV,vec3(31.,47.,23.))*3.)),12.); outgoingLight += uSheen*smoothstep(.3,.0,gd)*gs*step(.86,gh.x)*uGl;' : '') });
}
export function hairMat() { // 頭の丸みに沿う、つやの輪（天使の輪）
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .5, envMapIntensity: .7 });
  return patch(m, 'hair', { uniforms: env, fHead: 'uniform vec3 uRim;', fEnd: VIEW + `
    vec3 qUp = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz); vec3 qT = normalize(qUp - normal*dot(qUp,normal) + 1e-4);
    vec3 qH = normalize(qV + normalize(qUp*.95 + qV*.35)); float qs = sqrt(max(0.,1.-pow(dot(qT,qH),2.)));
    outgoingLight += (diffuseColor.rgb*.75+vec3(.12,.10,.08))*(pow(qs,46.)*.62*saturate(dot(normal,qUp)*.8+.55)) + diffuseColor.rgb*uRim*pow(qF,2.6)*.55;` });
}
export const goldMat = () => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .24, metalness: .55, envMapIntensity: 1.35 }), 'gold', { uniforms: env, fEmis: 'totalEmissiveRadiance += diffuseColor.rgb*.10;' });
export const shoeMat = () => patch(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .3, envMapIntensity: 1 }), 'shoe', { uniforms: env, fHead: 'uniform vec3 uRim;', fEnd: VIEW + 'outgoingLight += uRim*pow(qF,3.)*.14;' });
