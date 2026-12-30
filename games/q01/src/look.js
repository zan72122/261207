// 光・大気・素材の共通処理。全素材が同じ「雪の高さ場テクスチャ」を読み、
// 積もった雪の深さと、灯った窓のあたたかい光を受け取る。
import * as THREE from 'three';
import { oklch, clamp, lerp } from './util.js';

export const W = { X0: -14, X1: 14, Z0: -41, Z1: 10, CELL: 0.1 };
W.NX = Math.round((W.X1 - W.X0) / W.CELL) + 1;
W.NZ = Math.round((W.Z1 - W.Z0) / W.CELL) + 1;

const C = oklch;
export const PALETTES = {
  morning: {
    skyTop: C(0.70, 0.105, 246), skyMid: C(0.84, 0.062, 232), skyLow: C(0.95, 0.030, 75),
    sunCol: C(0.955, 0.075, 78), sunInt: 3.5, sunDir: [-0.66, 0.50, 0.56],
    amb: C(0.70, 0.095, 254), ambG: C(0.66, 0.060, 290), ambInt: 1.45,
    fog: C(0.84, 0.055, 238), fogD: 0.0088, warm: 0.50, stars: 0, aurora: 0, expo: 1.24, glow: 0.35, rim: 0.20, flake: C(0.99, 0.01, 240),
  },
  dusk: {
    skyTop: C(0.55, 0.115, 300), skyMid: C(0.76, 0.130, 28), skyLow: C(0.90, 0.115, 68),
    sunCol: C(0.88, 0.130, 62), sunInt: 3.5, sunDir: [-0.84, 0.36, 0.34],
    amb: C(0.62, 0.100, 288), ambG: C(0.60, 0.090, 350), ambInt: 1.25,
    fog: C(0.79, 0.095, 32), fogD: 0.0066, warm: 1.0, stars: 0.12, aurora: 0, expo: 1.05, glow: 0.80, rim: 0.26, flake: C(0.97, 0.035, 40),
  },
  night: {
    skyTop: C(0.235, 0.095, 275), skyMid: C(0.37, 0.105, 268), skyLow: C(0.53, 0.095, 262),
    sunCol: C(0.82, 0.070, 258), sunInt: 1.12, sunDir: [0.52, 0.72, 0.46],
    amb: C(0.55, 0.100, 264), ambG: C(0.48, 0.085, 288), ambInt: 1.58,
    fog: C(0.42, 0.095, 266), fogD: 0.0100, warm: 1.75, stars: 1, aurora: 0.22, expo: 1.24, glow: 1.0, rim: 0.30, flake: C(0.93, 0.035, 255),
  },
  finale: {
    skyTop: C(0.215, 0.100, 280), skyMid: C(0.33, 0.115, 268), skyLow: C(0.52, 0.105, 245),
    sunCol: C(0.86, 0.065, 230), sunInt: 1.25, sunDir: [0.42, 0.76, 0.50],
    amb: C(0.54, 0.105, 262), ambG: C(0.48, 0.085, 300), ambInt: 1.48,
    fog: C(0.45, 0.095, 262), fogD: 0.0075, warm: 2.0, stars: 1, aurora: 1, expo: 1.12, glow: 1.1, rim: 0.34, flake: C(0.94, 0.035, 250),
  },
};

export const U = {
  uSnowTex: { value: null }, uPathTex: { value: null }, uNoise: { value: null },
  uWarmCol: { value: oklch(0.80, 0.150, 68) }, uWarmK: { value: 1 },
  uFogCol: { value: new THREE.Color() }, uFogD: { value: 0.01 }, uFogLow: { value: new THREE.Color() },
  uSkyTop: { value: new THREE.Color() }, uSkyMid: { value: new THREE.Color() }, uSkyLow: { value: new THREE.Color() },
  uRim: { value: 0.2 }, uTime: { value: 0 }, uSunDir: { value: new THREE.Vector3(0, 1, 0) }, uSunCol: { value: new THREE.Color() },
  uStars: { value: 0 }, uAurora: { value: 0 }, uGlow: { value: 1 }, uGlit: { value: 1 },
  uAmb: { value: new THREE.Color() },
};

const COLS = ['skyTop', 'skyMid', 'skyLow', 'sunCol', 'amb', 'ambG', 'fog', 'flake'];
export function mixPalette(a, b, t) {
  const o = {};
  for (const k in a) {
    if (COLS.includes(k)) o[k] = a[k].clone().lerp(b[k], t);
    else if (Array.isArray(a[k])) o[k] = a[k].map((v, i) => lerp(v, b[k][i], t));
    else o[k] = lerp(a[k], b[k], t);
  }
  return o;
}

export const WORLD_GLSL = /* glsl */`
vec2 worldUV(vec2 xz){ return (xz - vec2(${W.X0.toFixed(1)}, ${W.Z0.toFixed(1)}) + ${(W.CELL / 2).toFixed(3)}) / vec2(${(W.NX * W.CELL).toFixed(3)}, ${(W.NZ * W.CELL).toFixed(3)}); }
`;

// MeshStandardMaterial を拡張。opts: dust(上向き面に積もる雪) warm(窓明かり) rim fuzz
export function patch(mat, opts = {}) {
  const o = { dust: 1, warm: 1, rim: 1, surf: false, vert: '', vertPars: '', frag: '', fragPars: '', key: '', nrm: '', uniforms: {}, ...opts };
  mat.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, U, o.uniforms);
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWPos; varying vec3 vWNrm;
        uniform float uTime;
        ${o.surf ? 'attribute vec4 aSurf; varying vec4 vSurf;' : ''}
        ${o.vertPars}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${o.nrm}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\n${o.surf ? 'vSurf = aSurf;' : ''}\n${o.vert}`)
      .replace('#include <project_vertex>', `#include <project_vertex>
        { vec4 wp = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            wp = instanceMatrix * wp;
          #endif
          vWPos = (modelMatrix * wp).xyz; vWNrm = inverseTransformDirection(transformedNormal, viewMatrix); }`);
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vWPos; varying vec3 vWNrm;
        uniform sampler2D uSnowTex, uNoise;
        uniform vec3 uWarmCol, uFogCol, uFogLow, uAmb, uSunDir, uSunCol, uSkyMid, uSkyLow; uniform float uWarmK, uFogD, uRim, uTime, uGlit;
        ${o.surf ? 'varying vec4 vSurf;' : ''}
        ${WORLD_GLSL}
        ${o.fragPars}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec4 fieldS = texture2D(uSnowTex, worldUV(vWPos.xz));
        float dustK = 0.0;
        ${o.dust ? `{
          float nz = texture2D(uNoise, vWPos.xz * 0.23 + vWPos.y * 0.31).r;
          float lvl = clamp(0.16 + fieldS.r * 1.15, 0.0, 1.0) ${o.surf ? '* vSurf.z' : ''};
          dustK = smoothstep(0.0, 0.22, normalize(vWNrm).y + (nz - 0.5) * 0.45 - mix(1.05, 0.46, lvl)) ${o.surf ? '* step(0.01, vSurf.z)' : ''};
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.86, 0.90, 0.97), dustK);
        }` : ''}
        ${o.frag}`)
      .replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>
        ${o.surf ? 'roughnessFactor = vSurf.x;' : ''}
        roughnessFactor = mix(roughnessFactor, 0.92, dustK);`)
      .replace('#include <metalnessmap_fragment>', `#include <metalnessmap_fragment>
        ${o.surf ? 'metalnessFactor = vSurf.y * (1.0 - dustK);' : ''}`)
      .replace('#include <opaque_fragment>', `
        ${o.warm ? `{
          float base = 2.2 * (2.0 - smoothstep(-5.7, -4.6, vWPos.z) - smoothstep(-20.4, -19.4, vWPos.z)); // その場所の段の高さ
          float hAbove = max(0.0, vWPos.y - base);
          float wK = fieldS.b * uWarmK * exp(-hAbove * 0.46);
          outgoingLight += diffuseColor.rgb * uWarmCol * wK * (0.55 + 0.45 * clamp(-normalize(vWNrm).y * 0.6 + 0.6, 0.0, 1.0));
        }` : ''}
        ${o.rim ? `{
          float fr = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
          outgoingLight += (diffuseColor.rgb * 0.6 + 0.12) * uAmb * fr * uRim * ${Number(o.rim).toFixed(2)} * (0.45 + 0.55 * normalize(vWNrm).y * 0.5 + 0.25);
        }` : ''}
        { float d = length(vViewPosition); float f = 1.0 - exp(-pow(d * uFogD, 1.6));
          outgoingLight = mix(outgoingLight, mix(uFogLow, uFogCol, clamp(vWPos.y * 0.06 + 0.2, 0.0, 1.0)), clamp(f, 0.0, 1.0)); }
        #include <opaque_fragment>`);
    mat.userData.shader = sh;
  };
  mat.customProgramCacheKey = () => JSON.stringify([o.dust, o.warm, o.rim, o.surf, o.key, o.vert.length, o.frag.length]);
  return mat;
}

const std = p => new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0, ...p });
export const mats = {
  // 建物・小物：頂点カラー＋aSurf(粗さ, 金属, 積雪可否, 予備)
  prop: () => patch(std({ vertexColors: true }), { surf: true }),
  // 人物・毛並み：積雪なし、縁の光を強め
  toy: (p = {}) => patch(std({ vertexColors: true, ...p }), { dust: 0, rim: 1.7, surf: true }),
  sled: () => patch(std({ vertexColors: true }), { dust: 0, rim: 1.2, surf: true, key: 'sled' }),
  // まわりの明るさに左右されない材質（誘導の手と太陽。夜でも白く明るい）
  bright: (p = {}) => { if (!mats.cap) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(52, 42, 4, 64, 64, 66); g.addColorStop(0, '#ffffff'); g.addColorStop(.45, '#f3f2f4'); g.addColorStop(.8, '#cfcbdc'); g.addColorStop(1, '#a29dbd'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); mats.cap = new THREE.CanvasTexture(c); mats.cap.colorSpace = THREE.SRGBColorSpace; } return new THREE.MeshMatcapMaterial({ matcap: mats.cap, ...p }); },
  plain: (p = {}, o = {}) => patch(std(p), { dust: 0, ...o }),
};

export function applyPalette(P, scene, sun, hemi, renderer) {
  U.uSkyTop.value.copy(P.skyTop); U.uSkyMid.value.copy(P.skyMid); U.uSkyLow.value.copy(P.skyLow);
  U.uFogCol.value.copy(P.fog); U.uFogLow.value.copy(P.fog).lerp(P.skyLow, 0.25); U.uFogD.value = P.fogD;
  U.uSunDir.value.fromArray(P.sunDir).normalize(); U.uSunCol.value.copy(P.sunCol).multiplyScalar(P.sunInt);
  U.uAmb.value.copy(P.amb); U.uWarmK.value = P.warm; U.uRim.value = P.rim; U.uStars.value = P.stars; U.uAurora.value = P.aurora; U.uGlow.value = P.glow;
  sun.color.copy(P.sunCol); sun.intensity = P.sunInt;
  hemi.color.copy(P.amb); hemi.groundColor.copy(P.ambG); hemi.intensity = P.ambInt;
  renderer.toneMappingExposure = P.expo;
}
