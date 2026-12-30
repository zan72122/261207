// 氷: 部屋の映り込み（反射）と、箱視差つきの屈折像を厚みで青緑に吸収させたものを重ねる。中には白い濁りの筋と、ひかりをともした数だけ灯るあたたかさ
import { O } from './color.js';
export const ICE = /* glsl */`
uniform float uGlow;
vec3 iceShade(vec3 p,vec3 q,vec3 n,vec3 gn,vec3 v,vec3 E,float ao,float th,float fr,float cv,float glow){
 float nv=sat(abs(dot(n,v))),F=F_S(.045,nv);vec3 r=reflect(-v,n),t=refract(-v,n,.77);
 vec4 c1=n3((q+t*th*.55)*1.35),c2=n3((q+t*th*.22)*vec3(5.3,3.1,5.3));float veil=smoothstep(.36,.92,c1.x*.78+c2.x*.26),crk=smoothstep(.035,.0,abs(c1.y-.5))*smoothstep(.45,.75,c2.z);
 vec3 ab=exp(-th*vec3(1.25,.34,.22)),bk=envR(p,normalize(t+(c2.xyz-.5)*.42),.16)*mix(.62,1.,ao);
 vec3 sl=sunNoSh(p),in_=E*mix(${O(.70, .085, 212)},${O(.93, .028, 215)},veil*.75+fr*.25);
 vec3 c=mix(bk*ab*${O(.95, .03, 200, 1.12)},in_*1.05,sat(.16+.48*veil+.52*fr));
 c+=sl*(.10+.22*veil+.40*fr*sat(dot(n,uSun)*.7+.3))*mix(ab,vec3(1.),.5);                          /* 朝日が中で散る */
 c+=crk*(E*.5+sl*.22)*.55;
 c+=envR(p,r,mix(.05,.45,fr))*F*mix(1.,.45,fr)*(.35+.65*ao);
 c+=uSunCol*winMask(p)*specB(n,v,uSun,mix(.16,.5,fr))*.8;
 c+=${O(.96, .02, 205)}*max(cv,0.)*(.18+.5*lum(E))*(.4+.6*nv);                                     /* 稜線の光 */
 float gl=max(glow,uGlow*.35);c+=${O(.86, .115, 76)}*gl*(.30+.70*veil+.5*(1.-nv))*exp(-th*.4);
 return c;}
`;
