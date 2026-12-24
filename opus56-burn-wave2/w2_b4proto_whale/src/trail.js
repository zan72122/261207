// trail.js — the star dust the whale leaves behind. A ring buffer: a grain is written once when it is born; its drift, twinkling and slow fading are computed in the vertex shader
import * as THREE from 'three';
import { mat } from './glsl.js';
import { W, POINT_FS, ADD, PICK, big } from './whale.js';
export class Trail {
  constructor(max) {
    this.max = max; this.i = 0; this.n = 0; this.from = 0; this.dirty = 0; this.cap = max; const g = this.g = new THREE.BufferGeometry(); const A = (k, n) => { const a = new THREE.BufferAttribute(new Float32Array(max * n), n); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); return a; }; this.P = A('position', 3); this.B = A('born', 1); this.V = A('vel', 4); this.S = A('sd', 4); this.B.array.fill(-999); g.boundingSphere = big; this.dies = new Float32Array(max).fill(-999);
    // position, born: where and when · vel: first push and life · sd: size, tint, seed, kind (0 grain, 1 star, 2 mist)
    this.mesh = new THREE.Points(g, mat({ vs: /* glsl */`in float born;in vec4 vel,sd;uniform float uPx;out vec4 vC;out float vS;` + PICK + /* glsl */`
void main(){float t=uTime-born,L=vel.w,k=t/L;if(k<0.||k>=1.){gl_Position=vec4(0.,0.,-9.,1.);gl_PointSize=0.;vC=vec4(0.);vS=0.;return;}
 float sd1=sd.z*6.283,mist=step(1.5,sd.w);vec3 p=position+vel.xyz*(1.-exp(-t*1.1))/1.1;float d=1.-exp(-t*.10);
 // the air is never quite still: slow wide eddies carry the dust apart, and it sinks a little like snow
 vec3 e=vec3(sin(p.z*.045+t*.21+sd1),.6*sin(p.x*.050+t*.17+sd1*1.7),cos(p.x*.040-t*.19+sd1*.6));p+=e*d*mix(3.4,2.2,mist);p.y-=t*(.10+.24*sd.z)*(1.-mist)*(.4+.6*k);
 vec4 c=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*c;float star=step(.5,sd.w)*(1.-mist);
 float life=smoothstep(0.,.035,k)*pow(1.-k,1.15);float tw=.5+.5*sin(uTime*(1.4+4.2*sd.z)+sd1*13.);tw=mix(1.,tw*tw*1.7+.12,smoothstep(.02,.45,k)*.85);
 float size=sd.x*mix(1.,mix(.55,1.,1.-k),1.-mist)*(1.+mist*1.1*k);float px=size*uPx/-c.z;float dim=min(1.,px*px/3.2);gl_PointSize=clamp(px,1.8,mix(60.,360.,mist));
 float far=smoothstep(2.,9.,-c.z);float a=mix((2.3+1.7*star)*dim*tw,.024*smoothstep(0.,.12,k),mist)*life*far;vec3 col=pick(sd.y);col=mix(col,vec3(.85,1.,1.1),(1.-mist)*.5*exp(-t*.8));vC=vec4(col,a);vS=mix(star,-1.,mist);
 if(a<.004){gl_Position=vec4(0.,0.,-9.,1.);gl_PointSize=0.;}}`, uniforms: W, fs: POINT_FS.replace('float v=', 'if(vS<-.5){float m=1.-r*r;oC=vec4(vC.rgb*m*m*vC.a,1.);return;}float v='), opts: ADD })); this.mesh.frustumCulled = false; this.mesh.renderOrder = 10; g.setDrawRange(0, 0);
  }
  add(now, x, y, z, vx, vy, vz, life, size, tint, kind) { const i = this.i, k = i * 4, P = this.P.array, V = this.V.array, S = this.S.array; P[i * 3] = x; P[i * 3 + 1] = y; P[i * 3 + 2] = z; this.B.array[i] = now; V[k] = vx; V[k + 1] = vy; V[k + 2] = vz; V[k + 3] = life; S[k] = size; S[k + 1] = tint; S[k + 2] = Math.random(); S[k + 3] = kind; this.dies[i] = now + life; this.i = (i + 1) % this.cap; this.n = Math.max(this.n, i + 1); this.dirty++; }
  flush() { if (!this.dirty) return; const n = Math.min(this.dirty, this.cap), a = (this.i - n + this.cap) % this.cap; for (const b of [this.P, this.B, this.V, this.S]) { const m = b.itemSize; b.clearUpdateRanges(); if (a + n <= this.cap) b.addUpdateRange(a * m, n * m); else { b.addUpdateRange(a * m, (this.cap - a) * m); b.addUpdateRange(0, (a + n - this.cap) * m); } b.needsUpdate = true; } this.dirty = 0; this.g.setDrawRange(0, this.n); }
  alive(now) { let n = 0; for (let i = 0; i < this.n; i++) if (this.dies[i] > now) n++; return n; }
}
