// toy instances. layer 0 = seen, layer 1 = seen in the water mirror, layer 2 = shadow stand-ins
import * as THREE from 'three';
import { GEO, WAIT } from './assets.js';
import { toyMat } from './mats.js';
export const V3 = THREE.Vector3, Q4 = THREE.Quaternion;
// pure light: adds colour but leaves alpha alone, so the water mirror stays correct
export const ADD = { blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const shadowMat = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
export function toy(name, { cast = true, refl = true, ...opt } = {}) {
  const g = new THREE.Group(), mats = [], st = { gl: null, self: null, e: null }, isl = /^i_/.test(name); g.mats = mats;
  const mat = k => { const m = toyMat({ ...opt, glass: k === 'glass' }); mats.push(m); if (st.gl !== null) m.u.uGl.value = st.gl; if (st.self !== null) m.u.uSelf.value = st.self; if (st.e) m.u.uEmis.value.copy(st.e); g.onMat && g.onMat(m); return m; };
  // called again when a model arrives late: first the light far copy, later the full one
  const fill = () => {
    const hi = GEO[name], lo = GEO[name + '_lo']; if (lo && !g.lo && (isl || hi)) { g.lo = 1; const m = g.m0 = mat('o'); for (const k in lo) { if (refl) { const o = g.loM = new THREE.Mesh(lo[k], m); o.layers.set(1); o.receiveShadow = true; g.add(o); } if (cast) { const o = new THREE.Mesh(lo[k], shadowMat); g.loS = o; o.castShadow = true; o.layers.set(2); o.renderOrder = -5; g.add(o); } } }
    if (hi && !g.hi) { g.hi = []; for (const k in hi) { const m = k !== 'glass' && g.m0 ? g.m0 : mat(k), o = new THREE.Mesh(hi[k], m); if (k !== 'glass') g.m0 = m; o.receiveShadow = true; o.castShadow = cast && !g.lo && k !== 'glass'; if (refl && !g.lo) o.layers.enable(1); if (k === 'glass') o.renderOrder = 5; g.add(o); g.hi.push(o); } }
  };
  g.emis = (c, k) => { (st.e ||= new THREE.Color).copy(c).multiplyScalar(k); for (const m of mats) m.u.uEmis.value.copy(st.e); }; g.self = v => { st.self = v; for (const m of mats) m.u.uSelf.value = v; }; g.gl = v => { st.gl = v; for (const m of mats) m.u.uGl.value = v; };
  fill(); if (!g.hi) (WAIT[name] ||= []).push(fill); return g;
}
export const add = (p, name, x = 0, y = 0, z = 0, ry = 0, s = 1, opt) => { const g = toy(name, opt); g.position.set(x, y, z); g.rotation.y = ry; g.scale.setScalar(s); p.add(g); return g; };
// soft round light sprites
const GLV = 'attribute vec4 aC; attribute float aS; varying vec4 c; varying vec2 u; uniform float uS; void main(){c=aC;u=position.xy*2.;}';
export function glowMat(frag = 'float k=exp(-r*r*5.)*.9+exp(-r*r*40.)*1.2;') { return new THREE.ShaderMaterial({ transparent: true, depthWrite: false, ...ADD, uniforms: { uC: { value: new THREE.Color(1, 1, 1) }, uK: { value: 1 }, uTime: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){u=position.xy*2.; vec4 c=modelViewMatrix*vec4(0.,0.,0.,1.); float s=length(modelMatrix[0].xyz); gl_Position=projectionMatrix*(c+vec4(position.xy*s,0.,0.));}', fragmentShader: `varying vec2 u; uniform vec3 uC; uniform float uK,uTime; void main(){float r=length(u); if(r>1.)discard; ${frag} gl_FragColor=vec4(uC*k*uK*smoothstep(1.,.7,r),1.);}` }); }
const PG = new THREE.PlaneGeometry(1, 1);
export function glow(size, frag) { const m = new THREE.Mesh(PG, glowMat(frag)); m.scale.setScalar(size); m.renderOrder = 9; m.frustumCulled = false; m.layers.enable(1); m.u = m.material.uniforms; return m; }
