// toy instances. layer 0 = seen, layer 1 = seen in the water mirror, layer 2 = shadow stand-ins
import * as THREE from 'three';
import { GEO } from './assets.js';
import { toyMat } from './mats.js';
export const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
// pure light: adds colour but leaves alpha alone, so the water mirror stays correct
export const ADD = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const shadowMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export function toy(name, { cast = true, refl = true, ...opt } = {}) {
  const g = new THREE.Group(), mats = [], lo = GEO[name + '_lo']; for (const k in GEO[name]) { const m = toyMat({ ...opt, glass: k === 'glass' }), o = new THREE.Mesh(GEO[name][k], m); o.receiveShadow = true; o.castShadow = cast && !lo && k !== 'glass'; if (refl && !lo) o.layers.enable(1); if (k === 'glass') o.renderOrder = 5; g.add(o); mats.push(m); }
  if (lo) { for (const k in lo) { if (refl) { const o = g.loM = new THREE.Mesh(lo[k], mats[0]); o.layers.set(1); o.receiveShadow = true; g.add(o); } if (cast) { const o = new THREE.Mesh(lo[k], shadowMat); g.loS = o; o.castShadow = true; o.layers.set(2); o.renderOrder = -5; g.add(o); } } }
  g.mats = mats; g.emis = (c, k) => { for (const m of mats) m.u.uEmis.value.copy(c).multiplyScalar(k); }; g.self = v => { for (const m of mats) m.u.uSelf.value = v; }; g.gl = v => { for (const m of mats) m.u.uGl.value = v; }; return g;
}
export const add = (p, name, x = 0, y = 0, z = 0, ry = 0, s = 1, opt) => { const g = toy(name, opt); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g); return g; };
// soft round light sprites
const GLV = 'attribute vec4 aC; attribute float aS; varying vec4 c; varying vec2 u; uniform float uS; void main(){c=aC;u=position.xy*2.;}';
export function glowMat(frag = 'float k=exp(-r*r*5.)*.9+exp(-r*r*40.)*1.2;') { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...ADD, uniforms: { uC: { value: new THREE.Color(1, 1, 1) }, uK: { value: 1 }, uTime: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=position.xy*2.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); gl_Position=projectionMatrix*(c+vec4(position.xy*s,0.,0.));}', fragmentShader: `varying vec2 u; uniform vec3 uC; uniform float uK,uTime; void main(){float r=length(u); if(r>1.)discard; ${frag} gl_FragColor=vec4(uC*k*uK*smoothstep(1.,.7,r),1.);}` }); }
const PG = new THREE.PlaneGeometry(1, 1);
export function glow(size, frag) { const m = new THREE.Mesh(PG, glowMat(frag)); m.scale.setScalar(size); m.renderOrder = 9; m.frustumCulled = false; m.layers.enable(1); m.u = m.material.uniforms; return m; }
