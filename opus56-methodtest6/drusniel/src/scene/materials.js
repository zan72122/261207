import * as THREE from 'three';
import { oklch } from '../core/oklch.js';

/** Weather that comes and goes: uniforms, so nothing is rebuilt. */
export const weather = { snow: { value: 0 }, wet: { value: 0 } };

// A wall is wider than its map. `patch` lays the same map a second time, shifted, and lets broad noise choose between the two,
// so that no stain comes back at every repeat. Only for surfaces without courses or joints.
const twice = (chunk) => THREE.ShaderChunk[chunk].replace(/texture2D\( (\w+), (\w+) \)/g, 'two($1, $2)');
const PATCHED = ['map_fragment', 'normal_fragment_maps', 'roughnessmap_fragment', 'aomap_fragment'];

function dress(m, { maps = true, leafy = false, detail = 0, patch = false, holdsSnow = true } = {}) {
  m.onBeforeCompile = (s) => { s.uniforms.uSnow = weather.snow; s.uniforms.uWet = weather.wet; s.uniforms.uSnowColour = { value: new THREE.Vector3(...oklch('0.945 0.012 250')) };
    s.vertexShader = 'attribute float sky; varying float vSky; varying vec3 vPW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvSky = sky; vPW = (modelMatrix*vec4(position, 1.)).xyz;');
    s.fragmentShader = 'varying float vSky; varying vec3 vPW; uniform float uSnow; uniform float uWet; uniform vec3 uSnowColour;\nfloat sn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3. - 2.*f); vec4 h = fract(sin(vec4(dot(i, vec2(12.9, 78.2)), dot(i + vec2(1, 0), vec2(12.9, 78.2)), dot(i + vec2(0, 1), vec2(12.9, 78.2)), dot(i + vec2(1, 1), vec2(12.9, 78.2))))*43758.5); return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }\n' + (patch ? 'vec4 two(sampler2D t, vec2 uv){ float k = smoothstep(.40, .60, sn(uv*1.31 + 5.3)*.75 + sn(uv*4.7)*.25); return mix(texture2D(t, uv), texture2D(t, uv + vec2(.37, .61)), k); }\n' : '') + s.fragmentShader
      .replace('#include <normal_fragment_maps>', `${leafy ? 'normal = normalize(vNormal);' : ''}\n#include <normal_fragment_maps>\n${detail ? `{ vec2 du = vNormalMapUv*${detail.toFixed(2)}; float near_ = 1. - smoothstep(2.5, 9., length(vViewPosition)); if(near_ > .01){ vec3 dn = texture2D(normalMap, du).xyz*2. - 1.; vec4 da = texture2D(roughnessMap, du*.73 + .31); normal = normalize(normal + (tbn[0]*dn.x + tbn[1]*dn.y)*.9*near_); diffuseColor.rgb *= 1. + (da.r - .93)*.9*near_; } }` : ''}
        { vec3 wn = inverseTransformDirection(normal, viewMatrix), gn_ = inverseTransformDirection(normalize(vNormal), viewMatrix); float lay = ${holdsSnow ? 'uSnow' : '0.'}*smoothstep(.36, .62, gn_.y*.7 + wn.y*.3 + (sn(vPW.xz*3.1 + vPW.y) - .5)*.22 + (sn(vPW.xz*23.) - .5)*.10)*smoothstep(.12, .42, vSky); diffuseColor.rgb = mix(diffuseColor.rgb, uSnowColour, lay); roughnessFactor = mix(roughnessFactor, .82, lay); normal = normalize(mix(normal, normalize(vNormal), lay*.8)); float damp_ = uWet*(1. - lay); diffuseColor.rgb *= 1. - .35*damp_; roughnessFactor = mix(roughnessFactor, roughnessFactor*.45, damp_); }`)
      .replace('#include <aomap_fragment>', `#include <aomap_fragment>
        { vec3 al = diffuseColor.rgb; vec3 k = max(vec3(vSky), ((vSky*(2.0404*al - .3324) + (-4.7951*al + .6417))*vSky + (2.7552*al + .6903))*vSky); reflectedLight.indirectDiffuse *= k; reflectedLight.indirectSpecular *= smoothstep(.0, .7, vSky); }`);
    if (patch) for (const c of PATCHED) s.fragmentShader = s.fragmentShader.replace(`#include <${c}>`, twice(c)); };
  m.customProgramCacheKey = () => 'dressed' + (maps ? 1 : 0) + (leafy ? 1 : 0) + detail + patch + holdsSnow; return m;
}

export function slotMaterials(surfaces) {
  const mat = {}; for (const [slot, s] of Object.entries(surfaces)) mat[slot] = dress(new THREE.MeshStandardMaterial({ map: s.color, normalMap: s.normal, roughnessMap: s.arm, aoMap: s.arm, metalness: 0, vertexColors: true }), { detail: { plaster: 4.37, stone: 3.13, ground: 5.3 }[slot] || 0, patch: slot === 'plaster' || slot === 'ground', holdsSnow: slot !== 'boards' && slot !== 'beam' }); mat.ground?.normalScale.setScalar(0.6);
  mat.plain = dress(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.72, side: THREE.DoubleSide }), { maps: false, leafy: true, holdsSnow: false });
  mat.snow = dress(new THREE.MeshStandardMaterial({ color: new THREE.Color(...oklch('0.945 0.012 250')), roughness: 0.82, vertexColors: true }), { maps: false, holdsSnow: false });
  mat.glass = dress(new THREE.MeshStandardMaterial({ color: new THREE.Color(...oklch('0.30 0.03 220')), roughness: 0.06, metalness: 0.0, transparent: true, opacity: 0.34, envMapIntensity: 1.25, vertexColors: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), { maps: false }); mat.glow = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(...oklch('0.86 0.13 75')).multiplyScalar(2.2) });
  return mat;
}
