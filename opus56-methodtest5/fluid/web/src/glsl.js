import {v3} from './color.js';
export const COMMON=/*glsl*/`
precision highp float; precision highp int; precision highp sampler2DShadow;
#define PI 3.14159265
uniform vec3 uSun,uSunCol; uniform mat4 uShadowMat; uniform highp sampler2DShadow uShadow; uniform float uTime; uniform vec3 uCam; uniform samplerCube uEnv; uniform float uEnvK;
uniform sampler2D uWaterMap,uCaustic; uniform vec4 uMapRect; uniform float uUnderOn;
float h11(float p){p=fract(p*.1031);p*=p+33.33;p*=p+p;return fract(p);} float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);} vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float fbm3(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){float z=clamp(d.z,-.2,1.);vec3 c=mix(${v3('skyHorizon',1.15)},${v3('skyZenith',1.0)},pow(clamp(z,0.,1.),.55));float s=max(dot(d,uSun),0.);c+=${v3('skyGlow')}*(.35*pow(s,6.)+1.2*pow(s,60.));if(d.z>.01){vec2 q=d.xy/(d.z+.10)*1.15;float k=fbm3(vec3(q,1.7));float k2=fbm3(vec3(q*2.6+4.,3.1));float cl=smoothstep(.46,.74,k*.72+k2*.28);c=mix(c,${v3('skyHorizon',1.35)}*(1.+.5*pow(s,8.)),cl*.62*smoothstep(.01,.14,d.z));}c=mix(c,${v3('groundBounce',.35)},smoothstep(0.02,-.12,d.z));return c;}
vec3 aerial(vec3 c,vec3 p){vec3 d=p-uCam;float l=length(d);d/=l;float f=1.-exp(-max(l-8.,0.)*.021);vec3 h=${v3('skyHorizon',.80)}*.8+${v3('skyGlow',.55)}*pow(max(dot(d,uSun),0.),4.);return mix(c,h,f);}
float shadowAt(vec3 wp,vec3 n){vec4 q=uShadowMat*vec4(wp+n*.018,1.);vec3 s=q.xyz*.5+.5;if(s.x<0.||s.y<0.||s.x>1.||s.y>1.)return 1.;float a=h12(gl_FragCoord.xy)*6.283;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));float r=1.6/float(textureSize(uShadow,0).x),t=0.;vec2 o[6]=vec2[6](vec2(.2,.1),vec2(-.6,.3),vec2(.4,-.8),vec2(.9,.4),vec2(-.3,-.6),vec2(-.1,.95));for(int i=0;i<6;i++)t+=texture(uShadow,vec3(s.xy+R*o[i]*r,s.z-.0006));return t/6.;}
vec2 mapUV(vec2 p){return (p-uMapRect.xy)/uMapRect.zw;}
// sun light arriving below the water surface: caustics replace the flat sun term
float underwater(vec3 wp,out float depth){vec2 u=mapUV(wp.xy);depth=0.;if(uUnderOn<.5||u.x<0.||u.y<0.||u.x>1.||u.y>1.)return 1.;vec4 w=texture(uWaterMap,u);if(w.a<.5)return 1.;depth=w.r-wp.z;if(depth<.004)return 1.;float c=texture(uCaustic,u).r;return mix(1.,c,smoothstep(.004,.05,depth));}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);} 
vec3 shade(vec3 alb,vec3 n,vec3 v,float rough,vec3 F0,vec3 amb,float ao,vec3 wp,float wrap){float dp;float ca=underwater(wp,dp);float sh=shadowAt(wp,n);float nl=dot(n,uSun);float dif=clamp((nl+wrap)/(1.+wrap),0.,1.);vec3 h=normalize(uSun+v);float nv=clamp(dot(n,v),.02,1.),nh=clamp(dot(n,h),0.,1.),vh=clamp(dot(v,h),0.,1.);float a=max(rough*rough,.004);float k=(rough+1.);k=k*k/8.;float g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 sun=uSunCol*sh*ca;vec3 c=alb*(sun*dif/PI*3.14159+amb);if(dp<.004){c+=sun*max(nl,0.)*min(ggx(nh,a)*g,40.)*F;vec3 r=reflect(-v,n);vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);c+=textureLod(uEnv,r,rough*6.).rgb*uEnvK*Fe*ao*mix(1.,.55,rough);}return c;}
vec3 perturb(vec3 n,vec3 wp,float h){vec3 dx=dFdx(wp),dy=dFdy(wp);vec3 r1=cross(dy,n),r2=cross(n,dx);float det=dot(dx,r1);vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);return normalize(abs(det)*n-g);} 
`;
// the lively part of the water that both the particle version and the stand-in version share
export const FOAMTEX=/*glsl*/`
vec2 cell2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 q=o+vec2(h12(i+o),h12(i+o+17.3))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
`;
