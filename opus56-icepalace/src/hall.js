// 広間: 雪の壁・床・氷レンガの窓（形と光は native/hall.cpp が焼いたもの）
import * as T from 'three';
import { lodIndex, mat, U, halfTex } from './common.js';
import { O } from './color.js';
export const FLOOR = { X0: -6.4, X1: 6.4, Z0: -7.6, Z1: 8.4, W: 320, H: 400 };
export const SINK = .042; // 溶けた所の雪がへこむ深さ
export const SIM = { X0: -4.8, Z0: -6.0, S: 9.6, N: 256 };
// 雪の吹きだまりを寄せる台や柱の足元
const DRIFT = [{ x: .10, z: -3.55, r: .22, w: 1.18, d: .67 }, { x: -2.70, z: -1.45, R: .61 }, { x: 2.70, z: -1.25, R: .49 }, { x: -2.98, z: -4.75, w: .36, d: .36 }, { x: 2.98, z: -4.75, w: .36, d: .36 }];
const SNOW = /* glsl */`
const vec3 SNOWA=${O(.955, .022, 200)},FLOORA=${O(.965, .016, 205)};
const float uRip2=.21;
// 雪面の道具跡（原画の壁の櫛目）。向きが場所ごとに変わる細いさざ波
float chis(vec2 q){vec2 w=vec2(n3(vec3(q*.21,.13)).x,n3(vec3(q*.21,.57)).y)-.5;float a=w.x*3.2+.5;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));vec2 u=R*(q+w*.7);u*=vec2(10.5,23.);u.x+=.5*mod(floor(u.y),2.);vec2 i=floor(u),f=fract(u)-.5;float h=hash1(i+7.);f.y+=f.x*f.x*.9-.1;float k=smoothstep(-.5,.42,f.y)*smoothstep(.5,.36,f.y)*smoothstep(.5,.30,abs(f.x));return k*(.45+.55*h)*smoothstep(.30,.55,n3(vec3(q*.33,.8)).x*.6+n3(vec3(q*.9,.2)).y*.4);}
float rip(vec2 q,float seed){if(seed<.5)return chis(q);float s=seed*17.;vec2 w=vec2(sin(q.x*.83+s+1.3*sin(q.y*.61+s)),sin(q.y*.97-s+1.1*sin(q.x*.71+s*2.)));float w2=sin(q.x*2.7+s*3.+sin(q.y*3.1))*.5+.5;float a=w.x*1.1+w.y*.8+s;vec2 d=vec2(cos(a),sin(a));float ph=(q.x+.35*sin(q.y*1.3+s))*150.*d.x+(q.y+.35*sin(q.x*1.1-s))*150.*d.y+w2*5.;ph=q.x*118.+q.y*62.+22.*sin(q.x*.9+q.y*1.4+s)+15.*sin(q.y*2.3-q.x*1.2+s*2.)+5.*sin(q.x*7.1+q.y*5.3);float m=smoothstep(-.35,.55,w.x*.6+w.y*.5+.35*sin(q.x*3.9-q.y*3.3+s));return (sin(ph)*.5+.5)*m*(.55+.45*w2);}
vec3 bumpT(vec3 p,vec3 n,float amp,float seed,float fade){vec3 a=abs(n);vec3 T1=a.y>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),n));vec3 B1=cross(n,T1);vec2 q=a.y>.7?p.xz:(a.x>a.z?p.zy:p.xy);float e=.004;
 vec2 du=a.y>.7?vec2(T1.x,T1.z):(a.x>a.z?vec2(T1.z,T1.y):vec2(T1.x,T1.y)),dv=a.y>.7?vec2(B1.x,B1.z):(a.x>a.z?vec2(B1.z,B1.y):vec2(B1.x,B1.y));
 float h0=rip(q,seed),hu=rip(q+du*e,seed),hv=rip(q+dv*e,seed);float g0=n3(p*3.1).z,gu=n3((p+T1*.006)*3.1).z,gv=n3((p+B1*.006)*3.1).z;float g1=n3(p*.9).y,g1u=n3((p+T1*.03)*.9).y,g1v=n3((p+B1*.03)*.9).y;
 return normalize(n-(T1*((hu-h0)*uRip2*fade+(gu-g0)*.35*fade+(g1u-g1)*.9)+B1*((hv-h0)*uRip2*fade+(gv-g0)*.35*fade+(g1v-g1)*.9))*amp);}
// 近くで見える粒: 細かい結晶のざらつきと、ほぐれた小さな塊
float grainH(vec3 p){return n3(p*61.).x*.22+n3(p*149.+.3).y*.32+smoothstep(.50,.78,n3(p*10.5).z)*.55;}
vec3 grainN(vec3 p,vec3 n,vec3 gn,float k,out float cav){vec3 T1=abs(gn.y)>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),gn)),B1=cross(gn,T1);float e=.0035,a=grainH(p);cav=a;vec2 g=vec2(grainH(p+T1*e)-a,grainH(p+B1*e)-a);return normalize(n-(T1*g.x+B1*g.y)*k*.95);}
// 雪の結晶のきらめき（離散セルごとの向き）
vec3 glint(vec3 p,vec3 n,vec3 v,vec3 l,vec3 lc,float dist){float s=0.;for(int k=0;k<2;k++){float sc=k==0?150.:70.;vec3 c=floor(p*sc),f=fract(p*sc)-.5;vec3 h=hash33(c+float(k)*19.);vec3 m=normalize(n*1.2+(h-.5)*2.2);float d=sat(dot(m,normalize(v+l)));float r=length(f-(hash33(c+7.)-.5)*.6);s+=step(.80,h.x)*pow(d,220.)*smoothstep(.42,.1,r);}return lc*s*38.*smoothstep(11.,2.5,dist);}
vec3 shadeSnow(vec3 p,vec3 n,vec3 gn,vec3 E,float ao,vec3 alb,vec3 v,float dist){float oc=occl(p,gn),nf=smoothstep(9.,2.2,dist),cav=.55;if(nf>.01){n=grainN(p,n,gn,nf,cav);alb*=mix(vec3(1.),mix(vec3(.86,.91,.97),vec3(1.03),smoothstep(.25,.80,cav)),nf);}vec3 sl=sunLight(p+gn*.012,5.);float nl=dot(n,uSun);
 vec3 dif=aoTint(E,sat(ao*1.05)*oc)*(1.+.55*(dot(n-gn,normalize(vec3(.6,.75,.35)))));dif+=sl*(max(nl,0.)*.86+.14*sat(nl*.5+.5));
 vec3 c=alb*dif;float fr=pow(1.-sat(dot(n,v)),4.);c+=envR(p,reflect(-v,n),.72)*(.02+.14*fr)*ao*oc;c+=glint(p,n,v,uSun,sl,dist)+glint(p,n,v,normalize(vec3(.55,.7,-.2)),E*.10,dist);return c;}
`;
const VS = `in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export function buildHall(pk) {
  const g = new T.Group(), snow = mat({ vs: VS, fs: SNOW + /* glsl */`in vec3 vP,vN;in vec4 vL;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);float fd=smoothstep(19.,6.,d);vec3 n=bumpT(vP,gn,1.15,.2,fd);
 // 手彫りの面取り（場所ごとに向きの違う浅い削り面）と、くぼみに残る青い影
 vec3 al=SNOWA*mix(vec3(.945,.975,.99),vec3(1.01),smoothstep(.3,.7,n3(vP*11.).z*.6+n3(vP*3.).y*.4));
 oC=vec4(shadeSnow(vP,n,gn,vL.rgb,vL.a,al,v,d),1.);}` });
  const lods = [], coarse = (geo, c) => { const lo = lodIndex(geo, c), hi = geo.index; return on => geo.setIndex(on ? lo : hi); }; // 屈折用の下絵だけに使う粗い網目
  for (const k of ['hallBack', 'hallSide']) { const m = new T.Mesh(pk.geo(k, { l: 'aL' }), snow); m.frustumCulled = false; g.add(m); lods.push(coarse(m.geometry, .055)); }
  // 床
  const F = FLOOR, lm = halfTex(pk.arr('floor.l'), F.W, F.H), hh = pk.f32('floor.h'), pg = new T.BufferGeometry(), P = new Float32Array(F.W * F.H * 3), ix = new Uint32Array((F.W - 1) * (F.H - 1) * 6);
  for (let j = 0, k = 0; j < F.H; j++) for (let i = 0; i < F.W; i++, k++) { P[k * 3] = F.X0 + (F.X1 - F.X0) * i / (F.W - 1); P[k * 3 + 1] = hh[k]; P[k * 3 + 2] = F.Z0 + (F.Z1 - F.Z0) * j / (F.H - 1); }
  for (let j = 0, q = 0; j < F.H - 1; j++) for (let i = 0; i < F.W - 1; i++) { const a = j * F.W + i; ix.set([a, a + F.W, a + 1, a + 1, a + F.W, a + F.W + 1], q); q += 6; }
  pg.setAttribute('position', new T.BufferAttribute(P, 3)); pg.setIndex(new T.BufferAttribute(ix, 1)); pg.computeVertexNormals();
  const drift = new Float32Array(F.W * F.H); { const h1 = (x, z) => .5 + .5 * Math.sin(x * 9.1 + 1.7 * Math.sin(z * 7.3)) * Math.cos(z * 8.3 + x * 3.1); for (let k = 0; k < F.W * F.H; k++) { const x = P[k * 3], z = P[k * 3 + 2]; let d = 9; for (const o of DRIFT) { const c = Math.cos(o.r || 0), s_ = Math.sin(o.r || 0), dx = x - o.x, dz = z - o.z, u = c * dx - s_ * dz, v = s_ * dx + c * dz; const q = o.R ? Math.hypot(u, v) - o.R : Math.hypot(Math.max(Math.abs(u) - o.w, 0), Math.max(Math.abs(v) - o.d, 0)) + Math.min(Math.max(Math.abs(u) - o.w, Math.abs(v) - o.d), 0); d = Math.min(d, q); } const e = Math.max(d + .02, 0), n = h1(x, z); drift[k] = d < .7 ? (.022 + .042 * n) * Math.exp(-e / (.05 + .07 * n)) : 0; P[k * 3 + 1] += drift[k]; } pg.setAttribute('aD', new T.BufferAttribute(drift, 1)); pg.computeVertexNormals(); }
  const floorAt = (x, z) => { const u = (x - F.X0) / (F.X1 - F.X0) * (F.W - 1), v = (z - F.Z0) / (F.Z1 - F.Z0) * (F.H - 1), i = Math.max(0, Math.min(F.W - 2, u | 0)), j = Math.max(0, Math.min(F.H - 2, v | 0)), a = u - i, b = v - j, k = j * F.W + i; return (hh[k] * (1 - a) + hh[k + 1] * a) * (1 - b) + (hh[k + F.W] * (1 - a) + hh[k + F.W + 1] * a) * b; };
  const SIMG = `const float SINK=${SINK.toFixed(3)};const vec2 S0=vec2(${SIM.X0.toFixed(2)},${SIM.Z0.toFixed(2)});const float SS=${SIM.S.toFixed(2)},SN=${SIM.N}.;`;
  const fm = mat({ uniforms: { uLM: { value: lm } }, defines: { FLOORM: 1 },
    vs: `uniform sampler2D uWaterT;in float aD;out vec3 vP,vN;out vec2 vS;${SIMG}void main(){vec3 p=position;vN=normal;vS=(p.xz-S0)/SS;if(vS.x>0.&&vS.y>0.&&vS.x<1.&&vS.y<1.){vec4 w=texture(uWaterT,vS);float k=smoothstep(.12,.60,w.y);p.y+=w.x-(SINK+aD)*k;}vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: SNOW + SIMG + /* glsl */`in vec3 vP,vN;in vec2 vS;uniform sampler2D uLM,uWaterT,uRefr,uRefD;uniform vec4 uRip[8];uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
vec4 lm(vec2 xz){vec2 u=(xz-vec2(${F.X0.toFixed(2)},${F.Z0.toFixed(2)}))/vec2(${(F.X1 - F.X0).toFixed(2)},${(F.Z1 - F.Z0).toFixed(2)});return texture(uLM,(u*vec2(${F.W - 1}.,${F.H - 1}.)+.5)/vec2(${F.W}.,${F.H}.));}
vec4 bic(sampler2D t,vec2 u){vec2 s=u*SN-.5,f=fract(s);s-=f;vec2 f2=f*f,f3=f2*f;vec2 w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3;w0=(1.-f)*(1.-f)*(1.-f)/6.;w1=(4.-6.*f2+3.*f3)/6.;w3=f3/6.;w2=1.-w0-w1-w3;vec2 g0=w0+w1,g1=w2+w3,h0=(s-.5+w1/g0)/SN,h1=(s+1.5+w3/g1)/SN;h0+=0./SN;return (texture(t,vec2(h0.x,h0.y)+vec2(0.)/SN)*g0.x+texture(t,vec2(h1.x,h0.y))*g1.x)*g0.y+(texture(t,vec2(h0.x,h1.y))*g0.x+texture(t,vec2(h1.x,h1.y))*g1.x)*g1.y;}
vec3 ground(vec3 p,float wet){vec4 a=n3(p*.55),b=n3(p*2.7),c=n3(p*7.),e=n3(p*19.);vec3 soil=mix(${O(.46, .050, 68)},${O(.58, .060, 78)},b.x);vec3 moss=mix(${O(.60, .125, 134)},${O(.80, .145, 118)},sat(b.y*.6+c.z*.45+e.z*.35-.15));vec3 g=mix(soil,moss,smoothstep(.10,.34,a.x*.6+b.z*.4));return g*(.72+.42*e.x+.22*c.x)*mix(1.,.80,wet);}
// 水面の映り込み: 広間の箱に当てた先を、描いた広間のぼかし絵から読む（探索しないので縁が荒れない）
vec3 mirror(vec3 p,vec3 r){vec3 e=envR(p,r,.16);if(uPass<.5)return e;vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5),t=max((hi-p)/r,(lo-p)/r);vec4 c=uVP*vec4(p+r*max(min(t.x,min(t.y,t.z)),0.),1.);if(c.w>.1){vec2 u=c.xy/c.w*.5+.5,k=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);e=mix(e,textureLod(uRefr,u,2.6).rgb,k.x*k.y*.85);}return e/(1.+.42*lum(e));}
void main(){vec3 V=cameraPosition-vP;float d=length(V);V/=d;vec3 gn=normalize(vN);vec4 L=lm(vP.xz);vec4 w=vec4(0.);vec2 gw=vec2(0.),gm=vec2(0.);
 if(vS.x>.01&&vS.y>.01&&vS.x<.99&&vS.y<.99){w=bic(uWaterT,vS);float e=1./SN;vec4 wx=bic(uWaterT,vS+vec2(e,0.))-bic(uWaterT,vS-vec2(e,0.)),wy=bic(uWaterT,vS+vec2(0.,e))-bic(uWaterT,vS-vec2(0.,e));gw=vec2(wx.x,wy.x)/(2.*e*SS);gm=vec2(wx.y,wy.y)/(2.*e*SS);}
 float fr=smoothstep(16.,4.,d);
 float nz=n3(vP*1.9).x*.5+n3(vP*5.1).z*.5;float melt=smoothstep(.34,.62,w.y+(nz-.5)*.42*step(.02,w.y));
 float ek=w.y>.02?smoothstep(.10,.40,w.y+(nz-.5)*.30)*(1.-smoothstep(.40,.85,w.y+(nz-.5)*.30)):0.;vec3 bn=normalize(gn+vec3(gm.x,0.,gm.y)*(.05+.16*ek)*(1.-melt*.6));vec3 n=bumpT(vP,bn,1.,.6,fr*(1.-smoothstep(.0,.25,w.y)));
 float ao=L.a;vec3 E=L.rgb;float wetS=smoothstep(.02,.30,w.y);vec3 snowA=mix(FLOORA,${O(.84, .060, 205)},wetS*.85);
 vec3 c;
 if(melt<.999)c=shadeSnow(vP,n,bn,E,ao,snowA,V,d);
 if(melt>.001){vec3 pp=vP;float dp=max(w.x,0.);vec3 T1=refract(-V,vec3(0.,1.,0.),.75);pp+=T1*dp*1.5;vec3 g=ground(pp,1.);float oc=occl(vP,gn)*mix(1.,.70,w.w)*mix(.62,1.,smoothstep(.45,.80,w.y));vec3 sl=sunLight(vP+vec3(0.,.01,0.),5.);float bmp=n3(pp*4.).x-n3((pp+vec3(.02,0.,.01))*4.).x;vec3 gc=g*(aoTint(E,ao*oc)+sl*max(uSun.y+bmp*1.8,0.));c=mix(c,gc,melt);}
 // 水の層（厚みのある水面: フレネル反射＋吸収＋メニスカス）
 float dep=w.x;float wa=smoothstep(.0008,.0032,dep)*(1.-.72*smoothstep(.12,.55,w.w));
 if(wa>.001){vec2 rp=vec2(0.);float t=uTime;vec4 r1=n3(vec3(vP.xz*.9+vec2(t*.013,-t*.017),t*.03)),r2=n3(vec3(vP.xz*2.3-vec2(t*.03,t*.02),t*.05));rp=(vec2(r1.x,r1.y)-.5)*.05+(vec2(r2.x,r2.y)-.5)*.035;for(int i=0;i<8;i++){vec4 q=uRip[i];float a=t-q.z;if(a>2.2||a<0.)continue;vec2 e=vP.xz-q.xy;float l=length(e),k=l-a*.16;rp+=e/(l+1e-4)*sin(k*150.)*exp(-sq(k*26.))*exp(-a*1.8)*.42*q.w;}{float mt=exp(-dep*170.);gw*=mt;float gl=length(gw);gw*=min(1.,.16/max(gl,1e-4));} // 水面は水平。傾くのは水際の薄い縁だけ
  vec3 wn=normalize(vec3(-gw.x+rp.x,1.,-gw.y+rp.y));if(dot(wn,V)<.08)wn=normalize(wn+V*(.09-dot(wn,V)));
  float F=F_S(.02,sat(dot(wn,V)));vec3 R=reflect(-V,wn);R.y=abs(R.y);vec3 rf=mirror(vP,R);vec3 ab=exp(-dep*vec3(9.,2.2,2.0)*4.5);vec3 sl=sunLight(vP+vec3(0.,.01,0.),4.);
  float bed=smoothstep(.0035,.012,dep)*(1.-smoothstep(.04,.2,w.w));vec3 bp=vP+refract(-V,wn,.75)*dep*2.;float pb=n3(bp*3.2).x*.6+n3(bp*8.).y*.4;vec3 bedA=mix(${O(.52, .060, 175)},${O(.70, .062, 192)},smoothstep(.3,.7,pb));c=mix(c,bedA*(E*ao*occl(vP,gn)+sl*uSun.y),bed*.62);vec3 body=c*ab+irrAvg(vP)*(1.-ab)*${O(.80, .085, 200)}*1.15;float ca=pow(sat(1.-abs(n3(vec3(vP.xz*1.3+wn.xz*.8,t*.05)).x-.5)*5.),3.);body+=c*sl*ca*.35;
  vec3 wc=body*(1.-F)+rf*F+specB(wn,V,uSun,.09,.02)*sl*2.;c=mix(c*mix(1.,.80,wa),wc,wa);}
 oC=vec4(c,1.);}` });
  fm.uniforms.uLM.value = lm; const fl = new T.Mesh(pg, fm); fl.frustumCulled = false; g.add(fl);
  { // 屈折用の下絵（半解像度）では床の網目を1/4に間引く
    const lo = new Uint32Array(((F.W - 1) >> 1) * ((F.H - 1) >> 1) * 6); let q = 0; for (let j = 0; j + 2 < F.H; j += 2) for (let i = 0; i + 2 < F.W; i += 2) { const a = j * F.W + i; lo.set([a, a + 2 * F.W, a + 2, a + 2, a + 2 * F.W, a + 2 * F.W + 2], q); q += 6; } const li = new T.BufferAttribute(lo.subarray(0, q), 1), hi = pg.index; g.userData.lod = on => { pg.setIndex(on ? li : hi); lods.forEach(f => f(on)); }; }
  // 氷レンガの窓（内部に奥行きのある半透明ブロック）
  const wm = mat({ vs: `in vec4 aB;out vec3 vP,vN;out vec4 vB;void main(){vP=position;vN=normal;vB=aB;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: /* glsl */`in vec3 vP,vN;in vec4 vB;void main(){vec3 V=normalize(cameraPosition-vP),n=normalize(vN);float id=vB.x;bool bk=vB.w>1.5;vec3 off=vec3(id*7.,id*3.,id*5.);
 vec3 T1=refract(-V,normalize(n+(n3(vP*1.3+off).xyz-.5)*.5+(n3(vP*4.1+off).xyz-.5)*.18),.763);float cl=0.,bb=0.;for(int i=0;i<4;i++){vec3 q=vP+T1*(.03+.06*float(i));vec4 a=n3(q*1.7+off);vec4 b=n3(q*4.3+off*2.);cl+=smoothstep(.40,.80,a.x*.7+b.y*.3);bb+=smoothstep(.45,1.,b.w);}cl*=.25;bb*=.25;
 float h=vP.y,id2=fract(id*7.31),id3=fract(id*13.7);vec3 tone=id2<.34?${O(.90, .055, 232)}:id2<.62?${O(.93, .030, 200)}:id2<.84?${O(.90, .050, 285)}:${O(.95, .030, 95)};vec3 cool=mix(bk?${O(.90, .045, 222)}:${O(.90, .035, 205)},tone,.36)*(bk?3.1:2.8);vec3 warm=${O(.92, .075, 78)}*3.4;
 float gl=bk?exp(-sq(vP.x*.40)-sq((h-2.9)*.40)):exp(-sq((vP.z+1.2)*.30)-sq((h-3.0)*.34));vec3 L=mix(cool*(.50+.17*h),warm,bk?gl*.34:gl*.78);L*=bk?(.42+.62*gl):(.62+.66*gl);
 // ブロックごとの厚み・横すじの層・気泡・亀裂
 float str=n3(vec3(vP.x*.35+vP.z*.35,vP.y*3.4,id*9.)).x;L*=mix(.84,1.13,id3)*mix(.82,1.16,str)*mix(1.08,.66,cl)*(1.+.35*bb);
 // 縁: 上は光を拾って溶け、下だけ細く沈む（目地の線を均一にしない）
 float ex=1.-abs(vB.y),ey=1.-abs(vB.z);float top=smoothstep(.30,.0,1.-vB.z)*.45,bot=smoothstep(.16,.0,1.+vB.z);float wav=n3(vec3(vP.xz*1.1,vP.y*2.+id)).y;L*=1.+top*(.4+wav)-bot*.26*(.3+wav)-smoothstep(.07,.0,ex)*.22;L*=1.-.34*smoothstep(.055,.0,min(ex*1.6,ey));
 float F=F_S(.018,sat(dot(n,V)));vec3 c=L*(1.-F)+envR(vP,reflect(-V,n),.12)*F;oC=vec4(c,1.);}` });
  const wg = pk.geo('windows', { a: 'aB' }); const wmsh = new T.Mesh(wg, wm); wmsh.frustumCulled = false; g.add(wmsh);
  // 目地の奥の光（レンガの背後の氷の層）
  const bm = mat({ side: T.DoubleSide, vs: `out vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fs: `in vec3 vP;void main(){float k=n3(vP*.8).x;oC=vec4(mix(${O(.80, .05, 215)},${O(.88, .06, 80)},k)*(2.5+1.2*k),1.);}` });
  for (const [x, z, w, d] of [[6.36, -2.95, .16, 5.6], [6.36, 3.05, .16, 5.6], [0, -7.56, 5.4, .16]]) { const m = new T.Mesh(new T.BoxGeometry(w, 5.6, d), bm); m.position.set(x, 2.6, z); g.add(m); }
  { // 氷の足元に寄った雪のかけら（立体の小さな塊）。水が届くと溶けて消える
    const ic = new T.IcosahedronGeometry(1, 1), ng = new T.InstancedBufferGeometry(); { const p = ic.attributes.position.array; for (let i = 0; i < p.length; i += 3) { const s = 1 + .22 * Math.sin(p[i] * 5.1 + p[i + 1] * 3.7) + .16 * Math.sin(p[i + 2] * 6.3 - p[i] * 2.9); p[i] *= s; p[i + 1] *= s * .82; p[i + 2] *= s; } ic.deleteAttribute('normal'); ic.deleteAttribute('uv'); } ng.setAttribute('position', ic.attributes.position);
    const NC = 720, A = new Float32Array(NC * 4), hAt = (x, z) => { const i = Math.max(0, Math.min(F.W - 1, Math.round((x - F.X0) / (F.X1 - F.X0) * (F.W - 1)))), j = Math.max(0, Math.min(F.H - 1, Math.round((z - F.Z0) / (F.Z1 - F.Z0) * (F.H - 1)))); return P[(j * F.W + i) * 3 + 1]; }; let sd = 9; const R = () => ((sd = (sd * 16807) % 2147483647) - 1) / 2147483646;
    for (let k = 0; k < NC; k++) { let x, z; if (k < NC * .88) { const o = DRIFT[(R() * 5) | 0], a = R() * 6.2832, e = .02 + .30 * R() * R() * R(); if (o.R) { x = o.x + Math.cos(a) * (o.R + e); z = o.z + Math.sin(a) * (o.R + e); } else { const s = R() < .5 ? -1 : 1, v = R() < o.w / (o.w + o.d), u = R() * 2 - 1, X = v ? u * (o.w + .06) : s * (o.w + e), Z = v ? s * (o.d + e) : u * (o.d + .06), c = Math.cos(o.r || 0), q = Math.sin(o.r || 0); x = o.x + c * X + q * Z; z = o.z - q * X + c * Z; } } else { const g = (k / 9 | 0) * 2.399; const cx = Math.sin(g * 7.1) * 4.1, cz = -1.2 + Math.cos(g * 5.3) * 4.2; x = cx + (R() + R() - 1) * .30; z = cz + (R() + R() - 1) * .22; } const s = .005 + .017 * Math.pow(R(), 2.6); A.set([x, hAt(x, z) + s * .25, z, s], k * 4); }
    ng.setAttribute('iP', new T.InstancedBufferAttribute(A, 4)); ng.instanceCount = NC;
    const cm = mat({ vs: `uniform sampler2D uWaterT;in vec4 iP;out vec3 vP,vG;void main(){vec2 u=(iP.xz-vec2(${SIM.X0.toFixed(2)},${SIM.Z0.toFixed(2)}))/${SIM.S.toFixed(2)};float w=texture(uWaterT,u).y;float a=iP.x*41.+iP.z*77.,c=cos(a),s=sin(a);vec3 q=vec3(c*position.x+s*position.z,position.y,-s*position.x+c*position.z);vG=q;vP=iP.xyz+q*iP.w*(1.-smoothstep(.06,.34,w));gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
      fs: SNOW + `in vec3 vP,vG;void main(){vec3 V=cameraPosition-vP;float d=length(V);V/=d;vec3 n=normalize(vG+(n3(vG*.9+vP).xyz-.5)*.7);oC=vec4(shadeSnow(vP,n,n,irr(vP,normalize(n+vec3(0.,.35,0.))),mix(.55,1.,smoothstep(-.8,.6,n.y)),SNOWA,V,d),1.);}` });
    const cr = new T.Mesh(ng, cm); cr.frustumCulled = false; g.add(cr); }
  return { group: g, floorAt, floorMat: fm, snowMat: snow, heights: hh };
}
