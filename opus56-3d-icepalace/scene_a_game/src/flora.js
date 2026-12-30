// 草花: 春の地図（R=雪どけ）を頂点で読み、雪がとけた所から芽が出て咲く。1輪ずつの計算はしない
import * as T from 'three';
import { mat, shadowMat, U, FL, rng, sm, cl } from './gl.js';
import { O } from './color.js';
import { bloomGeo } from './blooms.js';
import { SPOTS, POOL, LPOOL, chanD, ell } from './spots.js';
import { slope } from './ground.js';
const VS = (UV, man) => UV + /* glsl */`in vec3 aC;in vec2 aU;in vec4 aH,aX,iP,iQ;${man ? 'in vec4 iO;' : ''}out vec3 vP,vN,vC;out vec2 vK,vU;out float vG;uniform vec4 uHer;uniform vec3 uSite;
float bk(float x){float q=x-1.;return 1.+2.2*q*q*q+1.2*q*q;}
void main(){/* iP=(x,向き,z,大きさ) iQ=(種,場所,水に浮く,遅れ) */vec2 b2=iP.xz;vec4 gm=textureLod(uGm,guv(b2),0.);float fl=textureLod(uFH,fuv(b2),0.).r;
${man ? 'float g=iO.x,op_=iO.y;vG=iO.z;' : 'float th=.46+.34*iQ.w,g=smoothstep(th,th+.24,iQ.z>.5?gm.g:gm.r);if(iQ.y>.5)g*=smoothstep(iQ.w*.6,iQ.w*.6+.4,uSite[int(iQ.y)-1]);float op_=g;vG=0.;'}
 if(g<=.001){gl_Position=vec4(0.,0.,2.,1.);return;}
 float s=iP.w*smoothstep(.30,.95,length(cameraPosition-vec3(b2.x,fl+.2,b2.y))),stem=clamp(bk(clamp(g*1.45,0.,1.)),0.,1.2),h1=fract(iQ.x*13.7),h2=fract(iQ.x*29.3),h3=fract(iQ.x*47.9),open=clamp(bk(clamp((op_-.45)*1.9,0.,1.)),0.,1.15)*${man ? '1.' : 'mix(.62,1.10,sqrt(h1))'};vU=aU;vec3 p=position,n=normal;
 float ss=mix(.3,1.,min(stem,1.)),op=clamp(open,0.,1.),bud=0.;if(aH.w>.5){vec3 q=p-aH.xyz;float bs=mix(.30,1.,smoothstep(.04,.60,g)),L=length(q)+1e-6,al=dot(q,aX.xyz),t=clamp(L/aX.w,0.,1.);vec3 pr=q-aX.xyz*al;float rr=length(pr);vec3 pd=pr/max(rr,1e-6);float pf=aX.w*.56*pow(t,.62)*pow(1.-t*.985,.72),rc=aH.w<1.5?mix(pf,rr*.30,.22):min(rr*.35,pf*.7),lc=sqrt(max(L*L-rc*rc,0.))*mix(.80,1.,t),e=op*op*(3.-2.*op);float R=mix(rc,rr,e)*mix(1.,max(open,1.),e),A=mix(lc,al,pow(e,1.4));q=(pd*R+aX.xyz*A)*bs;n=normalize(mix(pd+aX.xyz*(t-.45)*1.4,n,smoothstep(.15,.75,op)));bud=(1.-e)*step(aH.w,1.5)*smoothstep(.75,.05,t);p=aH.xyz*vec3(ss,stem,ss)+q;}else p*=vec3(ss,stem,ss);
 float c=cos(iP.y),d=sin(iP.y);p=vec3(c*p.x+d*p.z,p.y,-d*p.x+c*p.z)*s;n=vec3(c*n.x+d*n.z,n.y,-d*n.x+c*n.z);vec3 b=vec3(b2.x,iQ.z>.5?iQ.z-1.+.002*sin(uTime*1.1+b2.x*6.):fl-.022-.004,b2.y);float h=p.y;
 if(iQ.z<.5){vec2 w=(vec2(h2,h3)-.5)*.30+vec2(sin(uTime*1.3+b.x*5.+b.z*3.),cos(uTime*1.05+b.x*3.-b.z*4.))*.05+vec2(sin(uTime*2.9+b.x*17.),cos(uTime*3.3+b.z*15.))*.012;
  {/* ドレスの裾: 触れた草花は外へしなう */vec2 q=b2-uHer.xy;float r=length(q),in_=uHer.z+.05-r;float k=smoothstep(-.20,.04,in_);if(in_>0.)p.y*=mix(1.,.22,smoothstep(.0,.10,in_));h=p.y;p.xz+=normalize(q+1e-4)*k*h*.9;}p.xz+=w*h*(1.+h*1.6);}
 vP=b+p;vN=n;vC=aC*mix(.88,1.12,fract(iQ.x*7.7));vC=max(mix(vC,vC.yzx*.3+vC*.7,(iQ.x-.5)*.35),vec3(.004));vC=mix(vC,vec3(.16,.30,.09),bud*.75);vK=vec2(h/(.10*s),aH.w);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);if(iQ.z>.5){vK.x=1.;vec4 c_=projectionMatrix*viewMatrix*vec4(vP+normalize(cameraPosition-vP)*.068,1.);gl_Position.z=c_.z/c_.w*gl_Position.w;}}`;
const FS = UV => UV + /* glsl */`in vec3 vP,vN,vC;in vec2 vK,vU;in float vG;void main(){vec3 v=normalize(cameraPosition-vP),n=normalize(vN+vec3(0.,1e-4,0.));if(dot(n,v)<0.)n=-n;float pet=step(.5,vK.y)*step(vK.y,1.5),t=vU.x*2.-1.;vec3 vc=clamp(vC,vec3(.003),vec3(1.));vc=mix(vc,pow(vc,vec3(1.35))*.92,pet*smoothstep(.42,.0,vU.y)*.7);vc*=1.+mix(.10*cos(t*31.)*smoothstep(.10,.02,fwidth(vU.x)),.06*cos(t*37.+2.*sin(vU.y*5.))*smoothstep(.07,.02,fwidth(vU.x)),pet);
 float ao=mix(.42,1.,smoothstep(0.,.75,vK.x));vec3 E=warm(texture(uFLm,fuv(vP.xz)).rgb)*(.80+.35*n.y),sl=sunLight(vP,3.);float nl=dot(n,uSun);vec3 c=vc*(E*pow(vec3(ao),vec3(1.,.75,1.1))*1.15+sl*(sat(nl)*.95+.10)*ao+lamps(vP,vec3(0.,1.,0.))*.8);c+=vc*sqrt(vc)*(sl*sat(-nl*.9+.25)*mix(.60,1.10,pet)+E*mix(.20,.36,pet))*ao;c+=vc*E*pow(1.-sat(dot(n,v)),3.)*pet*.35;
 c+=(vc*.9+vec3(.55,.36,.14))*vG*(pet*.9+.15)*(.7+.3*sin(uTime*2.6+vP.x*9.))*1.5;oC=vec4(c,1.);}`;
export const instGeo = (g, n, names) => { const o = {}; for (const [k, s] of names) { o[k] = new T.InstancedBufferAttribute(new Float32Array(n * s), s); g.setAttribute(k, o[k]); } g.instanceCount = 0; return o; };
export function buildFlora(G) {
  const UV = G.ground.UV, F = { group: new T.Group(), site: { value: new T.Vector3() }, pts: [], count: 0, lilies: 0 }, R = rng(4242), u = { uHer: U.uHer, uSite: F.site };
  const m = mat({ side: T.DoubleSide, uniforms: u, vs: VS(UV, 0), fs: FS(UV) }), mb = mat({ side: T.DoubleSide, uniforms: u, vs: VS(UV, 1), fs: FS(UV) }); F.mb = mb;
  const T_ = [['snowdrop', 1.75], ['crocusV', 1.9], ['anemone', 1.75], ['aconite', 1.8], ['scilla', 1.6], ['crocusW', 1.85], ['crocusY', 1.8], ['narcissus', 1.55], ['tulip', 1.75], ['grass', 1.55], ['clover', 2.1], ['lilyP', 1.55], ['lilyW', 1.45]], L = T_.map(() => []);
  /* 植える場所: 花の種類は塊で決め、道や水の中はあける */
  const grid = new Map(), key = (x, z) => Math.floor(x / .2) * 1000 + Math.floor(z / .2), far = (x, z, r) => { const n = Math.ceil(r / .2); for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) for (const q of grid.get(key(x + a * .2, z + b * .2)) || []) if (Math.hypot(q[0] - x, q[1] - z) < r) return false; return true; };
  const wet = (x, z) => { let d = 9; for (let k = 0; k < 4; k++) d = Math.min(d, chanD(x, z, k)); return d < .23 || ell(x, z, POOL) < 1.10 || ell(x, z, LPOOL) < 1.10; };
  const solid = (x, z) => G.room.pilB.some(p => Math.hypot(p.x - x, p.z - z) < p.r * 1.2 + .06);
  for (let t = 0; t < 60000; t++) { const x = -4.7 + R() * 9.5, z = -6.4 + R() * 13, cl_ = Math.sin(x * 1.5 + 1.3 * Math.sin(z * 1.2)) + Math.cos(z * 1.7 + 1.1 * Math.sin(x * 1.4)), near = SPOTS.some(s => Math.hypot(x - s.x, z - s.z) < s.R * 1.9); if (solid(x, z) || wet(x, z)) continue; let site = 0; SPOTS.forEach((s, k) => { const d = s.n == 'unicorn' ? Math.max(Math.abs(x - s.x) / 1.32, Math.abs(z - s.z) / .84) : Math.hypot(x - s.x, z - s.z) / (s.R + .10); if (d < 1) site = k + 1; }); if (site == 1) continue; if (site == 3 && Math.hypot(x - .22, z + 3.6) < .20) continue;
    const den = near ? .8 : .36 + .30 * Math.sin(x * .9 + 2) * Math.cos(z * .8), fl = R() < den * .62, r = fl ? .13 + .08 * R() : .060 + .040 * R(); if (!far(x, z, r)) continue; let k; if (fl) { const c = (Math.floor((cl_ + 2) * 2.2) + (R() < .24 ? 1 + (R() * 7 | 0) : 0)) % 9; k = c; } else k = R() < .72 ? 9 : 10; const cap = k < 9 ? 70 : k == 9 ? 2300 : 380; if (L[k].length >= cap) continue; const s = T_[k][1] * (.78 + .44 * R()); L[k].push([x, R() * 6.283, z, s, R(), site, 0, R()]); const h = key(x, z); (grid.get(h) || grid.set(h, []).get(h)).push([x, z]); if (k < 9) F.pts.push([x, z, R() * .34 + .46, site]); }
  /* 睡蓮: 池の上 */
  const lp = (P, n, k0, r0) => { for (let i = 0, t = 0; i < n && t < 400; t++) { const a = R() * 6.283, q = Math.sqrt(R()) * r0, x = P[0] + Math.cos(a) * q * P[2], z = P[1] + Math.sin(a) * q * P[3]; if ([...L[11], ...L[12]].some(o => Math.hypot(o[0] - x, o[2] - z) < .40)) continue; const k = 11 + (i + k0) % 2; L[k].push([x, R() * 6.283, z, T_[k][1] * (.8 + .35 * R()), R(), P === LPOOL ? 1 : 0, 1 + slope(x, z) + .003, R() * .8]); i++; } }; lp(LPOOL, 4, 0, .72); lp(POOL, 6, 1, .80); F.lily = [...L[11], ...L[12]].map(o => [o[0], o[2], o[5]]);
  T_.forEach(([n], k) => { const g = bloomGeo(n, k == 9 ? .4 : k > 10 ? .45 : k == 10 ? .25 : k == 4 ? .3 : .45), I = instGeo(g, L[k].length, [['iP', 4], ['iQ', 4]]); L[k].forEach((q, i) => { I.iP.array.set(q.slice(0, 4), i * 4); I.iQ.array.set(q.slice(4), i * 4); }); g.instanceCount = L[k].length; const me = new T.Mesh(g, m); me.frustumCulled = false; me.name = 'flora_' + n; F.group.add(me); });
  F.tris = F.group.children.reduce((a, c) => a + c.geometry.index.count / 3 * c.geometry.instanceCount, 0);
  F.step = () => { let c = 0; const A = G.ground.R, s = [1, F.site.value.x, F.site.value.y, F.site.value.z]; for (const p of F.pts) if (s[p[3]] > .5 && A[G.ground.cell(p[0], p[1])] > p[2] + .12) c++; F.count = c; };
  return F;
}
