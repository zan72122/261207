// Sky, sun, and how much of the sky each vertex sees.
import * as THREE from 'three';
import { oklch } from '../core/oklch.js';

export const TIMES = {
  afternoon: { sun: [-0.62, 0.52, 0.60], sunColour: '0.93 0.075 78', sunPower: 5.2, zenith: '0.55 0.115 252', mid: '0.74 0.080 242', horizon: '0.90 0.030 95', ground: '0.52 0.045 95', cloud: '0.96 0.018 70', shade: '0.76 0.030 265', clouds: 0.40, fill: 1.0, exposure: 0.80 },
  overcast: { sun: [-0.45, 0.80, 0.45], sunColour: '0.95 0.020 90', sunPower: 1.5, zenith: '0.74 0.030 250', mid: '0.82 0.022 245', horizon: '0.90 0.014 90', ground: '0.52 0.030 95', cloud: '0.93 0.010 90', shade: '0.78 0.014 260', clouds: 0.95, fill: 1.25, exposure: 0.84 },
  dusk: { sun: [-0.80, 0.22, 0.52], sunColour: '0.87 0.125 72', sunPower: 5.6, zenith: '0.44 0.085 285', mid: '0.60 0.085 310', horizon: '0.86 0.090 70', ground: '0.44 0.045 65', cloud: '0.88 0.075 55', shade: '0.56 0.070 310', clouds: 0.5, fill: 0.95, exposure: 0.86 },
  winter: { sun: [-0.70, 0.30, 0.55], sunColour: '0.88 0.060 65', sunPower: 1.9, zenith: '0.46 0.070 265', mid: '0.60 0.060 268', horizon: '0.76 0.050 40', ground: '0.70 0.030 265', cloud: '0.72 0.035 330', shade: '0.52 0.050 275', clouds: 0.5, fill: 1.0, exposure: 0.95 }
};

const SKY = /* glsl */`
varying vec3 vD; uniform vec3 zenith, mid, horizon, ground, cloud, shade, sun, sunColour; uniform float clouds, disc;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx)*.1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y)*q.z); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + vec2(1, 1)), f.x), f.y); }
float f5(vec2 p){ float s = 0., a = .5; for(int i = 0; i < 6; i++){ s += a*n(p); p = mat2(1.6, 1.2, -1.2, 1.6)*p; a *= .5; } return s; }
void main(){ vec3 d = normalize(vD); float y = d.y; vec3 c = mix(horizon, mid, smoothstep(0., .28, y)); c = mix(c, zenith, smoothstep(.2, .85, y)); float s = max(dot(d, sun), 0.); c += sunColour*(.22*pow(s, 7.) + .35*pow(s, 60.));
  if(y > .01){ vec2 p = d.xz/(y + .14)*1.05; p += .5*vec2(f5(p*.7 + 3.), f5(p*.7 + 9.)); float k = f5(p*1.25), l = f5(p*1.25 + sun.xz*.22); float m = smoothstep(1.02 - clouds*.75, 1.30 - clouds*.75, k + .30)*smoothstep(.02, .16, y); vec3 cc = mix(shade, cloud, clamp(.55 + (k - l)*3.2, 0., 1.)); cc += sunColour*.22*pow(s, 3.); c = mix(c, cc, m*.9); }
  c = mix(c, ground, smoothstep(.012, -.03, y)); c += disc*sunColour*30.*smoothstep(.99965, .99985, s); gl_FragColor = vec4(c, 1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`;

export function makeLight(renderer, scene, name = 'afternoon', { shadow = 4096, reach = 9 } = {}) {
  const t = TIMES[name], c3 = (v) => new THREE.Vector3(...oklch(v)), dir = new THREE.Vector3(...t.sun).normalize(); const uniforms = Object.fromEntries(['zenith', 'mid', 'horizon', 'ground', 'cloud', 'shade', 'sunColour'].map((k) => [k, { value: c3(t[k]) }])); Object.assign(uniforms, { sun: { value: dir }, clouds: { value: t.clouds }, disc: { value: 0 } });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(400, 48, 32), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms, vertexShader: 'varying vec3 vD; void main(){ vD = position; gl_Position = projectionMatrix*modelViewMatrix*vec4(position, 1.); }', fragmentShader: SKY })); dome.name = 'sky';
  const pre = new THREE.Scene(); pre.add(dome); const p = new THREE.PMREMGenerator(renderer), env = p.fromScene(pre, 0.01, 1, 900).texture; p.dispose(); scene.environment = env; scene.add(dome);
  const sun = new THREE.DirectionalLight(new THREE.Color(...oklch(t.sunColour)), t.sunPower); sun.position.copy(dir).multiplyScalar(40); sun.castShadow = true; sun.shadow.mapSize.set(shadow, shadow); Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach, bottom: -reach, near: 1, far: 90 }); sun.shadow.bias = -0.0002; sun.shadow.normalBias = 0.012; sun.shadow.radius = 2.2; scene.add(sun, sun.target);
  renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = t.exposure; scene.fog = new THREE.FogExp2(new THREE.Color(...oklch(t.horizon)), 0.004); return { sun, dome, env, time: t };
}

/**
 * Adds `sky` (0..1) to every geometry: the cosine-weighted share of the upper half-sphere it sees.
 * Depth from many directions is drawn on the GPU, then looked up for each vertex. Works for any mix of parts.
 * The slack grows as a face turns edge-on, because its depth then changes a lot within one texel.
 */
export function bakeSky(renderer, geometries, { directions = 48, size = 512, reach = 9 } = {}) {
  const scene = new THREE.Scene(), depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide, blending: THREE.NoBlending }), geos = Object.values(geometries); for (const g of geos) { const m = new THREE.Mesh(g, depth); m.frustumCulled = false; scene.add(m); }
  const target = new THREE.WebGLRenderTarget(size, size, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }), px = new Uint8Array(size * size * 4), cam = new THREE.OrthographicCamera(-reach, reach, reach, -reach, 0, 60), acc = geos.map((g) => ({ g, sum: new Float32Array(g.attributes.position.count), all: new Float32Array(g.attributes.position.count) }));
  const colour = new THREE.Color(), alpha = renderer.getClearAlpha(); renderer.getClearColor(colour); const tone = renderer.toneMapping, sh = renderer.shadowMap.enabled; renderer.toneMapping = THREE.NoToneMapping; renderer.shadowMap.enabled = false; renderer.setClearColor(0xffffff, 1); const golden = Math.PI * (3 - Math.sqrt(5));
  for (let k = 0; k < directions; k++) { const y = 0.04 + 0.95 * (k + 0.5) / directions, r = Math.sqrt(1 - y * y), a = k * golden, d = new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r); cam.position.copy(d).multiplyScalar(30); cam.up.set(0, Math.abs(y) > 0.95 ? 0 : 1, Math.abs(y) > 0.95 ? 1 : 0); cam.lookAt(0, 1, 0); cam.updateMatrixWorld(); renderer.setRenderTarget(target); renderer.clear(); renderer.render(scene, cam); renderer.readRenderTargetPixels(target, 0, 0, size, size, px);
    const e = new THREE.Matrix4().multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements, texel = 2 * reach / size, off = 0.018; for (const { g, sum, all } of acc) { const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0, q = 0; i < sum.length; i++, q += 3) { const c = n[q] * d.x + n[q + 1] * d.y + n[q + 2] * d.z; if (c <= 0.02) continue; const x = p[q] + n[q] * off, yy = p[q + 1] + n[q + 1] * off, z = p[q + 2] + n[q + 2] * off; all[i] += c; const u = (e[0] * x + e[4] * yy + e[8] * z + e[12]) * 0.5 + 0.5, v = (e[1] * x + e[5] * yy + e[9] * z + e[13]) * 0.5 + 0.5; if (u < 0 || u >= 1 || v < 0 || v >= 1) { sum[i] += c; continue; } const w = (e[2] * x + e[6] * yy + e[10] * z + e[14]) * 0.5 + 0.5, o = ((v * size | 0) * size + (u * size | 0)) * 4; const dd = (px[o + 3] + px[o + 2] / 256 + px[o + 1] / 65536 + px[o] / 16777216) / 256; if (w <= dd + (0.012 + Math.min(0.30, texel * 1.1 * Math.sqrt(1 - c * c) / c)) / 60) sum[i] += c; } } }
  for (const { g, sum, all } of acc) { const s = new Float32Array(sum.length); for (let i = 0; i < s.length; i++) s[i] = (sum[i] + 0.35) / (all[i] + 0.35 + (all[i] < 1 ? 1.2 : 0)); const nn = g.attributes.normal.array; for (let i = 0; i < s.length; i++) if (nn[i * 3 + 1] < 0) s[i] = Math.max(s[i], -0.55 * nn[i * 3 + 1]); /* what faces down is lit by the ground */ g.setAttribute('sky', new THREE.BufferAttribute(s, 1)); }
  renderer.setRenderTarget(null); renderer.toneMapping = tone; renderer.shadowMap.enabled = sh; renderer.setClearColor(colour, alpha); target.dispose(); depth.dispose();
}
