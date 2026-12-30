import * as THREE from 'three';
import {EGGS} from '../game/layout.js';import {VOLS} from '../core/light.js';
// 全部の材質が同じ光を読む。uniform も一組だけ
export const G={
  uT:{value:0},uEye:{value:new THREE.Vector3()},
  uSunD:{value:new THREE.Vector3(.5,.7,.5)},uSunC:{value:new THREE.Vector3(1,1,1)},
  uAmbU:{value:new THREE.Vector3()},uAmbD:{value:new THREE.Vector3()},uMin:{value:new THREE.Vector3(.02,.017,.026)},
  uLampP:{value:new THREE.Vector3()},uLampD:{value:new THREE.Vector3(0,0,1)},uLampC:{value:new THREE.Vector3()},
  uSh:{value:null},uShM:{value:new THREE.Matrix4()},uShOn:{value:0},
  uVol:{value:null},uVO:{value:new THREE.Vector3()},uVS:{value:22.4},uSky:{value:null},
  uWob:{value:[0,1,2,3,4,5].map(()=>new THREE.Vector4(0,-99,0,9))},
  uEgg:{value:EGGS.map(e=>new THREE.Vector4(...e.c,e.t))},uEggR:{value:EGGS.map(e=>new THREE.Vector3(...e.r))},
  uOpen:{value:0},uFill:{value:0},uBreath:{value:0},uFogC:{value:new THREE.Vector3()},uFogK:{value:.006},
  uHint:{value:new THREE.Vector4(0,-99,0,0)},uWave:{value:new THREE.Vector4(0,0,0,-1)},
};
export const COMMON=/*glsl*/`
uniform float uT;uniform vec3 uEye,uSunD,uSunC,uAmbU,uAmbD,uMin,uLampP,uLampD,uLampC;
uniform highp sampler2DShadow uSh;uniform mat4 uShM;uniform float uShOn;
uniform highp sampler3D uVol;uniform vec3 uVO;uniform float uVS;uniform sampler2D uSky;
uniform vec4 uEgg[4];uniform vec3 uEggR[4];uniform float uOpen,uFill,uBreath,uFogK;uniform vec3 uFogC;uniform vec4 uHint;
#define PI 3.14159265
float sat(float x){return clamp(x,0.,1.);}
float hash12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float hash13(vec3 q){q=fract(q*.1031);q+=dot(q,q.zyx+31.32);return fract((q.x+q.y)*q.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(mix(hash13(i),hash13(i+vec3(1,0,0)),f.x),mix(hash13(i+vec3(0,1,0)),hash13(i+vec3(1,1,0)),f.x),f.y),mix(mix(hash13(i+vec3(0,0,1)),hash13(i+vec3(1,0,1)),f.x),mix(hash13(i+vec3(0,1,1)),hash13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float shadowAt(vec3 p,vec3 n){if(uShOn<.5)return 1.;vec4 q=uShM*vec4(p+n*.045,1.);vec3 c=q.xyz/q.w;
 vec2 e=min(c.xy,1.-c.xy);if(min(e.x,e.y)<.002||c.z>1.)return 1.;c.z-=.0007;
 float a=hash12(gl_FragCoord.xy)*6.283;vec2 r=vec2(cos(a),sin(a))*(1.3/2048.);
 return .25*(texture(uSh,vec3(c.xy+r,c.z))+texture(uSh,vec3(c.xy-r,c.z))+texture(uSh,vec3(c.xy+vec2(-r.y,r.x)*1.7,c.z))+texture(uSh,vec3(c.xy-vec2(-r.y,r.x)*1.7,c.z)));}
vec4 volAt(vec3 p){vec3 q=(p-uVO)/uVS;vec3 e=abs(q-.5);float m=max(e.x,max(e.y,e.z));vec4 v=textureLod(uVol,q,0.);v*=v;v.rgb*=${VOLS.toFixed(1)};return mix(v,vec4(0,0,0,q.y<.4?v.a:1.),smoothstep(.47,.5,m));}
vec2 dirUV(vec3 d){return vec2(atan(d.z,d.x)/6.2831853+.5,asin(clamp(d.y,-1.,1.))/PI+.5);}
vec3 skyAt(vec3 d,float lod){return textureLod(uSky,dirUV(d),lod).rgb;}
struct Surf{vec3 alb;vec3 n;float rough;float spec;float metal;float ao;float wrap;float sheen;vec3 em;float trans;};
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
vec3 lightS(Surf s,vec3 L,vec3 V,vec3 C){
 float nl=dot(s.n,L),w=sat((nl+s.wrap)/(1.+s.wrap));w*=mix(1.,w,s.wrap);
 vec3 H=normalize(L+V);float nh=sat(dot(s.n,H)),nv=sat(dot(s.n,V))+.05,vh=sat(dot(V,H)),a=max(.03,s.rough*s.rough);
 vec3 F0=mix(vec3(.04*s.spec),s.alb,s.metal);vec3 F=F0+(1.-F0)*pow(1.-vh,5.)*s.spec;float k=(s.rough+1.);k=k*k*.125;float nlp=max(nl,0.);
 float vis=.25/((nlp*(1.-k)+k)*(nv*(1.-k)+k));
 vec3 d=s.alb*(1.-s.metal)*w;d+=s.alb*s.trans*pow(sat(dot(-V,L)*.6+.4),3.)*sat(-nl*.8+.4);
 return C*(d+F*ggx(nh,a)*vis*nlp);}
vec3 shade(Surf s,vec3 P){
 vec3 V=normalize(uEye-P);vec3 col=s.em;
 vec4 v0=volAt(P+s.n*.42),v1=volAt(P+s.n*1.25);float sky=v0.a*.6+v1.a*.4;vec3 glow=v0.rgb*.55+v1.rgb*.45;
 float nv=sat(dot(s.n,V)),ao=s.ao,fr=pow(1.-nv,4.);
 // 日の光
 float sh=sky>.03?shadowAt(P,s.n):0.;if(sh>0.)col+=lightS(s,uSunD,V,uSunC)*sh*mix(.65,1.,ao);
 // ランプ
 vec3 l=uLampP-P;float d2=dot(l,l);l/=sqrt(d2);float cone=smoothstep(.30,.86,dot(-l,uLampD))*.8+.2;col+=lightS(s,l,V,uLampC)*cone*mix(.55,1.,ao)/(1.+d2*.22)*exp(-d2*.012);
 // まわりの光：空・地面の照り返し・色つきの光
 float up=s.n.y*.5+.5;vec3 amb=mix(uAmbD,uAmbU,up)*sky*mix(ao,1.,.12)+glow*mix(ao,1.,.35)+uMin*(.6+.4*up)*(.4+.6*ao);
 col+=s.alb*(1.-s.metal)*amb;col+=s.sheen*fr*s.alb*(amb*1.6+uSunC*sh*.12);
 // 映りこみ
 vec3 R=reflect(-V,s.n);vec3 F0=mix(vec3(.04*s.spec),s.alb,s.metal);vec3 F=F0+(max(vec3(1.-s.rough),F0)-F0)*pow(1.-nv,5.)*s.spec;
 vec3 env=skyAt(R,s.rough*7.)*sky+(volAt(P+R*1.3).rgb*.8+uMin*2.)*(.75+.5*R.y);
 col+=F*env*mix(ao,1.,.3);
 return col;}
vec3 fogged(vec3 c,vec3 P){float d=length(P-uEye);float f=1.-exp(-max(0.,d-14.)*uFogK);vec3 dir=(P-uEye)/max(d,.01);return mix(c,mix(uFogC,skyAt(normalize(vec3(dir.x,max(dir.y,.02)+.03,dir.z)),4.),.6),f*f*.0+f);}
`;
// 地面のゆれ：さわった所から輪がひろがる。土も草も同じだけ動く
export const WOB=/*glsl*/`
uniform vec4 uWob[6];
vec3 wobble(vec3 p,vec3 n){vec3 o=vec3(0);for(int i=0;i<6;i++){vec4 w=uWob[i];if(w.w>2.2)continue;vec3 e=p-w.xyz;float r=length(e),k=exp(-r*r*.16)*exp(-w.w*2.6);
 float s=sin(w.w*17.-r*3.1);o+=(n*s*.17+e/(r+.4)*s*.05)*k*smoothstep(0.,.05,w.w);}return o;}
`;
export function mat(o){const{vs,fs,wob,...q}=o;return new THREE.ShaderMaterial({glslVersion:THREE.GLSL3,...q,uniforms:{...G,...(o.uniforms||{})},
  vertexShader:(wob===false?'':WOB)+vs,fragmentShader:'precision highp sampler3D;precision highp sampler2DShadow;layout(location=0) out highp vec4 outC;\n'+COMMON+fs})}
