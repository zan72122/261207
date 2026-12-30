// 閉じた広間: 焼き込んだ環境光を頂点に持つ雪の壁・氷の柱・氷のアーケード・氷れんがの大窓
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mat, shadowMat, U } from './gl.js';
import { ICE } from './ice.js';
import { O } from './color.js';
export const PIL = [];
export function buildRoom(pk) {
  const R = { group: new T.Group(), shadow: [], glow: { value: 0 }, wins: [], hit: { uWH: { value: new T.Vector4(0, 0, 0, 0) } } };
  const VS = `in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=aL*aL;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const wall = mat({ uniforms: R.hit, vs: VS, fs: /* glsl */`uniform vec4 uWH;in vec3 vP,vN;in vec4 vL;void main(){
 vec3 gn=normalize(vN),v=cameraPosition-vP;float d=length(v);v/=d;if(dot(gn,v)<0.)gn=-gn;
 vec4 a=n3(vP*.55),b=n3(vP*vec3(2.6,4.1,2.6)+a.xyz*.5),c=n3(vP*vec3(9.,15.,9.));float f1=smoothstep(16.,4.,d),f2=smoothstep(6.,1.2,d);
 vec3 dn=(b.xyz-.5)*.34*f1+(c.xyz-.5)*.38*f2;vec3 n=normalize(gn+dn-gn*dot(gn,dn));
 float ao=vL.a;vec3 E=aoTint(warm(vL.rgb),ao)*(1.+1.15*dot(n-gn,normalize(vec3(.72,.62,-.30))));
 vec3 alb=mix(${O(.900, .042, 252)},${O(.955, .018, 320)},.25+.5*a.y);alb=mix(alb,${O(.965, .014, 95)},.35*sat(gn.y+.2));alb*=.95+.10*b.w;
 vec3 sl=sunLight(vP+gn*.02,3.);float nl=dot(n,uSun);vec3 cc=alb*(E+sl*sat(nl*.85+.15)+lamps(vP,n)*.8);
 cc+=${O(.72, .085, 218)}*sat(1.-ao)*lum(E)*.10;                                                   /* 奥まった雪の、透けた青 */
 float h=length(vP-uWH.xyz);cc+=${O(.86, .11, 78)}*uWH.w*exp(-h*h*5.)*(.5+b.x);
 {vec3 q=vP*70.,i=floor(q),z=hash33(i);if(z.x>.972){vec3 m=normalize(gn+(z-.5)*1.5);float s=pow(sat(dot(m,normalize(v+uSun))),90.)+.35*pow(sat(dot(m,normalize(v+vec3(0.,.4,-.9)))),60.);cc+=(sl*3.+E*2.2)*s*smoothstep(.34,.10,length(fract(q)-.5))*smoothstep(7.,2.,d);}}
 cc+=rimW(n,v)*.10*ao;oC=vec4(cc,1.);}` });
  const iceV = `in vec4 aL;in float aE;out vec3 vP,vN;out vec4 vL;out float vE;void main(){vP=position;vN=normal;vL=aL*aL;vE=aE;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const iceM = (kind) => mat({ uniforms: { uGlow: R.glow, ...R.hit }, vs: iceV, fs: (kind ? '\n#define WOB .30\n#define BLUR .40\n#define MILK .40\n' : '\n#define WOB .6\n#define BLUR .22\n#define MILK .24\n') + ICE + /* glsl */`uniform vec4 uWH;in vec3 vP,vN;in vec4 vL;in float vE;void main(){
 vec3 gn=normalize(vN),v=cameraPosition-vP;float d=length(v);v/=d;vec4 a=n3(vP*vec3(1.7,.55,1.7)),b=n3(vP*vec3(7.,2.3,7.));float f=smoothstep(9.,2.,d);
 vec3 n=normalize(gn+(a.xyz-.5)*.16+(b.xyz-.5)*.22*f);float ao=vL.a;vec3 E=aoTint(warm(vL.rgb),ao);
 float fr=smoothstep(.52,.80,b.x*.40+a.y*.62)*.42+smoothstep(.55,.0,vP.y+(b.y-.5)*.3)*.60;                         /* 根元と所々に霜 */
 ${kind ? 'float th=.40+.34*a.x,cv=smoothstep(.10,.9,length(fwidth(gn))*5./max(d,1.))*.55;' : 'float th=.16+.12*a.x,cv=max(0.,vE-.62)*1.3;fr*=.7;'}
 vec3 c=iceShade(vP,vP*vec3(.62,.30,.62),n,gn,v,E,ao,th,sat(fr),cv,0.);vec3 sl=sunLight(vP+gn*.02,3.);c+=sl*sat(dot(n,uSun))*.28*(.4+fr);c+=lamps(vP,n)*.25;
 ${kind ? '/* 表面を伝った水のすじと、のこぎりの跡 */vec4 w=n3(vec3(vP.x*4.3,vP.y*.21,vP.z*4.3)),w2=n3(vec3(vP.xz*.9,vP.y*3.7).xzy);c+=(E*.34+sl*.12)*smoothstep(.030,.0,abs(w.y-.5))*smoothstep(.40,.75,a.y)*f;c*=1.-.10*smoothstep(.045,.0,abs(w.x-.46))*f;c+=E*.10*smoothstep(.62,.80,w2.z)*f;' : ''}
 float h=length(vP-uWH.xyz);c+=${O(.86, .11, 78)}*uWH.w*exp(-h*h*3.)*(.6+b.x)*1.4;oC=vec4(c,1.);}` });
  const X = { l: 'aL', e: 'aE', a: 'aId' }, add = (n, m, mir) => { const g = pk.geo(n, X); if (!g.attributes.aE && m !== wall) g.setAttribute('aE', new T.BufferAttribute(new Float32Array(g.attributes.position.count), 1)); if (n == 'arcade') { /* 面の向きを持たせてあるので裏も描く */ } g.computeBoundingSphere(); g.computeBoundingBox(); const s = new T.Mesh(g, m); s.name = n; R.group.add(s); s.matrixAutoUpdate = false; return s; };
  for (const n of ['wBack', 'wFront', 'wLeft', 'wRight', 'wCeil', 'caps', 'capsF', 'knots', 'knotsF']) add(n, wall);
  /* 天井と側壁は焼き込みを分けたので、境目の明るさがずれる: 同じ点どうしを平均し、差をまわりへなじませる */
  { const M = new Map(), PS = ['wBack', 'wFront', 'wLeft', 'wRight', 'wCeil'].map(n => R.group.children.find(c => c.name == n).geometry); PS.forEach((g, k) => { const p = g.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const h = Math.round(p[i] * 250) + '_' + Math.round(p[i + 1] * 250) + '_' + Math.round(p[i + 2] * 250); (M.get(h) || M.set(h, []).get(h)).push([k, i / 3]); } }); const F = PS.map(g => new Float32Array(g.attributes.position.count * 5)); for (const q of M.values()) { if (q.length < 2 || q.every(e => e[0] == q[0][0])) continue; const a = [0, 0, 0, 0]; for (const [k, i] of q) for (let c = 0; c < 4; c++) a[c] += PS[k].attributes.aL.array[i * 4 + c] / q.length; for (const [k, i] of q) { for (let c = 0; c < 4; c++) F[k][i * 5 + c] = a[c] - PS[k].attributes.aL.array[i * 4 + c]; F[k][i * 5 + 4] = 1; } }
    PS.forEach((g, k) => { const f = F[k], n = f.length / 5, ix = g.index.array, L = g.attributes.aL.array; let A = new Float32Array(n * 4); for (let i = 0; i < n; i++) for (let c = 0; c < 4; c++) A[i * 4 + c] = f[i * 5 + c]; for (let it = 0; it < 26; it++) { const B = new Float32Array(n * 5); for (let t = 0; t < ix.length; t += 3) for (let e = 0; e < 3; e++) { const a = ix[t + e], b = ix[t + (e + 1) % 3]; for (let c = 0; c < 4; c++) { B[a * 5 + c] += A[b * 4 + c]; B[b * 5 + c] += A[a * 4 + c]; } B[a * 5 + 4]++; B[b * 5 + 4]++; } for (let i = 0; i < n; i++) if (!f[i * 5 + 4] && B[i * 5 + 4]) for (let c = 0; c < 4; c++) A[i * 4 + c] = B[i * 5 + c] / B[i * 5 + 4] * .985; } for (let i = 0; i < n * 4; i++) L[i] = Math.max(0, L[i] + A[i]); }); }
  /* 右の柱の礎石: 二段の角石。明るさは、いちばん近い壁の点から写す */
  { const w = R.group.children.find(c => c.name == 'wRight').geometry, P = w.attributes.position.array, Lw = w.attributes.aL.array, near = []; for (let i = 0; i < P.length / 3; i++) if (P[i * 3 + 1] < 1.1 && P[i * 3 + 1] > .22) near.push(i); const p = [], n = [], l = [], ix = []; for (const [z0, z1] of [[-6.2, -4.93], [-.90, 1.03], [5.14, 6.6]]) for (const [y0, y1, d, e] of [[-.1, .30, 4.82, 0], [.26, .43, 4.92, .10], [.40, .50, 4.985, .15]]) { const g = new RoundedBoxGeometry(5.75 - d, y1 - y0, z1 - z0 - 2 * e, 3, .035), a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { const x = a[i] + (5.75 + d) / 2, y = a[i + 1] + (y0 + y1) / 2, z = a[i + 2] + (z0 + z1) / 2; let m = 9, q = near[0]; for (const j of near) { const u = Math.hypot(P[j * 3] - x, (P[j * 3 + 1] - y - .3) * .6, P[j * 3 + 2] - z); if (u < m) { m = u; q = j; } } ix.push(p.length / 3); p.push(x, y, z); n.push(b[i], b[i + 1], b[i + 2]); const k = b[i + 1] > .5 ? 1.12 : 1; for (let c = 0; c < 4; c++) l.push(Math.min(1.5, Lw[q * 4 + c] * k)); } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(l, 4)); g.setIndex(ix); const m = new T.Mesh(g, wall); m.name = 'plinth'; m.frustumCulled = false; R.group.add(m); }
  const aM = iceM(0), arc = add('arcade', aM), pil = add('pillars', iceM(1)); aM.side = T.FrontSide;
  const wn = mat({ uniforms: { uWarmW: { value: 0 }, uTap: { value: new T.Vector4(0, 0, -9, -1) } }, vs: `in vec4 aW;out vec3 vP,vN;out vec4 vW;void main(){vP=position;vN=normal;vW=aW;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fs: /* glsl */`uniform vec4 uTap;in vec3 vP,vN;in vec4 vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float w=floor(vW.w+.02);bool sd=w<1.5;vec2 q=sd?vP.zy:vP.xy;
 vec4 a=n3(vec3(q*vec2(.9,1.6)+vW.x*7.3,vW.x)),b=n3(vec3(q*vec2(5.,8.),vW.x*3.)),c=n3(vec3(q*.21,.4));
 vec3 dir=-v;float s=sat(dot(dir,uSun));vec3 L=sd?${O(.90, .038, 236, 2.1)}*.8+${O(.90, .07, 74, 2.0)}*(.55*s*s*s+1.1*pow(s,14.)):w<2.5?${O(.905, .046, 236, 2.15)}:${O(.86, .046, 250, 1.12)};
 L=mix(L,L*vec3(.93,.84,.74),uWarm*.6);
 float e=max(abs(vW.y),abs(vW.z)),rim=smoothstep(.80,1.,e),bub=smoothstep(.62,.85,b.x*.5+a.y*.55);                   /* れんがの縁と気泡 */
 vec3 cc=L*(.56+.50*a.x+.20*c.x)*mix(vec3(1.),${O(.90, .05, 222)},.35+.35*rim);cc*=1.-.30*rim;cc+=L*bub*.22;cc+=L*pow(1.-sat(dot(n,v)),2.)*.25;
 cc+=envR(vP,reflect(-v,n),.1)*.05;float d=length(vP-uTap.xyz),t=uTime-uTap.w;if(uTap.w>0.&&t<3.)cc+=${O(.90, .10, 80)}*exp(-sq((d-t*2.2)*2.4))*exp(-t*1.3)*2.2;oC=vec4(cc,1.);}` });
  { const g = pk.geo('windows', { a: 'aW' }); const s = new T.Mesh(g, wn); s.name = 'windows'; s.frustumCulled = false; R.group.add(s); R.win = s; R.winU = wn.uniforms; }
  for (const s of [pil, arc]) { const m = new T.Mesh(s.geometry, shadowMat(`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, {}, 1)); m.frustumCulled = false; R.shadow.push(m); }
  for (const n of ['caps', 'capsF']) { const m = new T.Mesh(R.group.children.find(c => c.name == n).geometry, shadowMat(`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, {}, 0)); m.frustumCulled = false; R.shadow.push(m); }
  R.pil = pil; R.arc = arc; { const b = arc.geometry.boundingBox; R.arcB = { x: b.max.x - .12, z0: b.min.z, z1: b.max.z, y1: b.max.y, box: b }; }
  /* 窓に当たったか: 壁の面の座標と、窓の格子の位置で調べる */ { const P = R.win.geometry.attributes.position.array, g = { x: new Set(), z: new Set() }; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x > 5.3) g.x.add(Math.round(z * 4) + '_' + Math.round(y * 4)); else g.z.add(Math.sign(z) + '_' + Math.round(x * 4) + '_' + Math.round(y * 4)); } R.winHit = (x, y, z, w) => w == 'x' ? g.x.has(Math.round(z * 4) + '_' + Math.round(y * 4)) : w == 'z' ? g.z.has(Math.sign(z) + '_' + Math.round(x * 4) + '_' + Math.round(y * 4)) : false; }
  /* 柱の位置: 歩く時の当たりと、タップの判定に使う */
  { const p = pil.geometry.attributes.position.array, id = pil.geometry.attributes.aId.array, B = {}; for (let i = 0; i < id.length; i++) { const b = B[id[i] | 0] ||= [9, -9, 9, -9, 0, 0]; const x = p[i * 3], z = p[i * 3 + 2]; if (p[i * 3 + 1] < 1.8) { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); } } for (const k in B) { const b = B[k]; PIL.push({ id: +k, x: (b[0] + b[1]) / 2, z: (b[2] + b[3]) / 2, r: Math.max(b[1] - b[0], b[3] - b[2]) / 2 }); } R.pilB = PIL; }
  return R;
}
