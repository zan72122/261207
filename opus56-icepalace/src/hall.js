// 広間: 雪の壁・床・氷レンガの窓（形と光は native/hall.cpp が焼いたもの）
import * as T from 'three';
import { mat, U, halfTex } from './common.js';
import { O } from './color.js';
export const FLOOR = { X0: -6.4, X1: 6.4, Z0: -7.6, Z1: 8.4, W: 320, H: 400 };
export const SIM = { X0: -4.8, Z0: -6.0, S: 9.6, N: 256 };
const SNOW = /* glsl */`
const vec3 SNOWA=${O(.955, .022, 200)},FLOORA=${O(.965, .016, 205)};
const float uRip2=.21;
// 雪面の道具跡（原画の壁の櫛目）。向きが場所ごとに変わる細いさざ波
float rip(vec2 q,float seed){float s=seed*17.;vec2 w=vec2(sin(q.x*.83+s+1.3*sin(q.y*.61+s)),sin(q.y*.97-s+1.1*sin(q.x*.71+s*2.)));float w2=sin(q.x*2.7+s*3.+sin(q.y*3.1))*.5+.5;float a=w.x*1.1+w.y*.8+s;vec2 d=vec2(cos(a),sin(a));float ph=(q.x+.35*sin(q.y*1.3+s))*150.*d.x+(q.y+.35*sin(q.x*1.1-s))*150.*d.y+w2*5.;ph=q.x*118.+q.y*62.+22.*sin(q.x*.9+q.y*1.4+s)+15.*sin(q.y*2.3-q.x*1.2+s*2.)+5.*sin(q.x*7.1+q.y*5.3);float m=smoothstep(-.35,.55,w.x*.6+w.y*.5+.35*sin(q.x*3.9-q.y*3.3+s));return (sin(ph)*.5+.5)*m*(.55+.45*w2);}
vec3 bumpT(vec3 p,vec3 n,float amp,float seed,float fade){vec3 a=abs(n);vec3 T1=a.y>.7?vec3(1,0,0):normalize(cross(vec3(0,1,0),n));vec3 B1=cross(n,T1);vec2 q=a.y>.7?p.xz:(a.x>a.z?p.zy:p.xy);float e=.004;
 vec2 du=a.y>.7?vec2(T1.x,T1.z):(a.x>a.z?vec2(T1.z,T1.y):vec2(T1.x,T1.y)),dv=a.y>.7?vec2(B1.x,B1.z):(a.x>a.z?vec2(B1.z,B1.y):vec2(B1.x,B1.y));
 float h0=rip(q,seed),hu=rip(q+du*e,seed),hv=rip(q+dv*e,seed);float g0=n3(p*3.1).z,gu=n3((p+T1*.006)*3.1).z,gv=n3((p+B1*.006)*3.1).z;float g1=n3(p*.9).y,g1u=n3((p+T1*.03)*.9).y,g1v=n3((p+B1*.03)*.9).y;
 return normalize(n-(T1*((hu-h0)*uRip2*fade+(gu-g0)*.35*fade+(g1u-g1)*.9)+B1*((hv-h0)*uRip2*fade+(gv-g0)*.35*fade+(g1v-g1)*.9))*amp);}
// 雪の結晶のきらめき（離散セルごとの向き）
vec3 glint(vec3 p,vec3 n,vec3 v,vec3 l,vec3 lc,float dist){float s=0.;for(int k=0;k<2;k++){float sc=k==0?150.:70.;vec3 c=floor(p*sc),f=fract(p*sc)-.5;vec3 h=hash33(c+float(k)*19.);vec3 m=normalize(n*1.2+(h-.5)*2.2);float d=sat(dot(m,normalize(v+l)));float r=length(f-(hash33(c+7.)-.5)*.6);s+=step(.80,h.x)*pow(d,220.)*smoothstep(.42,.1,r);}return lc*s*38.*smoothstep(11.,2.5,dist);}
vec3 shadeSnow(vec3 p,vec3 n,vec3 gn,vec3 E,float ao,vec3 alb,vec3 v,float dist){float oc=occl(p,gn);vec3 sl=sunLight(p+gn*.012,5.);float nl=dot(n,uSun);
 vec3 dif=aoTint(E,sat(ao*1.05)*oc)*(1.+.55*(dot(n-gn,normalize(vec3(.6,.75,.35)))));dif+=sl*(max(nl,0.)*.86+.14*sat(nl*.5+.5));
 vec3 c=alb*dif;float fr=pow(1.-sat(dot(n,v)),4.);c+=envR(p,reflect(-v,n),.72)*(.02+.14*fr)*ao*oc;c+=glint(p,n,v,uSun,sl,dist)+glint(p,n,v,normalize(vec3(.55,.7,-.2)),E*.10,dist);return c;}
`;
const VS = `in vec4 aL;out vec3 vP,vN;out vec4 vL;void main(){vP=position;vN=normal;vL=vec4(aL.rgb*aL.rgb,aL.a*aL.a);gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`;
export function buildHall(pk) {
  const g = new T.Group(), snow = mat({ vs: VS, fs: SNOW + /* glsl */`in vec3 vP,vN;in vec4 vL;void main(){vec3 v=cameraPosition-vP;float d=length(v);v/=d;vec3 gn=normalize(vN);vec3 n=bumpT(vP,gn,1.,.2,smoothstep(16.,5.,d));oC=vec4(shadeSnow(vP,n,gn,vL.rgb,vL.a,SNOWA,v,d),1.);}` });
  for (const k of ['hallBack', 'hallSide']) { const m = new T.Mesh(pk.geo(k, { l: 'aL' }), snow); m.frustumCulled = false; g.add(m); }
  // 床
  const F = FLOOR, lm = halfTex(pk.arr('floor.l'), F.W, F.H), hh = pk.f32('floor.h'), pg = new T.BufferGeometry(), P = new Float32Array(F.W * F.H * 3), ix = new Uint32Array((F.W - 1) * (F.H - 1) * 6);
  for (let j = 0, k = 0; j < F.H; j++) for (let i = 0; i < F.W; i++, k++) { P[k * 3] = F.X0 + (F.X1 - F.X0) * i / (F.W - 1); P[k * 3 + 1] = hh[k]; P[k * 3 + 2] = F.Z0 + (F.Z1 - F.Z0) * j / (F.H - 1); }
  for (let j = 0, q = 0; j < F.H - 1; j++) for (let i = 0; i < F.W - 1; i++) { const a = j * F.W + i; ix.set([a, a + F.W, a + 1, a + 1, a + F.W, a + F.W + 1], q); q += 6; }
  pg.setAttribute('position', new T.BufferAttribute(P, 3)); pg.setIndex(new T.BufferAttribute(ix, 1)); pg.computeVertexNormals();
  const floorAt = (x, z) => { const u = (x - F.X0) / (F.X1 - F.X0) * (F.W - 1), v = (z - F.Z0) / (F.Z1 - F.Z0) * (F.H - 1), i = Math.max(0, Math.min(F.W - 2, u | 0)), j = Math.max(0, Math.min(F.H - 2, v | 0)), a = u - i, b = v - j, k = j * F.W + i; return (hh[k] * (1 - a) + hh[k + 1] * a) * (1 - b) + (hh[k + F.W] * (1 - a) + hh[k + F.W + 1] * a) * b; };
  const SIMG = `const vec2 S0=vec2(${SIM.X0.toFixed(2)},${SIM.Z0.toFixed(2)});const float SS=${SIM.S.toFixed(2)},SN=${SIM.N}.;`;
  const fm = mat({ uniforms: { uLM: { value: lm } }, defines: { FLOORM: 1 },
    vs: `uniform sampler2D uWaterT;out vec3 vP,vN;out vec2 vS;${SIMG}void main(){vec3 p=position;vN=normal;vS=(p.xz-S0)/SS;if(vS.x>0.&&vS.y>0.&&vS.x<1.&&vS.y<1.){vec4 w=texture(uWaterT,vS);p.y+=w.x-.018*w.y;}vP=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fs: SNOW + SIMG + /* glsl */`in vec3 vP,vN;in vec2 vS;uniform sampler2D uLM,uWaterT,uRefr,uRefD;uniform vec4 uRip[8];uniform mat4 uVP;uniform float uPass;uniform vec2 uRes;
vec4 lm(vec2 xz){vec2 u=(xz-vec2(${F.X0.toFixed(2)},${F.Z0.toFixed(2)}))/vec2(${(F.X1 - F.X0).toFixed(2)},${(F.Z1 - F.Z0).toFixed(2)});return texture(uLM,(u*vec2(${F.W - 1}.,${F.H - 1}.)+.5)/vec2(${F.W}.,${F.H}.));}
vec4 bic(sampler2D t,vec2 u){vec2 s=u*SN-.5,f=fract(s);s-=f;vec2 f2=f*f,f3=f2*f;vec2 w0=f2-.5*(f3+f),w1=1.5*f3-2.5*f2+1.,w3=.5*(f3-f2),w2=1.-w0-w1-w3;w0=(1.-f)*(1.-f)*(1.-f)/6.;w1=(4.-6.*f2+3.*f3)/6.;w3=f3/6.;w2=1.-w0-w1-w3;vec2 g0=w0+w1,g1=w2+w3,h0=(s-.5+w1/g0)/SN,h1=(s+1.5+w3/g1)/SN;h0+=0./SN;return (texture(t,vec2(h0.x,h0.y)+vec2(0.)/SN)*g0.x+texture(t,vec2(h1.x,h0.y))*g1.x)*g0.y+(texture(t,vec2(h0.x,h1.y))*g0.x+texture(t,vec2(h1.x,h1.y))*g1.x)*g1.y;}
vec3 ground(vec3 p,float wet){vec4 a=n3(p*.55),b=n3(p*2.7),c=n3(p*7.);vec3 soil=mix(${O(.30, .040, 62)},${O(.42, .055, 70)},b.x);vec3 moss=mix(${O(.50, .110, 136)},${O(.70, .145, 122)},sat(b.y*.7+c.z*.5));vec3 g=mix(soil,moss,smoothstep(.22,.50,a.x*.6+b.z*.4));return g*(.7+.6*c.x)*mix(1.,.62,wet);}
vec3 ssr(vec3 p,vec3 r,float rough){vec3 e=envR(p,r,rough);if(uPass<.5)return e;float st=.10;vec3 q=p;for(int i=0;i<22;i++){q+=r*st;st*=1.20;vec4 c=uVP*vec4(q,1.);vec2 u=c.xy/c.w*.5+.5;if(c.w<0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.)break;float zb=texture(uRefD,u).r;float zs=c.z/c.w*.5+.5;float lb=.1*60./(60.-zb*59.9),ls=c.w;if(ls>lb+.01&&ls<lb+max(st*1.4,.35)){vec2 ed=smoothstep(vec2(0.),vec2(.06),u)*smoothstep(vec2(0.),vec2(.06),1.-u);return mix(e,textureLod(uRefr,u,2.2).rgb,ed.x*ed.y*.85*(1.-smoothstep(.45,1.,(ls-lb)/max(st*1.4,.35))));}}return e;}
void main(){vec3 V=cameraPosition-vP;float d=length(V);V/=d;vec3 gn=normalize(vN);vec4 L=lm(vP.xz);vec4 w=vec4(0.);vec2 gw=vec2(0.),gm=vec2(0.);
 if(vS.x>.01&&vS.y>.01&&vS.x<.99&&vS.y<.99){w=bic(uWaterT,vS);float e=1./SN;vec4 wx=bic(uWaterT,vS+vec2(e,0.))-bic(uWaterT,vS-vec2(e,0.)),wy=bic(uWaterT,vS+vec2(0.,e))-bic(uWaterT,vS-vec2(0.,e));gw=vec2(wx.x,wy.x)/(2.*e*SS);gm=vec2(wx.y,wy.y)/(2.*e*SS);}
 float fr=smoothstep(16.,4.,d);
 float nz=n3(vP*1.9).x*.5+n3(vP*5.1).z*.5;float melt=smoothstep(.34,.62,w.y+(nz-.5)*.42*step(.02,w.y));
 vec3 bn=normalize(gn+vec3(gm.x,0.,gm.y)*.05*(1.-melt));vec3 n=bumpT(vP,bn,1.,.6,fr*(1.-smoothstep(.0,.25,w.y)));
 float ao=L.a;vec3 E=L.rgb;float wetS=smoothstep(.02,.30,w.y);vec3 snowA=mix(FLOORA,${O(.86, .045, 205)},wetS*.75);
 vec3 c;
 if(melt<.999)c=shadeSnow(vP,n,bn,E,ao,snowA,V,d);
 if(melt>.001){vec3 pp=vP;float dp=max(w.x,0.);vec3 T1=refract(-V,vec3(0.,1.,0.),.75);pp+=T1*dp*1.5;vec3 g=ground(pp,1.);float oc=occl(vP,gn)*mix(1.,.42,w.w);vec3 sl=sunLight(vP+vec3(0.,.01,0.),5.);float bmp=n3(pp*4.).x-n3((pp+vec3(.02,0.,.01))*4.).x;vec3 gc=g*(aoTint(E,ao*oc)+sl*max(uSun.y+bmp*1.8,0.));c=mix(c,gc,melt);}
 // 水の層（厚みのある水面: フレネル反射＋吸収＋メニスカス）
 float dep=w.x;float wa=smoothstep(.0008,.0032,dep)*(1.-.72*smoothstep(.12,.55,w.w));
 if(wa>.001){vec2 rp=vec2(0.);float t=uTime;vec4 r1=n3(vec3(vP.xz*.9+vec2(t*.013,-t*.017),t*.03)),r2=n3(vec3(vP.xz*2.3-vec2(t*.03,t*.02),t*.05));rp=(vec2(r1.x,r1.y)-.5)*.05+(vec2(r2.x,r2.y)-.5)*.035;for(int i=0;i<8;i++){vec4 q=uRip[i];float a=t-q.z;if(a>2.2||a<0.)continue;vec2 e=vP.xz-q.xy;float l=length(e),k=l-a*.16;rp+=e/(l+1e-4)*sin(k*150.)*exp(-sq(k*26.))*exp(-a*1.8)*.42*q.w;}vec3 wn=normalize(vec3(-gw.x*1.6+rp.x,1.,-gw.y*1.6+rp.y));
  float F=F_S(.02,sat(dot(wn,V)));vec3 R=reflect(-V,wn);R.y=abs(R.y);vec3 rf=ssr(vP,R,.05);vec3 ab=exp(-dep*vec3(9.,2.6,2.0)*2.2);vec3 sl=sunLight(vP+vec3(0.,.01,0.),4.);
  vec3 body=c*ab+irrAvg(vP)*(1.-ab)*${O(.70, .07, 205)}*.6;float ca=pow(sat(1.-abs(n3(vec3(vP.xz*1.3+wn.xz*.8,t*.05)).x-.5)*5.),3.);body+=c*sl*ca*.35;
  vec3 wc=body*(1.-F)+rf*F+specB(wn,V,uSun,.09,.02)*sl*2.;c=mix(c*mix(1.,.80,wa),wc,wa);}
 oC=vec4(c,1.);}` });
  fm.uniforms.uLM.value = lm; const fl = new T.Mesh(pg, fm); fl.frustumCulled = false; g.add(fl);
  // 氷レンガの窓（内部に奥行きのある半透明ブロック）
  const wm = mat({ vs: `in vec4 aB;out vec3 vP,vN;out vec4 vB;void main(){vP=position;vN=normal;vB=aB;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
    fs: /* glsl */`in vec3 vP,vN;in vec4 vB;void main(){vec3 V=normalize(cameraPosition-vP),n=normalize(vN);float id=vB.x;bool bk=vB.w>1.5;vec3 off=vec3(id*7.,id*3.,id*5.);
 vec3 T1=refract(-V,normalize(n+(n3(vP*1.3+off).xyz-.5)*.25),.763);float cl=0.,bb=0.;for(int i=0;i<4;i++){vec3 q=vP+T1*(.04+.055*float(i));vec4 a=n3(q*1.7+off);vec4 b=n3(q*4.3+off*2.);cl+=smoothstep(.45,.85,a.x*.7+b.y*.3);bb+=smoothstep(.45,1.,b.w);}cl*=.25;bb*=.25;
 float h=vP.y;vec3 cool=bk?${O(.90, .045, 222)}*2.5:${O(.90, .035, 205)}*2.6;vec3 warm=${O(.92, .075, 78)}*3.1;
 float gl=bk?exp(-sq(vP.x*.42)-sq((h-2.7)*.42)):exp(-sq((vP.z+1.2)*.30)-sq((h-3.0)*.34));vec3 L=mix(cool*(.62+.12*h),warm,bk?gl*.42:gl*.78);L*=bk?(.62+.62*gl):(.75+.55*gl);
 L*=.80+.34*id;L*=mix(1.,.74,cl)*(1.+.25*bb);float ex=1.-abs(vB.y),ey=1.-abs(vB.z);float e=min(ex*3.2,ey);L*=mix(.60,1.,smoothstep(0.,.10,e))*(1.+.30*smoothstep(.22,.08,e)*smoothstep(.02,.09,e));
 float F=F_S(.018,sat(dot(n,V)));vec3 c=L*(1.-F)+envR(vP,reflect(-V,n),.12)*F;oC=vec4(c,1.);}` });
  const wg = pk.geo('windows', { a: 'aB' }); const wmsh = new T.Mesh(wg, wm); wmsh.frustumCulled = false; g.add(wmsh);
  // 目地の奥の光（レンガの背後の氷の層）
  const bm = mat({ side: T.DoubleSide, vs: `out vec3 vP;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`, fs: `in vec3 vP;void main(){float k=n3(vP*.8).x;oC=vec4(mix(${O(.80, .05, 215)},${O(.88, .06, 80)},k)*(1.1+.5*k),1.);}` });
  for (const [x, z, w, d] of [[6.36, -2.95, .16, 5.6], [6.36, 3.05, .16, 5.6], [0, -7.56, 5.4, .16]]) { const m = new T.Mesh(new T.BoxGeometry(w, 5.6, d), bm); m.position.set(x, 2.6, z); g.add(m); }
  return { group: g, floorAt, floorMat: fm, snowMat: snow, heights: hh };
}
