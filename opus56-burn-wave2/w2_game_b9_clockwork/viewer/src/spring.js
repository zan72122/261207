// spring.js — 大ぜんまい。帯の長さを保った渦巻きの解（元作品 zones/z2/spring.cpp の Coils）を数段ぶん解き、巻き具合で滑らかにつなぐ
import * as THREE from 'three';
import { mat } from './shade.js'; import { LIT_F, ID_F } from './world.js';
const RA = .55, RB = 5.2, FY = -.80, H = .078, Q = .116, TB = 5.2, PI = Math.PI, L = .42 * PI * (RB * RB - RA * RA) / Q;
class Coils {
  shape(ni, no) { this.Ni = ni; this.N = ni + TB + no; this.No = no; this.P = Q + 2 / TB * (RB - RA - H - Q * this.N); }
  r(n) { const r0 = RA + H / 2; if (n < this.Ni) return r0 + Q * n; const a = r0 + Q * this.Ni, u = (n - this.Ni) / TB, br = u => Q * TB * u + (this.P - Q) * TB * (u / 2 - Math.sin(2 * PI * u) / (4 * PI)); return u < 1 ? a + br(u) : a + br(1) + Q * (n - this.Ni - TB); }
  len(K = 700) { let a = 0; const d = this.N / K; for (let i = 0; i < K; i++) a += this.r((i + .5) * d) * d; return a * 2 * PI; }
  balance(ni) { let a = 0, b = (RB - RA) / Q; for (let i = 0; i < 34; i++) { const m = (a + b) / 2; this.shape(ni, m); if (this.P < Q || this.len() > L) b = m; else a = m; } this.shape(ni, (a + b) / 2); return this; }
}
export function makeSpring() {
  const full = (() => { let a = .5, b = (RB - RA) / Q, c = new Coils(); for (let i = 0; i < 26; i++) { const m = (a + b) / 2; c.balance(m); if (c.No < .6) b = m; else a = m; } return c.balance((a + b) / 2).Ni; })(), KEYS = 4, NS = 2200, pr = [[H * .5, FY + .04, 1, 0, .1], [H * .5, -.13, 1, 0, .85], [H * .30, -.055, .7, .7, .045], [0, -.045, 0, 1, .02], [-H * .30, -.055, -.7, .7, .045], [-H * .5, -.13, -1, 0, .85], [-H * .5, FY + .04, -1, 0, .1]], K = pr.length;
  const tab = []; for (let k = 0; k < KEYS; k++) { const c = new Coils().balance(.6 + (full - .6) * k / (KEYS - 1)), cum = [0], M = 6000, d = c.N / M; for (let i = 0; i < M; i++) cum.push(cum[i] + c.r((i + .5) * d) * d); const T = []; let j = 0; for (let i = 0; i <= NS; i++) { const s = cum[M] * i / NS; while (j < M - 1 && cum[j + 1] < s) j++; const t = (j + (s - cum[j]) / Math.max(1e-9, cum[j + 1] - cum[j])) * d, r = c.r(t); T.push([r, t, Math.max(.02, (t + 1 <= c.N ? c.r(t + 1) - H / 2 : RB + .02) - r - H / 2), Math.max(.02, r - H / 2 - (t >= 1 ? c.r(t - 1) + H / 2 : RA - .05))]); } tab.push(T); }
  // 帯の断面 K 点 ＋ 底板 2 点（帯と帯のすき間をふさぐ底。すき間の幅が分かるので、奥まった暗さが出せる）
  const KK = K + 2, n = (NS + 1) * KK, kr = new Float32Array(n * 4), ka = new Float32Array(n * 4), kg = new Float32Array(n * 4), pf = new Float32Array(n * 4), at = new Float32Array(n * 2), ix = []; for (let i = 0; i <= NS; i++) for (let k = 0; k < KK; k++) { const o = i * KK + k, fl = k >= K, side = fl ? 2 : pr[k][2] < -.1 ? 3 : 2; for (let q = 0; q < 4; q++) { kr[o * 4 + q] = tab[q][i][0]; ka[o * 4 + q] = tab[q][i][1]; kg[o * 4 + q] = tab[q][i][side]; } pf.set(fl ? [H * .5, FY + .045, 0, 1] : pr[k].slice(0, 4), o * 4); at[o * 2] = i / NS; at[o * 2 + 1] = fl ? 2 + (k - K) : pr[k][4]; if (i < NS && k < KK - 1 && k !== K - 1) ix.push(o, o + KK, o + KK + 1, o, o + KK + 1, o + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('aKr', new THREE.BufferAttribute(kr, 4)); g.setAttribute('aKa', new THREE.BufferAttribute(ka, 4)); g.setAttribute('aKg', new THREE.BufferAttribute(kg, 4)); g.setAttribute('aPf', new THREE.BufferAttribute(pf, 4)); g.setAttribute('aAt', new THREE.BufferAttribute(at, 2)); g.setIndex(ix);
  const u = { uW: { value: .1 }, uSpin: { value: 0 }, uJig: { value: 0 }, uGlow: { value: 0 } };
  const VS = `in vec4 aKr,aKa,aKg,aPf;in vec2 aAt;uniform float uW,uSpin,uJig;out vec3 vP,vN;out vec2 vA;out vec3 vG;
float pick(vec4 k,float w){float x=clamp(w,0.,1.)*3.;return x<1.?mix(k.x,k.y,x):x<2.?mix(k.y,k.z,x-1.):mix(k.z,k.w,x-2.);}
void main(){float r=pick(aKr,uW),t=pick(aKa,uW);r+=sin(t*6.2831853*2.-uTime*9.)*uJig*.05*smoothstep(.55,1.6,r)*smoothstep(5.2,4.4,r);float a=1.15-6.2831853*t+uSpin;vec2 e=vec2(cos(a),sin(a));float gp=pick(aKg,uW);vG=vec3(gp,t,r);vec2 p=e*(r+aPf.x+(aAt.y>2.5?gp:0.));vec3 q=vec3(p.x,p.y,aPf.y);vP=vec3(-14.6,4.7,-28.)+q;vN=normalize(vec3(e*aPf.z,aPf.w));vA=aAt;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`;
  const FS = LIT_F + `in vec3 vP,vN,vG;in vec2 vA;uniform float uGlow;vec3 lab(float L,float C,float h){h=radians(h);vec3 k=vec3(L,C*cos(h),C*sin(h));vec3 l=vec3(k.x+.3963377774*k.y+.2158037573*k.z,k.x-.1055613458*k.y-.0638541728*k.z,k.x-.0894841775*k.y-1.291485548*k.z);l=l*l*l;return max(vec3(dot(l,vec3(4.0767416621,-3.3077115913,.2309699292)),dot(l,vec3(-1.2684380046,2.6097574011,-.3413193965)),dot(l,vec3(-.0041960863,-.7034186147,1.7076147010))),vec3(0.));}
// 渦の井戸の中の光：日差しは帯と帯のすき間を斜めに抜けるので、半径方向へどれだけ流れるかだけで影が決まる
const float WD=.755;
float well(float x,float g,float slope,float dep){float t=x+slope*dep,s=.012+dep*.03;return smoothstep(-s,s,t)*smoothstep(-s,s,g-t);}
vec3 floorAt(vec2 e,float r,float x,float g,vec3 v,float sh,float turn){float sl=dot(uSunDir.xy,e)/max(uSunDir.z,.12);float lit=well(x,g,sl,WD)*sh;float an=atan(e.y,e.x)*.15915;float o=.5*(g-x)/sqrt((g-x)*(g-x)+WD*WD)+.5*x/sqrt(x*x+WD*WD);
 vec4 b1=texture(uTexN,vec2(r*.23+an,an*2.+.2)),f1=texture(uTexN,vec2(r*1.9+an*.6,an*.35)),f2=texture(uTexN,vec2(r*6.3+an*1.4,an*.8+.4));
 vec3 c=lab(.72,.098,64.)*(.86+.34*b1.r);float fresh=max(exp(-x*2.4),.55*exp(-(g-x)*4.));float w=clamp((.10+.95*fresh)*(.16+.95*smoothstep(.42,.72,f1.g)*(.5+.9*smoothstep(.40,.70,f2.r))),0.,1.);c=mix(c,lab(.965,.050,86.),w*.85);
 float bd=smoothstep(.62,.74,texture(uTexN,vec2(r*.86+an,.61)).g);c=mix(c,lab(.42,.055,52.),bd*.55*(1.-.5*fresh));
 // 帯の下の縁から垂れた油
 if(e.y<-.2){float qx=e.x*r;float d1=texture(uTexN,vec2(qx*.83+floor(turn)*.37,.83)).r,d2=texture(uTexN,vec2(qx*2.9,floor(turn)*.21)).g;float st=smoothstep(.66,.70,d1*.55+d2*.55)*smoothstep(.62*d2+.10,.0,x);c*=1.-.72*st;float d=-e.y*r-4.30+.16*e.x*r/4.;c*=mix(vec3(1.),vec3(.16,.12,.10),smoothstep(0.,.06,d));}
 c*=.80;vec3 rf=reflect(-v,vec3(0.,0.,1.));return c*(ambient(vec3(0.,.35,.94))*(o*1.05+.05)+uSunE*(.3183*uSunDir.z*lit+.030*o*min(1.,g*1.6)*sh))+c*envRad(rf,.45)*.30*o;}
void main(){vec3 n=normalize(vN),v=normalize(uCam-vP);if(dot(n,v)<0.)n=-n;float x=vA.x,gap=vG.x;vec3 a=x<.22?mix(lab(.72,.085,74.),lab(.52,.088,38.),smoothstep(.02,.20,x)):x<.44?mix(lab(.52,.088,38.),lab(.39,.062,22.),smoothstep(.24,.44,x)):mix(lab(.39,.062,22.),lab(.40,.070,262.),smoothstep(.46,.72,x));a*=1.02;
 float dep=clamp(-28.045-vP.z,0.,WD);vec2 q=vP.xy-vec2(-14.6,4.7);float r=length(q);vec2 e=q/max(r,.01);vec3 c;float sh=sunStatic(vP+vec3(0.,0.,.12+dep),vec3(0.,0.,1.));
 if(vA.y>1.5)c=floorAt(e,r,(vA.y-2.)*gap,gap,v,sh,vG.y);
 else{float rub=smoothstep(.10,.03,vA.y);float sd=sign(dot(n.xy,e));float sl=dot(uSunDir.xy,e)/max(uSunDir.z,.12)*sd;
  // 帯の面は奥を映す鏡：見返りの光線が、底板に届くか、向かいの帯に当たるか
  vec3 rr=reflect(-v,n);float go=max(.02,dot(rr.xy,e)*sd),dn=max(.02,-rr.z);float hd=dep+gap*dn/go;vec3 L;float xr=clamp((WD-dep)*go/dn,0.,gap);
  vec3 F=floorAt(e,r+sd*xr,sd>0.?xr:gap-xr,gap,v,sh,vG.y);float od=max(0.,gap-sl*0.);vec3 sky=ambient(vec3(0.,.3,.95));float opn=.5*gap/sqrt(gap*gap+dep*dep*1.4+.0001);
  if(rr.z>0.){L=envRad(rr,.22);}else{float wall=smoothstep(WD*.80,WD*.45,hd);vec3 W=a*(F*.75+sky*.22*opn+uSunE*.045*well(.02,gap,sl,hd*.6)*sh);L=mix(F,W,wall);}
  float lit=well(.004,gap,sl,dep)*sh*max(0.,sl>0.?1.:0.);float nl=max(0.,dot(n,uSunDir));
  float br=.92+.16*texture(uTexN,vec2(vG.y*2.6,vP.z*3.)).r+.10*texture(uTexN,vec2(vG.y*.7,vP.z*19.)).g;c=a*br*(L*.86+sky*(.10+.55*opn)+uSunE*nl*lit*.23);
  vec3 h=normalize(v+uSunDir);c+=a*uSunE*lit*pow(max(0.,dot(n,h)),40.)*.5;
  if(rub>0.){vec3 al=lab(.86,.03,85.);vec3 k=pbr(al,.16,1.,n,v,sky*.8,sh);c=mix(c,k*.80,rub*.85);}}
 c+=(c*1.2+vec3(.35,.22,.08))*uGlow;c+=ringLight(vP,c);put(c,vP);}`;
  const m = new THREE.Mesh(g, mat({ vs: VS, fs: FS, uniforms: u, side: THREE.DoubleSide })); m.frustumCulled = true; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(-14.6, 4.7, -28.4), 5.4); m.renderOrder = 1;
  const depth = mat({ vs: VS, fs: `void main(){outC=vec4(1.);}`, uniforms: u, side: THREE.DoubleSide }); u.uSemI = { value: 0 }; const id = mat({ vs: VS, fs: ID_F + `in vec3 vP;uniform float uSemI;void main(){outC=idOut(int(uSemI)+1,vP);}`, uniforms: u, side: THREE.DoubleSide }); return { mesh: m, u, main: m.material, depth, id };
}
