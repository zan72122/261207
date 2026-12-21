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
vec2 h22(vec2 p){vec3 q=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));q+=dot(q,q.yzx+33.33);return fract((q.xx+q.yz)*q.zy);}
// 粒の並び（小石・苔の葉・雪の粒・櫛目の区画）: x=縁までの近さ y,z=粒ごとの乱数 / o=粒の中心へのずれ
vec3 cells(vec2 x,out vec2 o){vec2 i=floor(x),f=fract(x);float a=9.,b=9.;vec2 id=vec2(0.);o=vec2(0.);for(int q=0;q<9;q++){vec2 g=vec2(q%3-1,q/3-1),h=h22(i+g),r=g+.12+.76*h-f;float d=dot(r,r);if(d<a){b=a;a=d;id=h;o=r;}else if(d<b)b=d;}return vec3(sqrt(b)-sqrt(a),id);}
// 壁の鑿跡: 原画のように、アーチを囲む同心円の列に短い削り目が並ぶ。縁の法線の傾きを直接返す
float archD(vec2 q,bool back){return back?min(arch2(abs(q.x)-3.93,q.y,1.16,1.55,.42),arch2(q.x,q.y,2.62,1.45,.9)):min(arch2(q.x+2.95,q.y,2.62,1.55,1.),arch2(q.x-3.05,q.y,2.62,1.55,1.));}
vec3 chisel(vec3 p,vec3 n,out float cav){cav=0.;vec3 a=abs(n);if(a.y>.75)return n;bool back=a.z>a.x;vec2 q=back?p.xy:p.zy;q+=(n3(vec3(q*.6,.3)).xy-.5)*.10;float e=.01,D=archD(q,back);vec2 g=vec2(archD(q+vec2(e,0.),back)-D,archD(q+vec2(0.,e),back)-D)/e;float gl=length(g);if(gl<.3)return n;g/=gl;vec2 t=vec2(-g.y,g.x);
 float v=D/.052,row=floor(v),fy=v-row;float al=dot(q,t)*.35+atan(q.y-1.5,abs(back?(abs(q.x)>2.6?abs(q.x)-3.93:q.x):abs(q.x+(q.x<.05?2.95:-3.05)))+.9)*1.9;float r1=hash1(vec2(row,3.7)),u=al/.115+r1*7.,cu=floor(u),fx=u-cu;float h=hash1(vec2(row,cu)+.5),h2=hash1(vec2(cu,row)+9.3);
 float aa=smoothstep(.75,.25,fwidth(D)/.052);float cover=smoothstep(.0,.05,D)*smoothstep(1.7,.25,D+(n3(vec3(q*.9,.7)).x-.5)*1.4)*smoothstep(.25,.45,h+.18);float k=aa*cover*(.45+.75*h2);if(k<.01)return n;
 float yb=.10+.08*h,sy=fy<yb?-(1.-fy/yb)*1.15:.30*(1.-(fy-yb)/(1.-yb)),sx=(fx-.5)*.42*smoothstep(0.,.3,fy);cav=k*smoothstep(yb*1.8,0.,fy);vec2 s2=(g*sy+t*sx)*k;vec3 w=back?vec3(s2,0.):vec3(0.,s2.y,s2.x);w-=n*dot(w,n);return normalize(n-w*.62);}
// 床の櫛目: 区画ごとに中心の違う扇。浅い畝が数珠のように途切れながら並ぶ
vec3 rake(vec3 p,vec3 n,float fade,out float cav){cav=0.;if(fade<.01)return n;vec2 q=p.xz+(n3(vec3(p.xz*.5,.4)).xy-.5)*.35,o;vec3 v=cells(q*.80,o);float an=v.y*6.2832;vec2 c=q+o/.80+vec2(cos(an),sin(an))*(.9+.9*v.z),d=q-c;float r=length(d);d/=r;float ph=r/.047,aa=smoothstep(.62,.22,max(fwidth(ph),0.)*(1.-step(3.,fwidth(ph))));float th=atan(d.y,d.x)*r;
 float bead=n3(vec3(th*3.1,floor(ph)*.37,v.y)).x;float cover=smoothstep(.36,.60,n3(vec3(p.xz*.42,.15)).x*.65+n3(vec3(p.xz*1.7,.55)).y*.35)*smoothstep(.30,.55,bead)*smoothstep(.0,.10,v.x);float k=aa*cover*fade;float w=6.2832*ph;cav=k*(.5-.5*sin(w));vec3 g=vec3(d.x,0.,d.y)*cos(w)*.30*k;return normalize(n-g);}
// 大きなうねりと、踏まれてほぐれた凹凸
vec3 lumps(vec3 p,vec3 n,float amp,float fade){vec3 T1=abs(n.y)>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),n)),B1=cross(n,T1);float a=n3(p*.9).y,b=n3(p*3.1).z;vec2 g=vec2(n3((p+T1*.03)*.9).y-a,n3((p+B1*.03)*.9).y-a)*.55+vec2(n3((p+T1*.008)*3.1).z-b,n3((p+B1*.008)*3.1).z-b)*.42*fade;return normalize(n-(T1*g.x+B1*g.y)*amp);}
// 近くで見える粒: 丸い雪粒が詰まった面と、その隙間の影
vec3 grainN(vec3 p,vec3 n,vec3 gn,float k,out float cav){vec3 a=abs(gn),T1=a.y>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),gn)),B1=cross(gn,T1);vec2 q=a.y>.7?p.xz:a.z>a.x?p.xy:p.zy,o1,o2;vec2 du=a.y>.7?vec2(1.,0.):a.z>a.x?vec2(T1.x,T1.y):vec2(T1.z,T1.y),dv=a.y>.7?vec2(B1.x,B1.z):a.z>a.x?vec2(B1.x,B1.y):vec2(B1.z,B1.y);q+=(n3(p*23.).xy-.5)*.010;float fw=length(fwidth(q));float m1=smoothstep(.0075,.0022,fw),m2=smoothstep(.016,.0050,fw);vec3 c1=cells(q*118.,o1),c2=cells(q*52.,o2);
 vec2 s=-o1*m1*(.25+.75*c1.y)*.72-o2*m2*smoothstep(.62,.95,c2.y)*(a.y>.7?.70:.30);cav=mix(.6,smoothstep(.0,.42,c1.x)*(.62+.38*c1.z),m1*.8);float e=.004,b=n3(p*61.).x;vec2 g=vec2(n3((p+T1*e)*61.).x-b,n3((p+B1*e)*61.).x-b)*.30;return normalize(n+(T1*dot(s,du)+B1*dot(s,dv))*k*.62-(T1*g.x+B1*g.y)*k);}
// 雪の結晶のきらめき（離散セルごとの向き）
vec3 glint(vec3 p,vec3 n,vec3 v,vec3 l,vec3 lc,float dist){float s=0.;for(int k=0;k<2;k++){float sc=k==0?150.:70.;vec3 c=floor(p*sc),f=fract(p*sc)-.5;vec3 h=hash33(c+float(k)*19.);vec3 m=normalize(n*1.2+(h-.5)*2.2);float d=sat(dot(m,normalize(v+l)));float r=length(f-(hash33(c+7.)-.5)*.6);s+=step(.80,h.x)*pow(d,220.)*smoothstep(.42,.1,r);}return lc*s*38.*smoothstep(11.,2.5,dist);}
vec3 shadeSnow(vec3 p,vec3 n,vec3 gn,vec3 E,float ao,vec3 alb,vec3 v,float dist){float oc=occl(p,gn),nf=smoothstep(9.,2.2,dist),cav=.55;if(nf>.01){n=grainN(p,n,gn,nf,cav);alb*=mix(vec3(1.),mix(vec3(.74,.82,.92),vec3(1.04),smoothstep(.05,.62,cav)),nf);}vec3 sl=sunLight(p+gn*.012,5.);float nl=dot(n,uSun);
 vec3 dif=aoTint(E,sat(ao*1.05)*oc)*(1.+.55*(dot(n-gn,normalize(vec3(.6,.75,.35)))));dif+=sl*(max(nl,0.)*.86+.14*sat(nl*.5+.5));
 vec3 c=alb*dif;float fr=pow(1.-sat(dot(n,v)),4.);c+=envR(p,reflect(-v,n),.72)*(.02+.14*fr)*ao*oc;c+=glint(p,n,v,uSun,sl,dist)+glint(p,n,v,normalize(vec3(.55,.7,-.2)),E*.10,dist);return c;}
`;
const VS = `in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export function buildHall(pk) {
  const g = new T.Group(), snow = mat({ vs: VS, fs: SNOW + /* glsl */`in vec3 vP,vN;in vec4 vL;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);float fd=smoothstep(19.,6.,d);float cv;vec3 n=chisel(vP,lumps(vP,gn,.8,fd),cv);
 // 手彫りの面取り（場所ごとに向きの違う浅い削り面）と、くぼみに残る青い影
 vec3 al=SNOWA*mix(vec3(.945,.975,.99),vec3(1.01),smoothstep(.3,.7,n3(vP*11.).z*.6+n3(vP*3.).y*.4));
 al*=mix(vec3(1.),vec3(.70,.80,.90),cv*.55);oC=vec4(shadeSnow(vP,n,gn,vL.rgb,vL.a,al,v,d),1.);}` });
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
    fs: SNOW + SIMG + /* glsl */`in vec3 vP,vN;in vec2 vS;uniform sampler2D uLM,uWaterT,uRefr,uRefD,uMir;uniform mat4 uMirM;uniform vec4 uHem;uniform vec4 uRip[8];uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
vec4 lm(vec2 xz){vec2 u=(xz-vec2(${F.X0.toFixed(2)},${F.Z0.toFixed(2)}))/vec2(${(F.X1 - F.X0).toFixed(2)},${(F.Z1 - F.Z0).toFixed(2)});return texture(uLM,(u*vec2(${F.W - 1}.,${F.H - 1}.)+.5)/vec2(${F.W}.,${F.H}.));}
vec4 bic(sampler2D t,vec2 u){vec2 s=u*SN-.5,f=fract(s);s-=f;vec2 f2=f*f,f3=f2*f;vec2 w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3;w0=(1.-f)*(1.-f)*(1.-f)/6.;w1=(4.-6.*f2+3.*f3)/6.;w3=f3/6.;w2=1.-w0-w1-w3;vec2 g0=w0+w1,g1=w2+w3,h0=(s-.5+w1/g0)/SN,h1=(s+1.5+w3/g1)/SN;h0+=0./SN;return (texture(t,vec2(h0.x,h0.y)+vec2(0.)/SN)*g0.x+texture(t,vec2(h1.x,h0.y))*g1.x)*g0.y+(texture(t,vec2(h0.x,h1.y))*g0.x+texture(t,vec2(h1.x,h1.y))*g1.x)*g1.y;}
vec3 ground(vec3 p,float wet){vec4 a=n3(p*.55),b=n3(p*2.7),c=n3(p*7.),e=n3(p*19.);vec3 soil=mix(${O(.46, .050, 68)},${O(.58, .060, 78)},b.x);vec3 moss=mix(${O(.50, .105, 143)},${O(.70, .130, 128)},sat(b.y*.7+c.z*.5-.10));vec3 g=mix(soil,moss,smoothstep(.06,.28,a.x*.6+b.z*.4));
 // 苔: こんもりした塊の上に、細かな星形の房がびっしり。房の先は明るく、あいだは暗い（遠くでは平均へ溶かす）
 float cu=n3(p*3.3+.4).x*.6+n3(p*8.5).y*.4;g*=mix(.62,1.22,smoothstep(.25,.75,cu));
 for(int k=0;k<2;k++){float s=k==0?62.:135.;vec2 x=p.xz*s+(c.xy-.5)*1.6,o;float fw=length(fwidth(p.xz))*s,m=smoothstep(1.2,.25,fw);if(m<.02)continue;vec3 v=cells(x,o);float r=length(o),an=atan(o.y,o.x)+v.y*6.28;float star=smoothstep(.62,.05,r*(1.+.30*cos(an*5.)));float lit=.5+.5*dot(normalize(vec3(-o,.55)),normalize(vec3(.75,.3,.6)));g*=mix(1.,mix(.52,1.42,star)*mix(.85,1.15,v.y)*mix(.78,1.18,lit),m*(k==0?.80:.65));if(k==0)g=mix(g,${O(.62, .085, 82)}*(.7+.5*star),smoothstep(.90,.98,v.z)*m*.6);}
 return g*mix(1.,.86,wet);}
// 水面の映り込み: 広間の箱に当てた先を、描いた広間のぼかし絵から読む（探索しないので縁が荒れない）
vec3 mirror(vec3 p,vec3 r){vec3 e=envR(p,r,.16);if(uPass<.5)return e;{vec4 c=uMirM*vec4(p+r*1.3,1.);vec2 u=c.xy/c.w*.5+.5;if(c.w>0.&&u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.){vec4 m=textureLod(uMir,u,.8);vec2 k=smoothstep(vec2(0.),vec2(.04),u)*smoothstep(vec2(0.),vec2(.04),1.-u);return mix(e,m.rgb,k.x*k.y*step(.5,m.a));}}vec3 lo=vec3(-5.4,-.05,-7.3),hi=vec3(6.1,6.4,9.5),t=max((hi-p)/r,(lo-p)/r);vec4 c=uVP*vec4(p+r*max(min(t.x,min(t.y,t.z)),0.),1.);if(c.w>.1){vec2 u=c.xy/c.w*.5+.5,k=smoothstep(vec2(0.),vec2(.12),u)*smoothstep(vec2(0.),vec2(.12),1.-u);e=mix(e,textureLod(uRefr,u,2.6).rgb,k.x*k.y*.85);}return e/(1.+.42*lum(e));}
void main(){vec3 V=cameraPosition-vP;float d=length(V);V/=d;vec3 gn=normalize(vN);vec4 L=lm(vP.xz);vec4 w=vec4(0.);vec2 gw=vec2(0.),gm=vec2(0.);
 if(vS.x>.01&&vS.y>.01&&vS.x<.99&&vS.y<.99){w=bic(uWaterT,vS);float e=1./SN;vec4 wx=bic(uWaterT,vS+vec2(e,0.))-bic(uWaterT,vS-vec2(e,0.)),wy=bic(uWaterT,vS+vec2(0.,e))-bic(uWaterT,vS-vec2(0.,e));gw=vec2(wx.x,wy.x)/(2.*e*SS);gm=vec2(wx.y,wy.y)/(2.*e*SS);}
 float fr=smoothstep(16.,4.,d);
 float nz=n3(vP*1.9).x*.5+n3(vP*5.1).z*.5;float melt=smoothstep(.34,.62,w.y+(nz-.5)*.42*step(.02,w.y));
 float ek=w.y>.02?smoothstep(.10,.40,w.y+(nz-.5)*.30)*(1.-smoothstep(.40,.85,w.y+(nz-.5)*.30)):0.;vec3 bn=normalize(gn+vec3(gm.x,0.,gm.y)*(.05+.16*ek)*(1.-melt*.6));float cv;vec3 n=rake(vP,lumps(vP,bn,.75,fr),fr*(1.-smoothstep(.0,.25,w.y)),cv);
 float ao=L.a;vec3 E=L.rgb;float wetS=smoothstep(.02,.30,w.y);vec3 snowA=mix(FLOORA,${O(.84, .060, 205)},wetS*.85)*mix(vec3(1.),vec3(.78,.86,.94),cv*.42);
 float hd=max(length(vP.xz-uHem.xy)-uHem.z,0.),hemc=1.-uHem.w*(.60*exp(-hd/.045)+.22*exp(-hd/.20));vec3 c; // 裾のすぐ下の接触影
 if(melt<.999){c=shadeSnow(vP,n,bn,E,ao,snowA,V,d);c*=mix(SHADOWC*1.5,vec3(1.),hemc);}
 if(melt>.001){vec3 pp=vP;float dp=max(w.x,0.);vec3 T1=refract(-V,vec3(0.,1.,0.),.75);pp+=T1*dp*1.5;vec3 g=ground(pp,1.);{vec4 i0=n3(pp*1.7),i1=n3(pp*6.3);vec3 slush=mix(${O(.62, .060, 215)},${O(.80, .040, 205)},sat(i0.x*.7+i1.z*.5-.1));g=mix(slush,g,smoothstep(.015,.17,w.w+.06*(i1.y-.5)));}float oc=occl(vP,gn)*hemc*mix(1.,.80,w.w)*mix(.62,1.,smoothstep(.45,.80,w.y));vec3 sl=sunLight(vP+vec3(0.,.01,0.),5.);float bmp=n3(pp*4.).x-n3((pp+vec3(.02,0.,.01))*4.).x;vec3 gc=g*(aoTint(E,ao*oc)+sl*max(uSun.y+bmp*1.8,0.));c=mix(c,gc,melt);}
 // 水の層（厚みのある水面: フレネル反射＋吸収＋メニスカス）
 float dep=w.x;float wa=smoothstep(.0008,.0032,dep)*(1.-.72*smoothstep(.12,.55,w.w));
 if(wa>.001){vec2 rp=vec2(0.);float t=uTime;vec4 r1=n3(vec3(vP.xz*.9+vec2(t*.013,-t*.017),t*.03)),r2=n3(vec3(vP.xz*2.3-vec2(t*.03,t*.02),t*.05));rp=(vec2(r1.x,r1.y)-.5)*.05+(vec2(r2.x,r2.y)-.5)*.035;for(int i=0;i<8;i++){vec4 q=uRip[i];float a=t-q.z;if(a>2.2||a<0.)continue;vec2 e=vP.xz-q.xy;float l=length(e),k=l-a*.16;rp+=e/(l+1e-4)*sin(k*150.)*exp(-sq(k*26.))*exp(-a*1.8)*.42*q.w;}{float mt=exp(-dep*170.);gw*=mt;float gl=length(gw);gw*=min(1.,.16/max(gl,1e-4));} // 水面は水平。傾くのは水際の薄い縁だけ
  vec3 wn=normalize(vec3(-gw.x+rp.x,1.,-gw.y+rp.y));if(dot(wn,V)<.08)wn=normalize(wn+V*(.09-dot(wn,V)));
  float F=F_S(.02,sat(dot(wn,V)));vec3 R=reflect(-V,wn);R.y=abs(R.y);vec3 rf=mirror(vP,R);vec3 ab=exp(-dep*vec3(9.,2.2,2.0)*4.5);vec3 sl=sunLight(vP+vec3(0.,.01,0.),4.);
  float bed=smoothstep(.0035,.012,dep)*(1.-smoothstep(.04,.2,w.w));vec3 bp=vP+refract(-V,wn,.75)*(.02+dep*2.);vec2 po;vec2 px_=bp.xz*mat2(.8,.6,-.6,.8)*13.;float pf=smoothstep(.9,.25,length(fwidth(vP.xz))*13.);vec3 pc=cells(px_+(n3(bp*2.1).xy-.5)*.8,po);float pr=smoothstep(.02,.30,pc.x)*smoothstep(.62,.38,length(po));vec3 bedA=mix(mix(${O(.66, .050, 215)},${O(.86, .030, 95)},smoothstep(.35,.9,pc.y)),${O(.72, .055, 300)},step(.86,pc.z)*.7)*mix(.80,1.12,pc.z);bedA*=mix(.34,1.,pr)*(1.+.35*dot(po,vec2(-.7,.5)));bedA=mix(${O(.70, .045, 205)},bedA,pf);bedA*=mix(${O(.80, .06, 200)},vec3(1.),.45);c=mix(c,bedA*(E*ao*occl(vP,gn)*hemc+sl*uSun.y),bed*.88);vec3 body=c*ab+irrAvg(vP)*(1.-ab)*${O(.80, .095, 200)}*.85;float ca=pow(sat(1.-abs(n3(vec3(bp.xz*1.5+wn.xz*1.2,t*.06)).x-.5)*7.),3.)+.7*pow(sat(1.-abs(n3(vec3(bp.xz*2.6-wn.xz,t*.08)).y-.5)*7.),3.);body+=c*(sl*.45+E*.55)*ca*bed;
  vec3 wc=body*(1.-F)+rf*F+specB(wn,V,uSun,.09,.02)*sl*2.;float men=smoothstep(.0006,.0022,dep)*smoothstep(.0075,.0030,dep)*(1.-smoothstep(.1,.4,w.w));wc+=(irrAvg(vP)*.10+rf*.16)*men;c=mix(c*mix(1.,.72,smoothstep(.0,.0010,dep)),wc,wa);}
 oC=vec4(c,1.);}` });
  fm.uniforms.uLM.value = lm; const fl = new T.Mesh(pg, fm); fl.frustumCulled = false; g.add(fl); const under = [fl]; // 鏡の絵には床を描かない
  { // 屈折用の下絵（半解像度）では床の網目を1/4に間引く
    const lo = new Uint32Array(((F.W - 1) >> 1) * ((F.H - 1) >> 1) * 6); let q = 0; for (let j = 0; j + 2 < F.H; j += 2) for (let i = 0; i + 2 < F.W; i += 2) { const a = j * F.W + i; lo.set([a, a + 2 * F.W, a + 2, a + 2, a + 2 * F.W, a + 2 * F.W + 2], q); q += 6; } const li = new T.BufferAttribute(lo.subarray(0, q), 1), hi = pg.index; g.userData.lod = on => { pg.setIndex(on ? li : hi); lods.forEach(f => f(on)); }; }
  // 氷レンガの窓（内部に奥行きのある半透明ブロック）
  const wm = mat({ vs: `in vec4 aB;out vec3 vP,vN;out vec4 vB;void main(){vP=position;vN=normal;vB=aB;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: /* glsl */`in vec3 vP,vN;in vec4 vB;void main(){vec3 V=normalize(cameraPosition-vP),n=normalize(vN);float id=vB.x;bool bk=vB.w>1.5;vec3 off=vec3(id*7.,id*3.,id*5.);
 vec3 T1=refract(-V,normalize(n+(n3(vP*1.3+off).xyz-.5)*.5+(n3(vP*4.1+off).xyz-.5)*.18),.763);float cl=0.,bb=0.;for(int i=0;i<4;i++){vec3 q=vP+T1*(.03+.06*float(i));vec4 a=n3(q*1.7+off);vec4 b=n3(q*4.3+off*2.);cl+=smoothstep(.40,.80,a.x*.7+b.y*.3);bb+=smoothstep(.45,1.,b.w);}cl*=.25;bb*=.25;
 float h=vP.y,id2=fract(id*7.31),id3=fract(id*13.7);vec3 tone=id2<.5?${O(.93, .030, 215)}:id2<.8?${O(.95, .020, 200)}:${O(.95, .026, 90)};vec3 cool=mix(bk?${O(.925, .034, 215)}:${O(.92, .034, 205)},tone,.45)*(bk?3.25:2.8);vec3 warm=${O(.92, .075, 78)}*3.4;
 float gl=bk?exp(-sq(vP.x*.40)-sq((h-2.9)*.40)):exp(-sq((vP.z+1.2)*.30)-sq((h-3.0)*.34));vec3 L=mix(cool*(.62+.13*h),warm,bk?gl*.16:gl*.78);L*=bk?(.52+.55*gl):(.62+.66*gl);
 // アーチに近い縁は厚い雪が光を遮り、水色に沈む
 float ad=bk?arch2(vP.x,vP.y,2.25,1.45,.9):min(arch2(vP.z+2.95,vP.y,2.35,1.55,1.),arch2(vP.z-3.05,vP.y,2.35,1.55,1.));float rim=smoothstep(-.75,.05,ad+(n3(vP*1.6).x-.5)*.35);L*=mix(vec3(1.),${O(.80, .085, 205)},rim*.80);
 // 奥にもう一層のブロックが透ける（ずれた目地が、にじんで見える）
 {vec3 q=vP+T1*.30;vec2 u=vec2(bk?q.x:q.z,q.y)/vec2(.74,.29)+vec2(.37,.21);u.x+=.5*mod(floor(u.y),2.)+hash1(vec2(floor(u.y),2.))*.6;vec2 f=abs(fract(u)-.5);float jn=max(smoothstep(.40,.5,f.x)*.6,smoothstep(.34,.5,f.y));L*=1.-.10*jn+.10*(hash1(floor(u)+.3)-.5);}
 // ブロックごとの厚み・縦に凍った筋・気泡
 float str=n3(vec3(vP.x*2.6+vP.z*2.6,vP.y*.8,id*9.)).x,str2=n3(vec3(vP.x*.8+vP.z*.8,vP.y*3.1,id*5.)).y;L*=mix(.93,1.06,id3)*mix(.93,1.07,str)*mix(.94,1.06,str2)*mix(1.04,.84,cl)*(1.+.30*bb);
 // 縁: 面取りが光を拾い、目地は薄い水色のにじみ。太さと濃さは場所でばらつく
 float ex=(1.-abs(vB.y))*1.9,ey=1.-abs(vB.z),wj=.10+.13*n3(vec3(vP.x*1.9+vP.z*1.9,vP.y*3.,id)).x,jm=smoothstep(.22,.62,n3(vec3(vP.x*.9+vP.z*.9,vP.y*1.6,3.1)).y);float jt=max(smoothstep(wj,.0,ex)*.55,smoothstep(wj,.0,ey))*(.35+.65*jm);L*=mix(vec3(1.),${O(.74, .070, 215)}*1.06,jt*.62);L*=1.+.12*smoothstep(.28,.10,1.-vB.z)*(1.-jt);
 float nl=.5+.5*dot(n,normalize(vec3(.2,.75,.6)));L*=mix(.90,1.08,nl);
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
    const cr = new T.Mesh(ng, cm); cr.frustumCulled = false; g.add(cr); under.push(cr); }
  return { under, group: g, floorAt, floorMat: fm, snowMat: snow, heights: hh };
}
