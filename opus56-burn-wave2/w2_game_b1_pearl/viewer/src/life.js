// life.js — everything that swims: the schools, turtles, rays, whales and jellyfish of B1, and the fish of the festival. Real little bodies, moved in the vertex stage
import * as THREE from 'three';
import { mat, U, lc, ok } from './glsl.js';
export const LU = { uPalH: { value: 22 }, tPath: { value: null }, uRing: { value: new THREE.Vector4() }, uPLen: { value: 130 }, uSwim: { value: 0 }, uPal: { value: new THREE.Vector4() }, uPalA: { value: 0 }, uPalT: { value: 0 } };
const HEAD = /* glsl */`
in vec4 _c;in vec2 _m;in vec4 iA,iB,iC;out vec3 vW,vN,vC;out float vAO,vPh,vGl;flat out int vId,vMt;
uniform sampler2D tPath;uniform vec4 uRing,uPal;uniform float uPLen,uSwim,uPalA,uPalT,uPalH;
vec3 rotY(vec3 p,float a){float c=cos(a),s=sin(a);return vec3(p.x*c+p.z*s,p.y,-p.x*s+p.z*c);} // +z turns to (sin a, cos a)
vec3 turn(vec3 p,vec2 pv,float a){float c=cos(a),s=sin(a);vec2 d=p.xz-pv;return vec3(pv.x+c*d.x-s*d.y,p.y,pv.y+s*d.x+c*d.y);}
vec3 bodyWave(vec3 p,float t,float ph,float k){float b=clamp(.45-p.z,0.,1.2);p.x+=sin(p.z*5.2+t*k+ph)*.085*b*b+sin(t*k+ph)*.008;return p;}
`;
const FS = /* glsl */`
in vec3 vW,vN,vC;in float vAO,vPh,vGl;flat in int vId,vMt;
void main(){if(uPick>.5){oC=vec4(idCol(vId+1),1.);return;}if(uMirror>.5&&vW.y<.03)discard;vec4 m0=texelFetch(tMat,ivec2(0,vMt),0),m1=texelFetch(tMat,ivec2(1,vMt),0),m2=texelFetch(tMat,ivec2(2,vMt),0),m3=texelFetch(tMat,ivec2(3,vMt),0);
 vec3 V=normalize(cameraPosition-vW),n=normalize(vN);if(dot(n,V)<0.)n=-n;float nv=sat(dot(n,V)),ns=dot(n,uSun);vec3 c=vC;if(m1.z>0.)c=film(c,m1.z,m1.w,nv,vPh);
 float vis=sunFast(vW,n);float fl=mix(1.,sunFlag(vW,vec3(0.,1.,0.)),.4);
#ifdef JELLY
 vec3 E=irrAt(vW,n)*.9+SUNE*vis*fl*(.35+.35*abs(ns));vec3 o=c*E/PI+c*irrAt(vW,-n)*.35/PI+m3.rgb*.10*(1.+vGl*14.);o+=c*pow(1.-nv,2.5)*irrAt(vW,V)*.5/PI;float al=mix(.42,.92,pow(1.-nv,1.6));oC=vec4(water(o,vW),al);
#else
 vec3 E=irrAt(vW,n)*mix(.7,1.,vAO)+irrAt(vW,-n)*.38+SUNE*vis*fl*(max(0.,ns+.12)/1.12+.30*max(0.,-ns))+clamLight(vW,n,.8);/* small bodies let part of the light through */vec3 o=c*E/PI;float F=fres(nv);o=o*(1.-F*m1.x)+m1.x*(mirrorOf(vW,reflect(-V,n),3.)*F*vAO+sunSpec(n,V,.22)*vis*fl);o+=vGl*(c*1.4+${ok(.86, .06, 60)}*.3)*(.35+.65*pow(1.-nv,2.));oC=vec4(water(o,vW),1.);
#endif
}`;
const END = `gl_Position=projectionMatrix*viewMatrix*vec4(vW,1.);}`;
const COMMONV = `vId=int(iC.w+.5);vMt=int(_m.x+.5)+uKit;vPh=_m.y/65535.*20.-4.+iC.y;vC=_c.rgb*_c.rgb;vAO=normal4.w;`;
// iA place, size | iB heading, pitch, pivot x z | iC turning speed, phase, size in metres, number
const SWIM = kind => HEAD + /* glsl */`in vec4 aNrm;
void main(){vec4 normal4=aNrm;${COMMONV}float t=uTime,ph=iC.y,sz=iC.z;vec3 p=(modelMatrix*vec4(position,1.)).xyz,n=normalize(aNrm.xyz);Rx r=react(vId);float w=wake(r.age),lp=r.age>0.&&r.age<2.2?smoothstep(0.,2.2,r.age):0.;vGl=w*.8;float yaw=iB.x,pit=iB.y;vec3 c=iA.xyz;float a=iC.x*t;
` + (kind === 'fish' ? `vC=pow(vC,vec3(.6));/* paler than in the noon light of B1, so that they do not turn into black specks */p=bodyWave(p,t,ph,6./sqrt(max(sz,.25))+w*8.);c.y+=sin(t*.7+ph)*.05*sz;if(iC.x==0.){c.x+=sin(t*.5+ph)*.10*sz;c.z+=cos(t*.43+ph*1.7)*.10*sz;yaw+=sin(t*.37+ph)*.35;}float q=lp*6.2832;vec2 sd=vec2(cos(yaw),-sin(yaw));c.xz+=(sd*(1.-cos(q))+vec2(sin(yaw),cos(yaw))*sin(q))*.55*min(sz,1.4);yaw+=q;` : kind === 'jelly' ? `float b=.5+.5*sin(t*1.1+ph);float bell=smoothstep(-.9,.3,p.y);float k=pow(b,2.);p.xz*=1.-(.16*k+.12*w)*smoothstep(-.35,.1,p.y);p.y+=.10*k*bell;p.x+=sin(t*.9+p.y*2.+ph)*.10*(1.-bell);p.z+=cos(t*.8+p.y*1.7+ph)*.10*(1.-bell);c.y+=(sin(t*.26+ph)*.35+.10*sin(t*1.1+ph-.8))*iA.w+w*.5*iA.w;` : kind === 'turtle' ? `float o=max(0.,abs(p.x)-.30);p.y+=sin(t*(1.5+w*2.)+ph-o*2.)*o*.75;p.z-=cos(t*(1.5+w*2.)+ph)*o*.25;c.y+=sin(t*.5+ph)*.12*sz;if(iC.x==0.){c.x+=sin(t*.21+ph)*.25*sz;yaw+=sin(t*.16+ph)*.5;}yaw+=lp*6.2832;` : kind === 'manta' ? `float o=abs(p.x);p.y+=sin(t*1.05+ph-o*3.)*o*o*.95;c.y+=sin(t*.35+ph)*.06*sz;yaw+=lp*6.2832;` : `float z=(7.5-p.z)/15.;p.y+=sin(t*.75+ph-z*3.)*z*z*1.5;c.y+=sin(t*.18+ph)*.6;pit+=.22*sin(lp*6.2832);`) + /* glsl */`
 p*=iA.w;float cp=cos(pit),sp=sin(pit);p.yz=vec2(p.y*cp+p.z*sp,p.z*cp-p.y*sp);n.yz=vec2(n.y*cp+n.z*sp,n.z*cp-n.y*sp);p=rotY(p,yaw)+c;n=rotY(n,yaw);p=turn(p,iB.zw,a);n=turn(n,vec2(0.),a);vW=p;vN=n;` + END;
// iA way behind the first, aside, above, size | iC -, phase, size, number
const PARADE = HEAD + /* glsl */`in vec4 aNrm;
vec3 P(float d){if(d<0.||d>uPLen){float a=(d<0.?d:d-uPLen)/uRing.w;return uRing.xyz+vec3(cos(a),0.,sin(a))*uRing.w;}float x=d/uPLen*1023.;int i=int(x);return mix(texelFetch(tPath,ivec2(i,0),0).xyz,texelFetch(tPath,ivec2(min(i+1,1023),0),0).xyz,x-float(i));}
void main(){vec4 normal4=aNrm;${COMMONV}vC=pow(vC,vec3(.52));vGl=0.;float t=uTime,ph=iC.y;Rx r=react(vId);float w=wake(r.age),lp=r.age>0.&&r.age<1.8?smoothstep(0.,1.8,r.age):0.;vec3 p=bodyWave((modelMatrix*vec4(position,1.)).xyz,t,ph,8.+7.*uFest+w*9.),n=normalize(aNrm.xyz);float d=uSwim-iA.x;vec3 c=P(d),f=normalize(P(d+.18)-P(d-.18));vec3 s=normalize(cross(vec3(0.,1.,0.),f)),u=cross(f,s);c+=s*(iA.y+.07*sin(t*1.1+ph))+vec3(0.,iA.z+.06*sin(t*.9+ph*2.),0.);float q=lp*6.2832;c+=(s*(1.-cos(q))+f*sin(q))*.16;vec3 f2=f*cos(q)+s*sin(q),s2=s*cos(q)-f*sin(q);mat3 R=mat3(s2,u,f2);vW=c+R*(p*iA.w);vN=R*n;vGl=.30*uFest+w*.8;` + END;
const PALACE = HEAD + /* glsl */`in vec4 aNrm;
void main(){vec4 normal4=aNrm;${COMMONV}vC=pow(vC,vec3(.52));float t=uTime,ph=iC.y;Rx r=react(vId);float w=wake(r.age);vec3 p=bodyWave((modelMatrix*vec4(position,1.)).xyz,t,ph,3.5+2.5*uFest),n=normalize(aNrm.xyz);float a=uPalA+iA.x;float R=uPal.w+iA.y;vec3 c=uPal.xyz+vec3(cos(a)*R,uPalH+iA.z+sin(t*.4+ph)*.5+w*1.5-uPalT*sin(a),sin(a)*R);p=rotY(p*iA.w,-a);n=rotY(n,-a);vW=c+p;vN=n;vGl=.9*uFest+w;` + END;
function inst(src, A, B, C) { const g = new THREE.InstancedBufferGeometry(); g.index = src.index; for (const k in src.attributes) g.setAttribute(k === 'normal' ? 'aNrm' : k, src.attributes[k]); g.setAttribute('iA', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('iB', new THREE.InstancedBufferAttribute(B, 4)); g.setAttribute('iC', new THREE.InstancedBufferAttribute(C, 4)); g.instanceCount = A.length / 4; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e6); return g; }
// a fish that is only a few pixels long: nine triangles between corners of the real one, so its colours stay right
function tiny(src) {
  const g = src.geometry, P = g.attributes.position, n = P.count, v = new THREE.Vector3(), X = []; for (let i = 0; i < n; i++) X.push(v.fromBufferAttribute(P, i).applyMatrix4(src.matrix).toArray()); const b = new THREE.Box3().setFromPoints(X.map(a => new THREE.Vector3(...a))), z = k => b.min.z + (b.max.z - b.min.z) * k;
  const best = f => { let k = 0, m = -1e9; X.forEach((p, i) => { const s = f(p); if (s > m) { m = s; k = i; } }); return k; }, mid = z(.62), L = b.max.z - b.min.z, w = p => -Math.abs(p[2] - mid) / L * .8 - Math.abs(p[0]) * .0;
  const nose = best(p => p[2]), T = best(p => p[1] / L + w(p)), B = best(p => -p[1] / L + w(p)), R = best(p => p[0] / L * 2 + w(p)), l = best(p => -p[0] / L * 2 + w(p)), q = best(p => -Math.hypot(p[0], p[1], p[2] - z(.22))), u = best(p => p[1] / L - (p[2] - b.min.z) / L * 2), d = best(p => -p[1] / L - (p[2] - b.min.z) / L * 2);
  const o = new THREE.BufferGeometry(); for (const k in g.attributes) o.setAttribute(k, g.attributes[k]); o.setIndex([nose, T, R, nose, R, B, nose, B, l, nose, l, T, q, R, T, q, B, R, q, l, B, q, T, l, q, u, d]); return o;
}
export function swimmers(data, life, kit) {
  const G = new THREE.Group(), S = data.lifeStride, mats = {}; let tris = 0; const list = [];
  for (const [kind, first, n] of data.kinds) {
    const src = kit.get(kind); if (!src) { console.error('no shape for ' + kind); continue; } const ty = kind.startsWith('fish') ? 'fish' : kind.replace('_far', '');
    // the hall and the garden before it, then the wide sea: two draws, so that the mirror and the near pictures need only the first
    const near = [], far = [], small = []; for (let i = first; i < first + n; i++) (Math.hypot(life[i * S], life[i * S + 2] + 6) < 34 ? near : ty === 'fish' && life[i * S + 10] / Math.hypot(life[i * S], life[i * S + 1] - 2, life[i * S + 2] - 6) < .0105 ? small : far).push(i);
    for (const [L, nm, geo] of [[near, 'near', src.geometry], [far, 'far', src.geometry], [small, 'tiny', small.length && tiny(src)]]) { if (!L.length) continue; const A = new Float32Array(L.length * 4), B = A.slice(), C = A.slice(); L.forEach((i, j) => { const o = i * S; A.set([life[o], life[o + 1], life[o + 2], life[o + 3]], j * 4); B.set([life[o + 4], life[o + 5], life[o + 6], life[o + 7]], j * 4); C.set([life[o + 8], life[o + 9], life[o + 10], life[o + 11]], j * 4); }); const m = mats[ty] ??= mat({ vs: SWIM(ty), fs: FS, uniforms: LU, defines: ty === 'jelly' ? { JELLY: 1 } : {}, opts: { side: THREE.DoubleSide, transparent: ty === 'jelly', depthWrite: ty !== 'jelly' } }); const o = new THREE.Mesh(inst(geo, A, B, C), m); o.matrixAutoUpdate = false; o.matrix.copy(src.matrix); o.matrixWorldNeedsUpdate = true; o.frustumCulled = false; o.name = `swim_${kind}_${nm}`; if (ty === 'jelly') o.renderOrder = 6; G.add(o); tris += L.length * geo.index.count / 3; list.push(o); }
  }
  return { group: G, tris, list };
}
export function parade(data, kit, idsA, idsB, rnd) {
  const G = new THREE.Group(), P = data.parade.pts, t = new Float32Array(1024 * 4); P.forEach((p, i) => t.set([...p, 1], i * 4)); const T = new THREE.DataTexture(t, 1024, 1, THREE.RGBAFormat, THREE.FloatType); T.needsUpdate = true; LU.tPath.value = T; LU.uPLen.value = data.parade.len; LU.uRing.value.set(...data.ring); LU.uPal.value.set(...data.palace.slice(0, 4)); LU.uPalT.value = data.palace[4] || 0;
  const COL = ['gold', 'silver', 'coral', 'silver', 'gold', 'coral', 'silver']; const mk = (ids, far, vs, place) => { const by = new Map(); ids.forEach((id, i) => { const k = `fish${[0, 2, 0, 3, 1, 2][i % 6]}_${COL[(i * 3 + (i / 7 | 0)) % 7]}${far ? '_far' : ''}`; (by.get(k) || by.set(k, []).get(k)).push([id, i]); }); const m = mat({ vs, fs: FS, uniforms: LU, opts: { side: THREE.DoubleSide } }); let tr = 0; for (const [k, L] of by) { const src = kit.get(k), A = new Float32Array(L.length * 4), B = A.slice(), C = A.slice(); L.forEach(([id, i], j) => { A.set(place(i), j * 4); C.set([0, rnd() * 6.28, A[j * 4 + 3], id], j * 4); }); const o = new THREE.Mesh(inst(src.geometry, A, B, C), m); o.matrixAutoUpdate = false; o.matrix.copy(src.matrix); o.matrixWorldNeedsUpdate = true; o.frustumCulled = false; o.name = 'swim_' + (far ? 'palace_' : 'parade_') + k; G.add(o); tr += L.length * src.geometry.index.count / 3; } return tr; };
  const circ = 2 * Math.PI * data.ring[3]; let tris = mk(idsA, false, PARADE, i => { const a = rnd() * 6.283, r = Math.sqrt(rnd()); return [i / idsA.length * circ, Math.cos(a) * r * .46, Math.sin(a) * r * .34, .14 + .09 * rnd()]; }); tris += mk(idsB, true, PALACE, i => [i / idsB.length * 6.2832 + (rnd() - .5) * .04, (rnd() - .5) * 3.4, (rnd() - .5) * 2.8, 1.1 + .8 * rnd()]);
  return { group: G, tris };
}
// where a fish of the festival swims (the same curve as in the picture; used by the test for walls)
export function paradeAt(data, d) { const L = data.parade.len, R = data.ring; if (d < 0 || d > L) { const a = (d < 0 ? d : d - L) / R[3]; return [R[0] + Math.cos(a) * R[3], R[1], R[2] + Math.sin(a) * R[3]]; } const x = d / L * 1023, i = Math.min(1022, x | 0), f = x - i, a = data.parade.pts[i], b = data.parade.pts[i + 1]; return a.map((v, k) => v + (b[k] - v) * f); }
