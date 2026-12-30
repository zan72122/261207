// 小さな粒：砂ぼこり・水しぶき・落ち葉・花びら・鳥。CPU で動かし、板1枚ずつで描く
import { gl, Program, vao } from '../gl.js'; import { COMMON, LIGHTING, col } from '../glsl.js'; import { W } from '../world.js';
export const K = { dust: 0, drop: 1, leaf: 2, petal: 3, bird: 4, sand: 5 };
const VS = COMMON + `layout(location=0) in vec4 aP;layout(location=1) in vec4 aK;out vec2 vQ;out vec3 vP,vN;flat out vec4 vK;
vec3 qr(vec4 q,vec3 v){vec3 t=2.0*cross(q.xyz,v);return v+q.w*t+cross(q.xyz,t);}
void main(){int v=gl_VertexID;vec2 q=vec2(float(v&1)*2.0-1.0,float((v>>1)&1)*2.0-1.0);vQ=q;vK=aK;int k=int(aK.x);vec3 V=normalize(eye.xyz-aP.xyz),r=normalize(cross(vec3(0.0,1.0,0.0),V)),u=cross(V,r);vec3 o;vN=V;
 if(k==2||k==3){float a=aK.y;vec3 ax=normalize(vec3(sin(a*1.7),0.8,cos(a*2.3)));vec4 Q=vec4(ax*sin(a*1.5),cos(a*1.5));o=qr(Q,vec3(q.x*0.5,abs(q.x)*0.12,q.y));vN=qr(Q,vec3(0.0,1.0,0.0));}
 else if(k==4){float a=aK.y,f=sin(a*9.0)*0.75;vec3 F=vec3(sin(aK.w),0.0,cos(aK.w)),R=vec3(F.z,0.0,-F.x);o=R*q.x*cos(f)+vec3(0.0,1.0,0.0)*(abs(q.x)*sin(f))+F*(q.y*0.42-abs(q.x)*0.25);vN=vec3(0.0,1.0,0.0);}
 else if(k==1)o=r*q.x*0.50+u*q.y*1.15;
 else o=r*q.x+u*q.y;
 vP=aP.xyz+o*aP.w;gl_Position=VP*vec4(vP,1.0);}`;
const FS = COMMON + LIGHTING + `in vec2 vQ;in vec3 vP,vN;flat in vec4 vK;out vec4 o;const vec3 DU=${col(0.80, 0.075, 72)},LF=${col(0.60, 0.100, 118)},LD=${col(0.68, 0.085, 75)},PT=${col(0.93, 0.045, 10)},BD=${col(0.90, 0.02, 80)},WA=${col(0.80, 0.045, 215)};
void main(){int k=int(vK.x);float r=length(vQ),a=1.0;vec3 c=DU,N=normalize(vN);if(!gl_FrontFacing)N=-N;
 if(k==0){float n=tnm(vQ*1.3+vK.y*9.0).x;a=smoothstep(1.0,0.1,r+(n-0.5)*0.7)*vK.z*0.42;}
 else if(k==5){a=smoothstep(1.0,0.5,r)*vK.z;c=DU*0.95;}
 else if(k==1){a=smoothstep(1.0,0.72,r)*vK.z*(0.22+0.50*smoothstep(0.35,0.95,r));vec3 n=normalize(vec3(vQ,1.0));vec3 q=WA*(AU.rgb*0.7+KC.rgb*0.4)*(0.5+0.7*n.y);float hl=pow(max(0.0,1.0-length(vQ-vec2(-0.25,0.45))*1.9),2.0);q+=KC.rgb*hl*1.2;a=max(a,hl*vK.z);o=vec4(fin(q,vP)*a,a);return;}
 else if(k==2){vec2 q=vQ;a=step(abs(q.x),1.0-q.y*q.y);c=mix(LF,LD,vK.w);}
 else if(k==3){a=step(length(vQ*vec2(1.0,0.9)),1.0);c=mix(PT,PT*vec3(1.0,0.86,0.88),smoothstep(0.0,1.0,vQ.y));}
 else if(k==4){float x=abs(vQ.x),w=0.55*(1.0-x)*(1.0-x*0.3)+0.10;a=step(abs(vQ.y+0.1*x),max(w,(1.0-smoothstep(0.08,0.14,x))*0.95));c=BD*mix(1.0,0.75,x);}
 if(a<0.01)discard;float sh=k==0||k==5?1.0:shStat(vP,vec3(0.0,1.0,0.0));vec3 l=c*(ambient(k==0?vec3(0.0,1.0,0.0):N,1.0)+KC.rgb*mix(1.0,sh,KD.w)*(k==0?0.45:0.25+0.6*abs(dot(N,KD.xyz)))+LAMPC*lampAt(vP.xz)*0.12);a*=k>1&&k<5?min(1.0,vK.z*2.0):1.0;o=vec4(fin(l,vP)*a,a);}`;
export class Parts {
  constructor(tx, cap = 1400) { this.tx = tx; this.cap = cap; this.p = []; this.pr = new Program('parts', VS, FS); this.b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferData(gl.ARRAY_BUFFER, cap * 32, gl.DYNAMIC_DRAW); this.d = new Float32Array(cap * 8); this.va = vao([{ loc: 0, buf: this.b, size: 4, stride: 32, div: 1 }, { loc: 1, buf: this.b, size: 4, stride: 32, off: 16, div: 1 }]); }
  add(k, x, y, z, o = {}) { if (this.p.length >= this.cap) return null; const q = { k, x, y, z, vx: 0, vy: 0, vz: 0, s: 0.05, g: 0, d: 0.5, t: 0, T: 2, a: Math.random() * 40, w: 1, c: Math.random(), grow: 0, ...o }; this.p.push(q); return q; }
  step(dt, wind) { const P = this.p; let n = 0; for (const q of P) { q.t += dt; if (q.t > q.T) continue; if (q.t > 0) { if (q.f) q.f(q, dt); q.vy -= q.g * dt; const e = Math.exp(-q.d * dt), wx = wind[0] * q.w, wz = wind[1] * q.w; q.vx = wx + (q.vx - wx) * e; q.vz = wz + (q.vz - wz) * e; if (q.k === 2 || q.k === 3) q.vy = -0.55 + (q.vy + 0.55) * e; else if (q.k !== 1) q.vy *= e; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += dt * (q.k === 4 ? 1 : 1.6); if (q.k !== 0 && q.k !== 4) { const h = Math.max(W.H(q.x, q.z), W.pool) + 0.02; if (q.y < h) { q.y = h; if (q.k === 1 || q.k === 5) { if (q.hit) q.hit(q); continue; } q.vx = q.vz = q.vy = 0; q.w = 0; q.a -= dt * 1.6; } } } P[n++] = q; } P.length = n; }
  draw(cam) { const P = this.p; if (!P.length) return; const e = cam.eye; for (const q of P) q.q = (q.x - e[0]) ** 2 + (q.y - e[1]) ** 2 + (q.z - e[2]) ** 2; P.sort((a, b) => b.q - a.q); let n = 0; for (const q of P) { if (q.t < 0) continue; const u = q.t / q.T; this.d.set([q.x, q.y, q.z, q.s * (1 + q.grow * u), q.k, q.a, Math.min(1, u * 8) * (1 - u) ** (q.k === 0 ? 1.5 : 0.6), q.k === 4 ? Math.atan2(q.vx, q.vz) : q.c], n * 8); n++; } if (!n) return; gl.bindBuffer(gl.ARRAY_BUFFER, this.b); gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.d.subarray(0, n * 8)); this.pr.use(this.tx); gl.enable(gl.BLEND); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE); gl.depthMask(false); gl.disable(gl.CULL_FACE); gl.bindVertexArray(this.va); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, n); gl.depthMask(true); gl.disable(gl.BLEND); }
}
