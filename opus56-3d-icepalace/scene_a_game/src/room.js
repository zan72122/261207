// 閉じた広間: 焼き込んだ環境光を頂点に持つ雪の壁・氷の柱・氷のアーケード・氷れんがの大窓
import * as T from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mat, shadowMat, U, sm } from './gl.js';
import { ICE } from './ice.js';
import { O } from './color.js';
export const PIL = [];
export function buildRoom(pk) {
  const R = { group: new T.Group(), shadow: [], glow: { value: 0 }, wins: [], hit: { uWH: { value: new T.Vector4(0, 0, 0, 0) } } };
  /* 壁の明るさは頂点で決める（画素では、凹凸・朝日・きらめきだけ）。冬=青い影。春=朝日の照り返しが、床の花と若草から天井へ昇っていく */
  const VS = /* glsl */`in vec4 aL;out vec3 vP,vN,vE;out float vA;void main(){vP=position;vN=normal;vec4 L=aL*aL;float ao=L.a,l=lum(L.rgb),y=max(position.y,0.);vec3 n=normal;
 vec3 w=aoTint(L.rgb,ao)*vec3(.94,1.01,1.03);w+=${O(.72, .085, 218)}*(1.-ao)*lum(w)*.10+${O(.52, .10, 245)}*sq(1.-ao)*.16;                  /* 奥まった雪の、透けた青 */
 float k=smoothstep(0.,2.8,uWarm*8.4-y)*(.35+.65*uWarm),g=.5+.5*sin(position.x*1.1+position.z*.9+1.3*sin(position.z*.7-position.x*.4));
 vec3 s=${O(.960, .028, 60)}*pow(l,.46)*1.04+mix(${O(.92, .070, 128)},${O(.90, .060, 8)},sat(g*.75+y*.20))*(.60-.38*n.y)*exp(-y*.075)*.44+${O(.94, .078, 78)}*sq(.5+.5*dot(n,vec3(.80,.55,.24)))*.34;
 s*=mix(${O(.82, .062, 352)},vec3(1.),ao*(.40+.60*ao));vE=mix(w,s,k);vA=ao;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
  const wall = mat({ uniforms: R.hit, vs: VS, fs: /* glsl */`uniform vec4 uWH;in vec3 vP,vN,vE;in float vA;void main(){
 vec3 gn=normalize(vN),v=cameraPosition-vP;float d=length(v);v/=d;if(dot(gn,v)<0.)gn=-gn;
 vec4 a=n3(vP*.55),b=n3(vP*vec3(2.6,4.1,2.6)+a.xyz*.5);vec3 dn=(a.xyz-.5)*.20+(b.xyz-.5)*.34*smoothstep(16.,4.,d);
 if(d<6.)dn+=(textureLod(uN3,vP*vec3(9.,15.,9.),log2(max(d*.6,1.))).xyz-.5)*.38*smoothstep(6.,1.2,d);                     /* 近くだけ、細かい粒 */
 vec3 n=normalize(gn+dn-gn*dot(gn,dn));vec3 E=vE*(1.+1.15*dot(n-gn,normalize(vec3(.72,.62,-.30))));
 vec3 alb=mix(mix(${O(.900, .042, 245)},${O(.955, .018, 300)},.25+.5*a.y),${O(.972, .012, 48)},uWarm*.85);alb=mix(alb,${O(.972, .010, 250)},.45*sat(gn.y+.1)*(1.-uWarm*.7));alb*=.95+.10*b.w;
 vec3 sl=sunLight(vP+gn*.02,3.);vec3 cc=alb*(E+sl*sat(dot(n+gn,uSun)*.43+.15)+lamps(vP,n)*.8);
 float h=length(vP-uWH.xyz);cc+=${O(.86, .11, 78)}*uWH.w*exp(-h*h*5.)*(.5+b.x);
 if(d<7.){vec3 q=vP*70.,i=floor(q),z=hash33(i);if(z.x>.972){vec3 m=normalize(gn+(z-.5)*1.5);float s=pow(sat(dot(m,normalize(v+uSun))),90.)+.35*pow(sat(dot(m,normalize(v+vec3(0.,.4,-.9)))),60.);cc+=(sl*3.+E*2.2)*s*smoothstep(.34,.10,length(fract(q)-.5))*smoothstep(7.,2.,d);}}
 cc+=rimW(n,v)*.10*vA;oC=vec4(cc,1.);}` });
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
  /* 右の窓の間の柱: 柱と繰形の間の深いすき間（底まで光が届かず黒い）を、吹きこんだ雪で浅い溝にする */
  const wR = R.group.children.find(c => c.name == 'wRight').geometry;
  { const P = wR.attributes.position.array, N = wR.attributes.normal, L = wR.attributes.aL.array, F = [], bow = y => y < 1.55 ? 0 : 3.35 - Math.sqrt(3.35 ** 2 - (y - 1.55) ** 2); for (let i = 0; i < P.length; i += 3) if (P[i] < 5.215 && P[i + 1] < 3.3 && Math.abs(P[i + 2] - .06) < .5) F.push(i / 3);
    for (let i = 0; i < P.length / 3; i++) { const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], u = Math.abs(z - .06), k = 1 - sm(2.0, 3.1, y); if (k <= 0 || x < 5.075 || x > 5.48 || u < .19 || u > .42 + bow(y)) continue; const t = [0, 0, 0, 0]; let w = 1e-9; for (const j of F) { if (P[j * 3] > 5.2) continue; const e = Math.exp(-(((P[j * 3 + 1] - y) * .4) ** 2 + (P[j * 3 + 2] - z) ** 2) / .02); w += e; for (let c = 0; c < 4; c++) t[c] += L[j * 4 + c] * e; } if (x > 5.235) { P[i * 3] += (5.235 - x) * k; N.setXYZ(i, N.getX(i) * (1 - k) - k, N.getY(i) * (1 - k), N.getZ(i) * (1 - k)); } const g = 1 - .18 * sm(5.075, 5.235, x); for (let c = 0; c < 4; c++) L[i * 4 + c] += Math.max(0, t[c] / w * g - L[i * 4 + c]) * k; } }
  /* 礎石: 奥の柱の台と同じ形（角石の上に、丸みのある笠石）。その上に、柱へ吹き寄せた雪。明るさは、いちばん近い壁の点から写す */
  { const P = wR.attributes.position.array, Lw = wR.attributes.aL.array, near = [], p = [], n = [], l = [], ix = []; for (let i = 0; i < P.length / 3; i++) if (P[i * 3 + 1] < 1.1 && P[i * 3 + 1] > .22 && P[i * 3] < 5.6 && Lw[i * 4 + 3] > .6) near.push(i);
    const lit = (x, y, z, k) => { const t = [0, 0, 0, 0]; let w = 1e-9; for (const j of near) { const e = Math.exp(-((P[j * 3] - x) ** 2 * .5 + ((P[j * 3 + 1] - y - .3) * .5) ** 2 + (P[j * 3 + 2] - z) ** 2) / .03); w += e; for (let c = 0; c < 4; c++) t[c] += Lw[j * 4 + c] * e; } for (let c = 0; c < 4; c++) l.push(Math.min(1.5, t[c] / w * k * (k > 1 ? [1.05, .99, 1, 1][c] : 1))); };
    const nz = (x, z) => Math.sin(x * 9.1 + z * 6.3) * .5 + Math.sin(z * 15.7 - x * 8.3 + 1.7) * .3 + Math.sin(z * 31.1 + x * 21.7) * .2;
    for (const [z0, z1, zc] of [[-6.2, -4.93, -5.94], [-.90, 1.03, .06], [5.14, 6.6, 6.06]]) {
      for (const [y0, y1, d, e, r] of [[-.12, .36, 4.80, 0, .022], [.355, .445, 4.845, .045, .040]]) { const g = new RoundedBoxGeometry(5.80 - d, y1 - y0, z1 - z0 - 2 * e, 4, r), a = g.attributes.position.array, b = g.attributes.normal.array; for (let i = 0; i < a.length; i += 3) { const x = a[i] + (5.80 + d) / 2, y = a[i + 1] + (y0 + y1) / 2, z = a[i + 2] + (z0 + z1) / 2, w = nz(x + y, z) * .003; ix.push(p.length / 3); p.push(x - w, y, z + w); n.push(b[i], b[i + 1], b[i + 2]); lit(x, y, z, b[i + 1] > .5 ? 1.18 : .90 + .10 * sm(.05, .30, y)); } }
      /* 吹き寄せの雪: 柱までの近さで高さが決まる */ const a0 = 4.852, b0 = z0 + .052, b1 = z1 - .052, A = 26, B = Math.round((b1 - b0) / .034), at = p.length / 3, box = (x, z, hx, x0) => Math.hypot(Math.max(x0 - x, 0), Math.max(Math.abs(z - zc) - hx, 0));
      const H = (x, z) => { const D = Math.min(box(x, z, .145, 4.985), box(x, z, .275, 5.045), box(x, z, .745, 5.15)), e = Math.min(x - a0, z - b0, b1 - z), t = sm(-.004, .055, e); return .436 + t * (.024 + .003 * nz(x, z) + (.105 + .030 * nz(x * .2, z * .5)) * Math.exp(-D / .085)) - (1 - t) * .012; };
      for (let j = 0; j <= B; j++) for (let i = 0; i <= A; i++) { const x = a0 + (5.72 - a0) * (i / A) ** 1.35, z = b0 + (b1 - b0) * j / B, h = .012; let nx = (H(x - h, z) - H(x + h, z)) / (2 * h), nz_ = (H(x, z - h) - H(x, z + h)) / (2 * h); const q = Math.hypot(nx, 1, nz_); p.push(x, H(x, z), z); n.push(nx / q, 1 / q, nz_ / q); lit(x, .45, z, 1.22); if (i < A && j < B) { const k = at + j * (A + 1) + i; ix.push(k, k + A + 1, k + 1, k + 1, k + A + 1, k + A + 2); } } }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(n, 3)); g.setAttribute('aL', new T.Float32BufferAttribute(l, 4)); g.setIndex(ix); const m = new T.Mesh(g, wall); m.name = 'plinth'; m.frustumCulled = false; R.group.add(m); }
  const aM = iceM(0), arc = add('arcade', aM), pil = add('pillars', iceM(1)); aM.side = T.FrontSide;
  const wn = mat({ uniforms: { uWarmW: { value: 0 }, uTap: { value: new T.Vector4(0, 0, -9, -1) } }, vs: `in vec4 aW;out vec3 vP,vN;out vec4 vW;void main(){vP=position;vN=normal;vW=aW;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, fs: /* glsl */`uniform vec4 uTap;in vec3 vP,vN;in vec4 vW;void main(){vec3 n=normalize(vN),v=normalize(cameraPosition-vP);float w=floor(vW.w+.02);bool sd=w<1.5;vec2 q=sd?vP.zy:vP.xy,pv=(sd?v.zy:v.xy)*.10;
 vec4 a=n3(vec3((q-pv)*vec2(.9,1.6)+vW.x*7.3,vW.x)),b=n3(vec3((q-pv*.6)*vec2(5.,8.),vW.x*3.)),c=n3(vec3(q*.21,.4));
 /* 外の光: 下は雪明かり、上は空の青、太陽の近くはあたたかい。春は金色の朝もや（奥と手前の窓は、その上に春の空）になる */
 float s=sat(dot(-v,uSun)),y=vP.y+(c.x-.5)*1.4,u=smoothstep(.0,3.9,y);vec3 L=mix(mix(${O(.955, .020, 208)},${O(.88, .060, 242)},u)*(1.95-.45*u),mix(${O(.955, .082, 88)},sd?${O(.925, .078, 60)}:${O(.925, .052, 226)},sd?u:smoothstep(.7,2.7,y))*(2.20-.25*u),uWarm*.9);
 L*=sd?1.:w<2.5?1.05:.62+.26*uWarm;L+=${O(.89, .105, 72)}*(sd?1.:.35)*(.42*s*s*s+1.25*pow(s,18.))*(1.+.5*uWarm);
 /* れんが1つずつの厚み: 厚いほど青く沈む。上の縁は光を受け、下の縁は影になる */
 float th=fract(vW.x*7.13+.17),e=max(abs(vW.y),abs(vW.z)),rim=smoothstep(.78,1.,e),bub=smoothstep(.62,.85,b.x*.5+a.y*.55),tp=smoothstep(.62,.95,vW.z)*(1.-smoothstep(.97,1.,e));
 vec3 ab=mix(exp(-(.06+.45*th+.45*a.x+.60*rim)*vec3(.48,.16,.08)),mix(vec3(1.),vec3(1.,.94,.84),.35*th+.55*rim),uWarm*.85);
 vec3 cc=L*ab*(.72+.52*a.x-.16*th)*(1.-.22*rim)*(1.+.16*tp-.14*smoothstep(-.55,-.98,vW.z));cc+=L*bub*.20;cc+=L*pow(1.-sat(dot(n,v)),2.)*.22;
 float d=length(vP-uTap.xyz),t=uTime-uTap.w;if(uTap.w>0.&&t<3.)cc+=${O(.90, .10, 80)}*exp(-sq((d-t*2.2)*2.4))*exp(-t*1.3)*2.2;oC=vec4(cc,1.);}` });
  { const g = pk.geo('windows', { a: 'aW' }); const s = new T.Mesh(g, wn); s.name = 'windows'; s.frustumCulled = false; R.group.add(s); R.win = s; R.winU = wn.uniforms; }
  for (const s of [pil, arc]) { const m = new T.Mesh(s.geometry, shadowMat(`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, {}, 1)); m.frustumCulled = false; R.shadow.push(m); }
  for (const n of ['caps', 'capsF']) { const m = new T.Mesh(R.group.children.find(c => c.name == n).geometry, shadowMat(`void main(){gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`, {}, 0)); m.frustumCulled = false; R.shadow.push(m); }
  R.pil = pil; R.arc = arc; { const b = arc.geometry.boundingBox; R.arcB = { x: b.max.x - .12, z0: b.min.z, z1: b.max.z, y1: b.max.y, box: b }; }
  /* 窓に当たったか: 壁の面の座標と、窓の格子の位置で調べる */ { const P = R.win.geometry.attributes.position.array, g = { x: new Set(), z: new Set() }; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; if (x > 5.3) g.x.add(Math.round(z * 4) + '_' + Math.round(y * 4)); else g.z.add(Math.sign(z) + '_' + Math.round(x * 4) + '_' + Math.round(y * 4)); } R.winHit = (x, y, z, w) => w == 'x' ? g.x.has(Math.round(z * 4) + '_' + Math.round(y * 4)) : w == 'z' ? g.z.has(Math.sign(z) + '_' + Math.round(x * 4) + '_' + Math.round(y * 4)) : false; }
  /* 柱の位置: 歩く時の当たりと、タップの判定に使う */
  { const p = pil.geometry.attributes.position.array, id = pil.geometry.attributes.aId.array, B = {}; for (let i = 0; i < id.length; i++) { const b = B[id[i] | 0] ||= [9, -9, 9, -9, 0, 0]; const x = p[i * 3], z = p[i * 3 + 2]; if (p[i * 3 + 1] < 1.8) { b[0] = Math.min(b[0], x); b[1] = Math.max(b[1], x); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], z); } } for (const k in B) { const b = B[k]; PIL.push({ id: +k, x: (b[0] + b[1]) / 2, z: (b[2] + b[3]) / 2, r: Math.max(b[1] - b[0], b[3] - b[2]) / 2 }); } R.pilB = PIL; }
  return R;
}
