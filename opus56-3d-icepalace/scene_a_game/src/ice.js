// 氷: 先に小さく描いた背景（壁・窓・床）を、氷の中を曲がった光の行き先で読んで、向こうが透けてゆがんで見えるようにする。
// 中には白い濁りと細い割れ目、輪郭には映り込み、ひかりをともした数だけ灯るあたたかさ
import { O } from './color.js';
export const ICE = /* glsl */`
#ifndef WOB
#define WOB 1.
#define BLUR .16
#define MILK .15
#endif
uniform float uGlow,uBgOn;uniform sampler2D uBg;uniform mat4 uVP;
/* 氷を抜けた光が向かう先: 部屋の箱に当たる点を画面へ写し、背景の絵を読む。画面の外は焼き込みの映り込みで補う */
vec3 thru(vec3 p,vec3 d,float rough){vec3 e=envR(p,d,rough);if(uBgOn<.5)return e;vec3 lo=vec3(-5.2,.0,-7.0),hi=vec3(5.9,6.2,8.0),t=max((hi-p)/d,(lo-p)/d);float k=clamp(min(t.x,min(t.y,t.z)),.05,9.);vec4 h=uVP*vec4(p+d*k,1.);vec2 u=h.xy/max(h.w,.05)*.5+.5,m=min(u,1.-u);float a=smoothstep(.0,.09,min(m.x,m.y))*step(.05,h.w);vec4 s=textureLod(uBg,clamp(u,.002,.998),rough*5.5);vec3 c=s.rgb/max(1.-max(s.r,max(s.g,s.b)),.03);return mix(e,c,a);}
vec3 iceShade(vec3 p,vec3 q,vec3 n,vec3 gn,vec3 v,vec3 E,float ao,float th,float fr,float cv,float glow){
 float nv=sat(abs(dot(n,v))),F=F_S(.045,nv);vec3 r=reflect(-v,n),t=refract(-v,n,.77);
 vec4 c1=n3((q+t*th*.55)*1.35),c2=n3((q+t*th*.9)*vec3(1.55,.62,1.55));float veil=smoothstep(.46,.96,c1.x*.78+c2.x*.26),crk=smoothstep(.022,.0,abs(c1.y-.5))*smoothstep(.55,.85,c2.z);
 /* 裏の面のゆがみ: ふちほど大きく曲がり、まわりの暗い壁や明るい窓を拾う（氷の輪郭の強い明暗） */
 vec3 d=normalize(mix(-v,t,.75+1.5*sq(1.-nv))+(c2.xyz-.5)*(.10+.16*th)*WOB-n*.10*sq(1.-nv));
 float eg=pow(1.-nv,1.6);vec3 ab=exp(-(th*.95+.10+.62*eg)*vec3(1.62,.42,.29)),bk=thru(p+t*th*.8,d,sat(BLUR+.50*fr+.25*veil))*mix(.72,1.,ao);
 vec3 sl=sunNoSh(p),in_=E*mix(${O(.82, .075, 208)},${O(.96, .020, 215)},veil*.75+fr*.25);
 vec3 c=mix(bk*ab*${O(.97, .02, 200, 1.10)},in_*1.05,sat(MILK+.34*veil+.62*fr+.10*eg));
 c+=sl*(.035+.17*veil+.42*fr*sat(dot(n,uSun)*.7+.3))*mix(ab,vec3(1.),.5);                         /* 朝日が中で散る */
 c+=crk*(E*.45+sl*.2)*.45;
 c+=envR(p,r,mix(.03,.45,fr))*F*mix(1.25,.45,fr)*(.35+.65*ao);
 c+=uSunCol*winMask(p)*specB(n,v,uSun,mix(.13,.5,fr))*1.1;
 c+=${O(.96, .02, 205)}*max(cv,0.)*(.18+.5*lum(E))*(.4+.6*nv);                                     /* 稜線の光 */
 float gl=max(glow,uGlow*.35);c+=${O(.86, .115, 76)}*gl*(.30+.70*veil+.5*(1.-nv))*exp(-th*.4);
 return c;}
`;
