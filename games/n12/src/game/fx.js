import * as THREE from 'three';
import { G } from './mats.js';
import { rnd, TAU, sin, cos, exp, random, PI } from './util.js';
class Pool {
  constructor(n, frag, add) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.L = new Float32Array(n); this.M = new Float32Array(n); this.S = new Float32Array(n); this.g = new Float32Array(n); this.k = new Float32Array(n); this.live = 0; this.w = new Uint8Array(n);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', this.ap = new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aC', this.ac = new THREE.BufferAttribute(this.c, 4)); g.setAttribute('aS', this.as = new THREE.BufferAttribute(this.s, 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...G, uPx: { value: 800 } }, vertexShader: `attribute vec4 aC; attribute float aS; varying vec4 c; uniform float uPx; void main(){c=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aS*uPx/max(-m.z,.1); if(aS<=0.)gl_Position=vec4(9.,9.,9.,1.);}`, fragmentShader: frag })); this.m.frustumCulled = false; this.m.renderOrder = add ? 10 : 8;
  }
  add(x, y, z, vx, vy, vz, r, g, b, size, life, grav = 0, drag = .5, wet = 0) { const i = this.i = (this.i + 1) % this.n, a = i * 3; this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.v[a] = vx; this.v[a + 1] = vy; this.v[a + 2] = vz; this.c[i * 4] = r; this.c[i * 4 + 1] = g; this.c[i * 4 + 2] = b; this.S[i] = size; this.L[i] = this.M[i] = life; this.g[i] = grav; this.k[i] = drag; this.w[i] = wet; }
  tick(dt, tw) {
    const { p, v, c, s, L, M, S, g, k, w } = this; let live = 0; for (let i = 0; i < this.n; i++) { if (L[i] <= 0) { s[i] = 0; continue; } live++; L[i] -= dt; const a = i * 3, d = exp(-k[i] * dt); v[a] *= d; v[a + 1] = v[a + 1] * d - g[i] * dt; v[a + 2] *= d; p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt; if (w[i] && p[a + 1] < 0) L[i] = 0; const q = L[i] / M[i]; c[i * 4 + 3] = tw ? Math.min(1, q * 2.2) * (.6 + .4 * sin(L[i] * 17 + i)) : Math.min(1, q * 2.5) * .85; s[i] = S[i] * (tw ? Math.min(1, (1 - q) * 9 + .2) * (.35 + .65 * q) : 1); }
    this.m.visible = live > 0 || this.live > 0; this.live = live; if (this.m.visible) this.ap.needsUpdate = this.ac.needsUpdate = this.as.needsUpdate = true;
  }
}
export class Fx {
  constructor(scene) {
    this.sp = new Pool(2600, 'varying vec4 c; void main(){vec2 u=gl_PointCoord*2.-1.; float r=length(u); if(r>1.)discard; float k=exp(-r*r*7.)*1.5+pow(max(0.,1.-abs(u.x)*9.*(.3+r)),2.)*(1.-r)*.8+pow(max(0.,1.-abs(u.y)*9.*(.3+r)),2.)*(1.-r)*.8; gl_FragColor=vec4(c.rgb*k*c.a,1.);}', true);
    this.wt = new Pool(900, 'varying vec4 c; uniform vec3 uTwi; uniform float uLit; void main(){vec2 u=gl_PointCoord*2.-1.; float r=dot(u,u); if(r>1.)discard; float rim=smoothstep(.2,1.,r); vec2 h=u-vec2(-.35,-.4); vec3 k=mix(vec3(.72,.93,1.),vec3(1.),rim)+exp(-dot(h,h)*14.)*1.2; k*=mix(uTwi*2.4,vec3(1.),uLit); gl_FragColor=vec4(k+c.rgb,(.35+.55*rim)*c.a);}', false); scene.add(this.sp.m, this.wt.m); this.q = [];
  }
  px(v) { this.sp.m.material.uniforms.uPx.value = v; this.wt.m.material.uniforms.uPx.value = v; }
  spark(x, y, z, c, n = 1, sp = 1, size = .16, life = .9, up = .6, grav = .4) { for (let i = 0; i < n; i++) { const a = rnd(TAU), e = rnd(-.3, 1), q = sp * rnd(.3, 1); this.sp.add(x, y, z, cos(a) * q, e * q + up * sp * .6, sin(a) * q, c.r * 1.3 + .12, c.g * 1.3 + .12, c.b * 1.3 + .12, size * rnd(.5, 1.25), life * rnd(.6, 1.3), grav, 1.4); } }
  drop(x, y, z, vx, vy, vz, s = 1, c = null) { this.wt.add(x, y, z, vx, vy, vz, c ? c.r * .4 : 0, c ? c.g * .4 : 0, c ? c.b * .4 : 0, rnd(.03, .10) * s, rnd(.6, 1.2), 6.5, .2, 1); }
  splash(x, z, k = 1, c = null) { for (let i = 0; i < 16 * k; i++) { const a = rnd(TAU), r = rnd(.1, .4) * k; this.drop(x + cos(a) * r, .05, z + sin(a) * r, cos(a) * rnd(.4, 1.5) * k, rnd(1.2, 3.2) * (.6 + .4 * k), sin(a) * rnd(.4, 1.5) * k, 1, c); } }
  bloom(x, y, z, c, c2, R = 5) { const n = 130; for (let i = 0; i < n; i++) { const e = Math.acos(1 - 2 * (i + .5) / n), a = i * 2.39996, r = R * (i % 3 ? 1 : .55) * rnd(.93, 1.05), q = i % 3 ? c : c2; this.sp.add(x, y, z, sin(e) * cos(a) * r, cos(e) * r, sin(e) * sin(a) * r, q.r * 1.5 + .1, q.g * 1.5 + .1, q.b * 1.5 + .1, rnd(.55, .9), rnd(1.5, 2.4), .55, 1.25); } }
  tick(dt) { this.sp.tick(dt, 1); this.wt.tick(dt, 0); }
}
