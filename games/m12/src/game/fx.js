import * as THREE from 'three';
import { G } from './mats.js';
import { rnd, TAU, sin, cos, exp, random } from './util.js';
class Pool {
  constructor(n, frag, add) {
    this.n = n; this.i = 0; this.p = new Float32Array(n * 3); this.v = new Float32Array(n * 3); this.c = new Float32Array(n * 4); this.s = new Float32Array(n); this.L = new Float32Array(n); this.M = new Float32Array(n); this.S = new Float32Array(n); this.g = new Float32Array(n); this.k = new Float32Array(n); this.fl = new Float32Array(n).fill(-99); this.live = 0;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', this.ap = new THREE.BufferAttribute(this.p, 3)); g.setAttribute('aC', this.ac = new THREE.BufferAttribute(this.c, 4)); g.setAttribute('aS', this.as = new THREE.BufferAttribute(this.s, 1));
    this.m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: add, depthWrite: !add, blending: add ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { ...G, uPx: { value: 800 } }, vertexShader: `attribute vec4 aC; attribute float aS; varying vec4 c; uniform float uPx; void main(){c=aC; vec4 m=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*m; gl_PointSize=aS*uPx/max(-m.z,.1); if(aS<=0.)gl_Position=vec4(9.,9.,9.,1.);}`, fragmentShader: frag })); this.m.frustumCulled = false; this.m.renderOrder = add ? 10 : 0;
  }
  add(x, y, z, vx, vy, vz, r, g, b, size, life, grav = 0, drag = .5, floor = -99) { const i = this.i = (this.i + 1) % this.n, a = i * 3; this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.v[a] = vx; this.v[a + 1] = vy; this.v[a + 2] = vz; this.c[i * 4] = r; this.c[i * 4 + 1] = g; this.c[i * 4 + 2] = b; this.S[i] = size; this.L[i] = this.M[i] = life; this.g[i] = grav; this.k[i] = drag; this.fl[i] = floor; }
  tick(dt, tw) {
    const { p, v, c, s, L, M, S, g, k, fl } = this; let live = 0; for (let i = 0; i < this.n; i++) { if (L[i] <= 0) { s[i] = 0; continue; } live++; L[i] -= dt; const a = i * 3, d = exp(-k[i] * dt); v[a] *= d; v[a + 1] = v[a + 1] * d - g[i] * dt; v[a + 2] *= d; p[a] += v[a] * dt; p[a + 1] += v[a + 1] * dt; p[a + 2] += v[a + 2] * dt; if (p[a + 1] < fl[i]) { p[a + 1] = fl[i]; v[a] *= .4; v[a + 1] *= -.2; v[a + 2] *= .4; } const q = L[i] / M[i]; c[i * 4 + 3] = tw ? Math.min(1, q * 2.2) * (.6 + .4 * sin(L[i] * 17 + i)) : 1; s[i] = S[i] * (tw ? Math.min(1, (1 - q) * 9) * (.35 + .65 * q) : Math.min(1, q * 3)); }
    this.m.visible = live > 0 || this.live > 0; this.live = live; if (this.m.visible) this.ap.needsUpdate = this.ac.needsUpdate = this.as.needsUpdate = true;
  }
}
export class Fx {
  constructor(scene) {
    this.sp = new Pool(1400, 'varying vec4 c; void main(){vec2 u=gl_PointCoord*2.-1.; float r=length(u); if(r>1.)discard; float k=exp(-r*r*7.)*1.5+pow(max(0.,1.-abs(u.x)*9.*(.3+r)),2.)*(1.-r)*.8+pow(max(0.,1.-abs(u.y)*9.*(.3+r)),2.)*(1.-r)*.8; gl_FragColor=vec4(c.rgb*k*c.a,1.);}', true);
    this.gr = new Pool(1800, 'varying vec4 c; uniform vec3 uTwi; uniform float uLit,uTau,uChord; void main(){vec2 u=gl_PointCoord*2.-1.; float r=dot(u,u); if(r>1.)discard; vec3 n=vec3(u.x,-u.y,sqrt(1.-r)); float l=1.55+.95*max(dot(n,normalize(vec3(-.5,.8,.4))),0.); vec3 k=c.rgb*l; float q=dot(k,vec3(.2126,.7152,.0722)),lt=uTau<0.?uLit:max(uLit,smoothstep(0.,1.5,uTau-uChord)); gl_FragColor=vec4(mix(mix(vec3(q),k,.74)*uTwi*mix(vec3(.80,.92,1.34),vec3(1.40,1.10,1.02),smoothstep(.04,.6,q)),k*.8,lt),1.);}', false); scene.add(this.sp.m, this.gr.m);
  }
  px(v) { this.sp.m.material.uniforms.uPx.value = v; this.gr.m.material.uniforms.uPx.value = v; }
  spark(x, y, z, c, n = 1, sp = 1, size = .16, life = .9, up = .6, grav = .4) { for (let i = 0; i < n; i++) { const a = rnd(TAU), e = rnd(-.3, 1), q = sp * rnd(.3, 1); this.sp.add(x, y, z, cos(a) * q, e * q + up * sp * .6, sin(a) * q, c.r * 1.3 + .12, c.g * 1.3 + .12, c.b * 1.3 + .12, size * rnd(.5, 1.25), life * rnd(.6, 1.3), grav, 1.4); } }
  grain(x, y, z, vx, vy, vz, damp, floor) { const k = rnd(.8, 1.1), a = damp; this.gr.add(x, y, z, vx, vy, vz, (.88 - .20 * a) * k, (.66 - .20 * a) * k, (.42 - .16 * a) * k, .014 + .040 * random() * random(), rnd(.35, .8), 7, .6, floor); }
  tick(dt) { this.sp.tick(dt, 1); this.gr.tick(dt, 0); }
}
