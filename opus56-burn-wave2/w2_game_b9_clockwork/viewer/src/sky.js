// sky.js — 元作品の空をそのまま写した一枚（方位 360°、仰角 -6..90°）。太陽の周りは値が振り切れるので光を足す
import * as THREE from 'three';
import { mat } from './shade.js';
export function makeSky(tex) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 1, 3, -1, 1, -1, 3, 1]), 3)); const u = { uSky: { value: tex }, uInv: { value: new THREE.Matrix4() } };
  const m = new THREE.Mesh(g, mat({ uniforms: u, depthWrite: false, vs: `in vec3 position;uniform mat4 uInv;out vec3 vD;void main(){vec4 a=uInv*vec4(position.xy,1.,1.);vD=a.xyz/a.w-uCam;gl_Position=vec4(position.xy,.999999,1.);}`, fs: `uniform sampler2D uSky;in vec3 vD;
void main(){vec3 d=normalize(vD);float az=fract(atan(d.x,-d.z)/6.2831853),el=degrees(asin(clamp(d.y,-1.,1.)));float h=max(length(d.xz),1e-4);vec2 dx=vec2(dFdx(d.x),dFdx(d.z)),dy=vec2(dFdy(d.x),dFdy(d.z));vec2 g=vec2(-d.z,d.x)/(h*h)/6.2831853;vec2 q=vec2(az,(90.-el)/96.);vec3 c=decE(textureGrad(uSky,q,vec2(dot(dx,vec2(g.x,g.y)),dFdx(q.y)),vec2(dot(dy,vec2(g.x,g.y)),dFdy(q.y))).rgb);float s=max(dot(d,uSunDir),0.);c+=vec3(1.4,.95,.5)*(pow(s,900.)*3.+pow(s,60.)*.10);
 /* 朝もやは、地平から空の中ほどまで、だんだん薄れながら掛かる */float lo=(exp(-max(el,0.)/13.)*.90+.10*smoothstep(60.,10.,el))*uHaze.x;c=mix(c,mistC(d.y)+vec3(.50,.34,.16)*pow(s,4.),clamp(lo,0.,.92));c*=mix(vec3(1.),uGrade.rgb,.75);vec3 e=encE(c);outC=vec4(e+(hash12(gl_FragCoord.xy+fract(uTime)*61.)-.5)/255.,1.);}` })); m.frustumCulled = false; m.renderOrder = 9;
  m.userData.update = cam => { u.uInv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); }; return m;
}
