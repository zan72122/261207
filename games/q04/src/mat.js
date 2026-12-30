// 物の質感：木目・布目・土などを、細かい三次元模様で一つの材質にまとめる
import * as THREE from 'three';
import { G, noiseTex } from './fur.js';
import { ok, okl, rng, css } from './util.js';
export const W = { uVital: { value: 0 }, uLamp: { value: 0 } };
// grain: 模様のこまかさ(xyz)  amt: 濃淡の強さ  moss: 上を向いた面につく苔の量
export function matte(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? .82, metalness: o.metal ?? 0, side: o.side ?? THREE.FrontSide, envMapIntensity: o.env ?? .55, transparent: !!o.transparent, opacity: o.opacity ?? 1 });
  const u = { uGr: { value: new THREE.Vector3(...(o.grain || [1.2, 1.2, 1.2])) }, uAm: { value: o.amt ?? .22 }, uMoss: { value: new THREE.Vector4(...(o.mossCol || okl(.60, .12, 130)), o.moss || 0) }, uFz: { value: o.fuzz || 0 }, uEm: { value: o.glow || 0 } }; m.userData.u = u;
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u, G, W, { uNz: { value: noiseTex() } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb; varying vec3 vOn;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position; vOn=normalize(mat3(modelMatrix)*normal);\n#ifdef USE_INSTANCING\nvOb+=instanceMatrix[3].xyz;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nprecision highp sampler3D; uniform sampler3D uNz; uniform vec3 uGr,uRim; uniform float uAm,uFz,uEm,uRimK; uniform vec4 uMoss; varying vec3 vOb; varying vec3 vOn;')
      .replace('#include <color_fragment>', `#include <color_fragment>
      vec4 g1=texture(uNz,vOb*uGr*.33),g2=texture(uNz,vOb*uGr*.11+.37); float gv=(g1.g-.5)*.9+(g2.b-.5)*1.3+(g1.r-.5)*.35; diffuseColor.rgb*=1.+gv*uAm*1.6;
      float ms=uMoss.w*smoothstep(.15,.75,vOn.y+(g2.b-.5)*1.1); vec3 mc=uMoss.rgb*(.55+.9*g1.g); diffuseColor.rgb=mix(diffuseColor.rgb,mc,clamp(ms,0.,1.));`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-saturate(dot(normalize(vViewPosition),normal)),3.); outgoingLight+=uRim*fr*(diffuseColor.rgb+.04)*uRimK*(.35+uFz)*(.4+.6*saturate(vOn.y+.4)); outgoingLight+=diffuseColor.rgb*uEm;
      #include <opaque_fragment>`); };
  m.customProgramCacheKey = () => 'matte1'; return m;
}
export function canvasTex(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
