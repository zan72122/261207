// 毛なみ：同じ形を少しずつ膨らませて重ね、細かい模様で間引いて毛に見せる。1部位につき描画は1回
import * as THREE from 'three';
import { rng } from './util.js';
export const G = { uTime: { value: 0 }, uWind: { value: 0 }, uRim: { value: new THREE.Color(1, .9, .7) }, uRimK: { value: 1 }, uSunV: { value: new THREE.Vector3(0, 1, 0) } };

let tex = null;
export function noiseTex() { // R=毛の一本一本  G=毛束  B=ゆるい斑  （64^3、つなぎ目なし）
  if (tex) return tex; const n = 64, r = rng(7), a = new Float32Array(n ** 3);
  for (let i = 0; i < a.length; i++) a[i] = r();
  const ix = (x, y, z) => (x & 63) + n * ((y & 63) + n * (z & 63));
  const blur = (src, k) => { let s = src; for (let ax = 0; ax < 3; ax++) { const o = new Float32Array(s.length); for (let z = 0; z < n; z++) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let v = 0, w = 0; for (let i = -k * 2; i <= k * 2; i++) { const q = Math.exp(-i * i / (2 * k * k)); v += q * s[ax === 0 ? ix(x + i, y, z) : ax === 1 ? ix(x, y + i, z) : ix(x, y, z + i)]; w += q; } o[ix(x, y, z)] = v / w; } s = o; } return s; };
  const rank = s => { const idx = new Uint32Array(s.length).map((_, i) => i).sort((p, q) => s[p] - s[q]), o = new Uint8Array(s.length); for (let i = 0; i < idx.length; i++) o[idx[i]] = i * 255 / idx.length; return o; };
  const A = rank(blur(a, .62)), B = rank(blur(a, 2)), C = rank(blur(a.slice().reverse(), 5)), d = new Uint8Array(n ** 3 * 4);
  for (let i = 0; i < A.length; i++) { d[i * 4] = A[i]; d[i * 4 + 1] = B[i]; d[i * 4 + 2] = C[i]; d[i * 4 + 3] = 255; }
  tex = new THREE.Data3DTexture(d, n, n, n); tex.format = THREE.RGBAFormat; tex.type = THREE.UnsignedByteType; tex.wrapS = tex.wrapT = tex.wrapR = THREE.RepeatWrapping; tex.magFilter = THREE.LinearFilter; tex.minFilter = THREE.LinearMipmapLinearFilter; tex.generateMipmaps = true; tex.needsUpdate = true; return tex;
}
const WRAP = THREE.ShaderChunk.lights_lambert_pars_fragment.replace('saturate( dot( geometryNormal, directLight.direction ) )', 'saturate( ( dot( geometryNormal, directLight.direction ) + 0.42 ) / 1.42 )');

export function furMaterial(o = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const u = { uLen: { value: o.len ?? .07 }, uFreq: { value: (o.freq ?? 1.9) * 1.62 }, uSh: { value: o.shells ?? 18 }, uSick: o.sick || { value: 0 }, uBlush: o.blush || { value: 0 }, uBend: { value: new THREE.Vector4(0, 0, 0, 1) }, uDens: { value: o.dens ?? .92 }, uSm: { value: o.smooth ? 1 : 0 }, uGlow: o.glow || { value: 0 }, uGrav: { value: o.grav ?? .35 }, uTip: { value: o.tip ? new THREE.Vector4(...o.tip, 1) : new THREE.Vector4(0, 0, 0, 0) }, uSq: { value: new THREE.Vector4(0, 0, 0, 0) }, uSq2: { value: new THREE.Vector4(0, 0, 0, 0) } };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, G, { uNz: { value: noiseTex() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>
      attribute vec2 aFur; uniform float uLen,uSh,uTime,uWind,uGrav; uniform vec4 uBend; uniform vec4 uSq,uSq2; varying vec3 vSkin; varying float vH; varying float vBl; varying float vLn;
      // uBend: xy=曲げる向き z=根もとの高さ w=長さ。耳やしっぽを根もとから先へ曲げる
      vec3 bendP(vec3 p, inout vec3 n){ float t=clamp((p.y-uBend.z)/uBend.w,0.,1.5); vec2 a=uBend.xy*t*t; float ca=cos(a.x),sa=sin(a.x),cb=cos(a.y),sb=sin(a.y);
        vec3 q=p; q.y-=uBend.z; q.yz=mat2(ca,sa,-sa,ca)*q.yz; q.yx=mat2(cb,sb,-sb,cb)*q.yx; n.yz=mat2(ca,sa,-sa,ca)*n.yz; n.yx=mat2(cb,sb,-sb,cb)*n.yx; q.y+=uBend.z; return q; }`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
      vSkin=position; vH=float(gl_InstanceID)/max(1.,uSh-1.); vBl=aFur.y; vLn=aFur.x; vec3 fp=position; fp+=normal*uSq.w*exp(-dot(position-uSq.xyz,position-uSq.xyz)*9.)+normal*uSq2.w*exp(-dot(position-uSq2.xyz,position-uSq2.xyz)*9.); fp=bendP(fp,objectNormal);`)
      .replace('#include <begin_vertex>', `float fl=uLen*aFur.x*vH; vec3 sway=vec3(sin(uTime*1.7+position.y*3.),0.,cos(uTime*1.3+position.x*4.))*.12*(1.+uWind);
      vec3 transformed=fp+objectNormal*fl+(vec3(0.,-uGrav,0.)+sway)*fl*vH;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      precision highp sampler3D; uniform sampler3D uNz; uniform float uSm,uFreq,uDens,uSick,uBlush,uRimK,uGlow; uniform vec3 uRim; uniform vec3 uSunV; uniform vec4 uTip; varying vec3 vSkin; varying float vH; varying float vBl; varying float vLn;`)
      .replace('#include <lights_lambert_pars_fragment>', WRAP)
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec3 nz=texture(uNz,vSkin*uFreq).rgb; float cl=texture(uNz,vSkin*uFreq*.27).g; float ht=mix(nz.r,cl,.33*(1.-uTip.w));
      if(vH>.001 && ht<mix(.10+vH*uDens,.34+.62*pow(vH,.55),uTip.w)) discard;
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.16,.17),vBl*uBlush*.55);
      diffuseColor.rgb=mix(diffuseColor.rgb,uTip.rgb,uTip.w*smoothstep(.52,.8,vH)); float tip=max(smoothstep(0.,1.,vH),smoothstep(.42,.14,vLn)*.86); diffuseColor.rgb*=mix(.42,1.14,tip)*(.88+.24*nz.b);
      float gy=dot(diffuseColor.rgb,vec3(.3,.55,.15)); diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(gy),vec3(gy)*vec3(.92,.97,1.08),.8)*.82,uSick*.52);`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(abs(dot(normalize(vViewPosition),normal))),2.6); float back=.35+.65*saturate(dot(normal,uSunV)+.55);
      outgoingLight+=uRim*fr*back*uRimK*(1.-.72*uSm)*(.25+.75*vH)*(.30+diffuseColor.rgb); outgoingLight+=diffuseColor.rgb*uGlow;
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'fur1'; return m;
}
// 毛を生やした部位を作る。影は一番内側の面だけで落とす
export function furMesh(geo, mat, shells) {
  const g = new THREE.InstancedBufferGeometry(); for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k]); g.setIndex(geo.index); g.instanceCount = shells; g.boundingSphere = geo.boundingSphere;
  const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; mat.userData.u.uSh.value = shells;
  m.onBeforeShadow = () => { m._n = g.instanceCount; g.instanceCount = 1; }; m.onAfterShadow = () => { g.instanceCount = m._n; };
  m.userData.setShells = n => { g.instanceCount = n; mat.userData.u.uSh.value = n; }; return m;
}
