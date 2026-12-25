// princess.js — the small princess of B1: skin, satin, shimmering tulle, pearls, long loose hair; lit by the sun through the water, the light of the hall and the open clam
import * as THREE from 'three';
import { mat, U, SUN, ok, lc } from './glsl.js';
export const H = { heroM: { value: new THREE.Matrix4() }, uVel: { value: new THREE.Vector3() }, uSpinV: { value: 0 }, uSway: { value: .5 }, uCamR: { value: new THREE.Vector3(1, 0, 0) }, uCamU: { value: new THREE.Vector3(0, 1, 0) }, uHandG: { value: 0 }, tEmb: { value: null } };
export const heroMatrix = H.heroM.value;
const MOVE = /* glsl */`
uniform vec3 uVel;uniform float uSway,uSpinV;uniform mat4 heroM;uniform float uHandG;
// under water everything soft trails behind and settles slowly
vec3 sway(vec3 p){float t=uTime;float w=smoothstep(.98,.0,p.y);float a=atan(p.x,p.z);vec3 o=vec3(0.);float amp=.004+.014*uSway;o.x+=sin(t*.9+p.y*2.6+a)*amp*w;o.z+=cos(t*.75+p.y*2.2+a*1.3)*amp*w;o.xz+=uVel.xz*-.16*w*w;o.xz+=vec2(-p.z,p.x)*uSpinV*-.10*w*w;o.xz+=p.xz*w*w*.028*sin(t*.8+a*2.);
 float hb=smoothstep(1.34,.95,p.y)*smoothstep(-.02,-.10,p.z-p.x*.0)*step(.88,p.y);hb=max(hb,smoothstep(1.30,1.0,p.y)*smoothstep(.10,.20,length(p.xz))*step(.9,p.y));o.x+=sin(t*.8+p.y*6.)*.010*hb*(1.+uSway);o.z+=cos(t*.65+p.y*5.)*.006*hb;o.xz+=uVel.xz*-.07*hb;return p+o;}`;
const VS = /* glsl */`
in vec4 color;in vec4 _bent;in vec4 _tang;out vec3 vW,vN,vB,vP,vT;out vec4 vC;out vec2 vUv;out float vA;flat out int vM;` + MOVE + /* glsl */`
void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;vec3 q=sway(p);mat3 R=mat3(heroM);vec4 w=heroM*vec4(q,1.);vW=w.xyz;vP=p;vN=R*normal;vB=R*_bent.xyz;vT=R*_tang.xyz;vA=_bent.w;vC=color;vUv=uv;vM=int(_tang.w*127.+.5);gl_Position=projectionMatrix*viewMatrix*w;}`;
const LIGHT = /* glsl */`
in vec3 vW,vN,vB,vP,vT;in vec4 vC;in vec2 vUv;in float vA;flat in int vM;uniform float uHandG;
struct Lt{vec3 amb,sun;float ns;vec3 k;};
Lt lights(vec3 n,vec3 b,float ao,float wrap){Lt o;o.amb=(irr(normalize(mix(n,b,.45)))*1.18+${lc(.050, 66, .18)}*sat(.5+.5*n.y))*ao;vec3 bn=normalize(mix(n,b,.25));o.amb+=(${lc(.050, 66, .98)}*max(0.,(dot(bn,vec3(-.4879,.4879,.7239))+wrap)/(1.+wrap))+${lc(.060, 288, .61)}*max(0.,dot(bn,vec3(.5855,.5297,-.6134)))+${lc(.045, 200, .19)}*max(0.,dot(bn,vec3(.5723,.1506,.7831))))*smoothstep(.0,.55,ao);o.ns=dot(n,uSun);float vis=sunNear(vW,n)*smoothstep(-.35,.35,dot(b,uSun)+ao*1.0-.75);float f=mix(1.,sunFlag(vW,vec3(0.,1.,0.)),.55);o.sun=SUNE*vis*f*max(0.,(o.ns+wrap)/(1.+wrap));o.k=clamLight(vW,n,.35)*mix(.4,1.,ao);vec3 h=(vec3(-.32,1.62,.30));vec3 d=h-vP;/* the small glow of the pearl over her hand */o.k+=${lc(.06, 60, .22)}*uHandG*max(0.,.4+.6*dot(normalize(d),normalize(vN)))/(dot(d,d)+.05);return o;}
vec3 kaj(vec3 T,vec3 n,vec3 V,float sh,float p){vec3 t=normalize(T+n*sh),h=normalize(V+uSun);float s=dot(t,h);return SUNE*pow(sqrt(max(0.,1.-s*s)),p);}
`;
const mk = o => mat({ vs: o.vs || VS, fs: o.fs, uniforms: { ...H }, opts: { side: THREE.DoubleSide, ...(o.opts || {}) } });
const PICK = `if(uPick>.5){oC=vec4(idCol(HERO),1.);return;}`;
export const bodyMat = id => mk({ fs: LIGHT + /* glsl */`
#define HERO ${id + 1}
void main(){${PICK}vec3 V=normalize(cameraPosition-vW),n=normalize(vN),b=normalize(vB+n*.001);if(dot(n,V)<0.)n=-n;float ao=clamp(vA,0.,1.),nv=sat(dot(n,V));vec3 a=vC.rgb*vC.rgb,R=reflect(-V,n),c;
 if(vM==0){vec3 sc=vec3(.42,.20,.12);Lt t=lights(n,b,ao,0.);float vis=sunNear(vW,n)*smoothstep(-.35,.35,dot(b,uSun)+ao-.75);vec3 d=t.amb*vec3(1.05,1.,.98)+t.k+SUNE*.80*vis*max(vec3(0.),(vec3(t.ns)+sc)/(1.+sc));c=a*d/PI+(envT(R,6.)*ao*.55+sunSpec(n,V,.42)*vis*.5)*(.030+.30*pow(1.-nv,5.))*3.;c+=a*t.amb*vec3(.10,.03,.01)/PI;}
 else if(vM==1){Lt t=lights(n,b,ao,.18);c=a*(t.amb+t.sun+t.k)/PI;float F=.05+.55*pow(1.-nv,4.);c+=envT(R,5.)*ao*(a*.42+F*.35)+sunSpec(n,V,.34)*t.sun/(SUNE+1e-4)*(a*3.+.8);c+=a*(t.amb+t.sun*.4)*pow(1.-nv,2.5)*.35/PI;}
 else if(vM==5){Lt t=lights(n,b,ao,.2);c=a*(t.amb+t.sun+t.k)/PI+envT(R,4.)*a*.55*ao+sunSpec(n,V,.30)*a*3.*t.sun/(SUNE+1e-4);}
 else if(vM==6){Lt t=lights(n,b,ao,0.);c=a*(envT(R,2.6)*1.15*ao+(t.amb+t.sun)*.10+t.k*.3)+a*sunSpec(n,V,.24)*7.*step(.01,t.sun.g);}
 else if(vM==7){Lt t=lights(n,b,ao,.3);vec3 p=film(a,.8,8.,nv,vP.y*30.+vP.x*20.);c=p*(t.amb+t.sun+t.k)/PI+envT(R,2.2)*(.06+.6*pow(1.-nv,4.))*ao+sunSpec(n,V,.12)*step(.01,t.sun.g);}
 else if(vM==8){float tw=.55+.45*sin(uTime*1.6+dot(R,vec3(17.,11.,23.))*3.);c=a*(envT(R,3.2)*.75+envT(refract(-V,n,.6),4.)*.45+irr(n)*.16)*(.5+.5*ao)+SUNE*pow(sat(dot(R,uSun)),160.)*2.*tw;}
 else if(vM==9){Lt t=lights(n,b,max(ao,.5),.25);c=a*(t.amb+t.sun*.8+t.k)/PI;c*=mix(.62,1.,smoothstep(.15,.65,ao));}
 else{Lt t=lights(n,b,ao,.2);c=a*(t.amb+t.sun+t.k)/PI;}
 oC=vec4(water(c,vW),1.);}` });
export const veilMat = id => mk({ fs: LIGHT + /* glsl */`
#define HERO ${id + 1}
uniform sampler2D tEmb;
void main(){${PICK}vec3 V=normalize(cameraPosition-vW),n=normalize(vN),b=normalize(vB+n*.001);if(dot(n,V)<0.)n=-n;float ao=clamp(vA,.12,1.),nv=sat(dot(n,V));vec3 a=vC.rgb*vC.rgb;float ek=0.;
 // shells, stars and coral sprigs worked in pearl thread: the embroidery of B1, drawn over the cloth
 if(vM==2){vec3 e=texture(tEmb,vUv).rgb;ek=smoothstep(.04,.7,e.r)*.96;if(ek>.01){vec2 g=(e.gb*255.-127.5)/42.;vec3 tt=normalize(cross(vec3(0.,1.,0.),n)+vec3(1e-4,0.,0.)),bb=cross(n,tt);n=normalize(n+ek*(-tt*g.x*.30+bb*g.y*.30));}}
 Lt t=lights(n,b,ao,mix(.55,.1,ek));
 // fine net: the more it is seen from the side, the more threads lie behind one another
 float th=vM==2?.115:vM==3?.40:.62;float al=1.-pow(1.-th,1./max(.13,nv));if(vM==4){vec2 q=vP.xz*0.+vec2(atan(vP.x,vP.z)*24.,vP.y*150.);float k=smoothstep(.25,.6,abs(sin(q.x)*sin(q.y))+.35*n4(vP*90.).x);al*=mix(.55,1.,k);}
 if(ek>0.){al=max(al,ek);a=mix(a,mix(${ok(.915, .022, 300)},${ok(.945, .020, 236)},smoothstep(.35,.9,vUv.y))*mix(.62,.80,ek),ek/max(al,.001));}
 float ph=8.*(1.-nv)+vP.y*3.+n4(vP*3.).x*2.;a=a*(1.+.10*vec3(cos(ph),cos(ph-2.1),cos(ph+2.1)));
 vec3 c=a*(t.amb*1.05+t.sun+SUNE*.30*max(0.,-t.ns)*step(.01,t.sun.g+.02)+t.k)/PI;c+=envT(reflect(-V,n),5.)*.05*ao+a*(t.amb)*pow(1.-nv,3.)*.35/PI;if(ek>0.)c+=ek*(envT(reflect(-V,n),4.)*.16*ao+sunSpec(n,V,.28)*2.2*step(.01,t.sun.g)*sat(t.sun.g));
 oC=vec4(water(c,vW),min(al,.97));}`, opts: { transparent: true, depthWrite: false } });
export const hairMat = id => mk({ fs: LIGHT + /* glsl */`
#define HERO ${id + 1}
vec3 hairCol(float tone,float r,float t){vec3 c=mix(${ok(.375, .046, 63)},${ok(.625, .074, 75)},smoothstep(.05,.95,tone+.22*(r-.5)+.10*t));c=mix(${ok(.305, .036, 60)},c,smoothstep(0.,.14,t));return mix(c,${ok(.665, .070, 77)},.35*smoothstep(.65,1.,t));}
void main(){${PICK}vec3 V=normalize(cameraPosition-vW),n=normalize(vN),b=normalize(vB+n*.001),T=normalize(vT+1e-5);float ao=clamp(vA,.16,1.);
 if(vM==13){Lt t=lights(n,b,1.,.4);vec3 a=vC.rgb*vC.rgb;oC=vec4(water(a*(t.amb+t.sun)/PI,vW),1.);return;}
 float r=.5,tone=sat(vC.r),al=sat(vC.g),str=1.;if(vM==11){float a1=n4(vP*vec3(520.,60.,520.)).x*.5+.5,a2=n4(vP*vec3(150.,26.,150.)+5.).y*.5+.5;r=.3+.5*a1;str=.66+.26*a1+.18*a2;}else{r=sat(vUv.x);str=.84+.30*r;}
 float fw=length(fwidth(vP));float far=smoothstep(.0006,.0026,fw);r=mix(r,.5,far*.7);str=mix(str,1.,far*.7);
 Lt t=lights(n,b,ao,.45);float vis=sunNear(vW,n)*smoothstep(-.35,.4,dot(b,uSun)+ao-.7);vec3 a=hairCol(tone,r,al)*str;vec3 c=a*vec3(1.08,1.,.94)*(t.amb*.80+t.sun*.70+t.k)/PI*mix(.66,1.,ao);
 c+=kaj(T,n,V,-.10+.14*(r-.5),90.)*vis*.040+kaj(T,n,V,.12+.14*(r-.5),22.)*vis*a*.42;vec3 R=reflect(-V,normalize(n-T*dot(n,T)));c+=envT(R,5.)*ao*(a*.22+.014);c+=a*irr(V)*pow(1.-sat(dot(n,V)),3.)*.20;
 oC=vec4(water(c,vW),1.);}` });
export const corneaMat = id => mk({ fs: LIGHT + /* glsl */`
#define HERO ${id + 1}
uniform vec3 uCamR,uCamU;
void main(){${PICK}vec3 n=normalize(vN),V=normalize(cameraPosition-vW);float nv=sat(dot(n,V));vec3 R=reflect(-V,n);vec3 k=normalize(uCamR*-.40+uCamU*.60+V);vec3 s=envT(R,1.5)*(.03+.5*pow(1.-nv,5.))+${lc(.03, 80, 3.2)}*pow(sat(dot(n,k)),900.)+SUNE*pow(sat(dot(R,uSun)),500.)*.5;oC=vec4(s,0.);}`, opts: { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor } });
export const depthMat = () => new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: 'precision highp float;uniform float uTime;in vec4 _tang;out float vK;out vec3 vP;' + MOVE + `void main(){vec3 p=(modelMatrix*vec4(position,1.)).xyz;int m=int(_tang.w*127.+.5);vK=m==2?.35:m==3?.6:1.;vP=p;gl_Position=projectionMatrix*viewMatrix*heroM*vec4(sway(p),1.);}`, fragmentShader: `precision highp float;in float vK;in vec3 vP;out vec4 o;float h(vec3 p){return fract(sin(dot(floor(p),vec3(12.9,78.2,37.7)))*43758.5);}void main(){if(h(vP*260.)>vK)discard;o=vec4(1.);}`, side: THREE.DoubleSide, uniforms: { ...U, ...H } });
export const mirrorMat = () => mk({ fs: LIGHT + /* glsl */`
void main(){if(vW.y<.022||uPick>.5)discard;vec3 V=normalize(cameraPosition-vW),n=normalize(vN),b=normalize(vB+n*.001);if(dot(n,V)<0.)n=-n;vec3 a=vC.rgb*vC.rgb;if(vM==11||vM==12)a=mix(${ok(.40, .05, 63)},${ok(.60, .072, 74)},sat(vC.r));Lt t=lights(n,b,clamp(vA,.1,1.),.25);oC=vec4(water(a*(t.amb+t.sun+t.k)/PI*1.15+envT(reflect(-V,n),6.)*.05,vW),1.);}` });
