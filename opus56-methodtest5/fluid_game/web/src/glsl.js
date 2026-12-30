import {v3} from './color.js';
// everything a surface needs to know: sun, sky (both change with the time of day), shadow, the water above it, how wet and how green the soil is
export const COMMON=/*glsl*/`
precision highp float;precision highp int;precision highp sampler2DShadow;
#define PI 3.14159265
uniform vec3 uSun,uSunCol,uSkyZ,uSkyH,uSkyG,uGB,uAmbK;uniform mat4 uShadowMat;uniform highp sampler2DShadow uShadow;uniform float uTime;uniform vec3 uCam;uniform samplerCube uEnv;uniform float uEnvK;
uniform sampler2D uSA,uSB,uMask,uRipple,uAmbT,uAmbD;uniform float uSM;uniform vec4 uGrid;uniform vec4 uFade;
float h12(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);} float h13(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);} vec3 h33(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);}
float vn2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1,0)),f.x),mix(h12(i+vec2(0,1)),h12(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn2(p);p=p*2.03+7.1;a*=.5;}return s;}
vec3 sky(vec3 d){float z=clamp(d.z,-.2,1.);vec3 c=mix(uSkyH*1.10,uSkyZ,pow(clamp(z,0.,1.),.55));float s=max(dot(d,uSun),0.);c+=uSkyG*(.35*pow(s,6.)+1.2*pow(s,60.));if(d.z>.01){vec2 q=d.xy/(d.z+.12)*1.15+uTime*vec2(.004,.002);float k=fbm2(q),k2=fbm2(q*2.6+4.);float cl=smoothstep(.44,.72,k*.70+k2*.30);c=mix(c,(uSkyH*.55+uSkyG*.55)*(1.05+.5*pow(s,8.)),cl*.66*smoothstep(.01,.14,d.z));}c=mix(c,uGB*.35,smoothstep(.02,-.12,d.z));return c;}
vec3 aerial(vec3 c,vec3 p){vec3 d=p-uCam;float l=length(d);d/=l;float f=1.-exp(-max(l-13.,0.)*.0135);vec3 h=uSkyH*.62+uSkyG*.45*pow(max(dot(d,uSun),0.),4.);return mix(c,h,f*.92);}
float shadowAt(vec3 wp,vec3 n){vec4 q=uShadowMat*vec4(wp+n*.022,1.);vec3 s=q.xyz*.5+.5;vec2 e=abs(s.xy-.5);float edge=smoothstep(.5,.44,max(e.x,e.y));if(edge<=0.)return 1.;float a=h12(gl_FragCoord.xy)*6.283;mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));float r=1.7/float(textureSize(uShadow,0).x),t=0.;vec2 o[5]=vec2[5](vec2(.2,.1),vec2(-.7,.4),vec2(.4,-.85),vec2(.9,.45),vec2(-.45,-.7));for(int i=0;i<5;i++)t+=texture(uShadow,vec3(s.xy+R*o[i]*r,s.z-.0008));return mix(1.,t/5.,edge);}
vec2 gridUV(vec2 p){return p*uGrid.xy+uGrid.zw;}
bool inGrid(vec2 u){return u.x>0.&&u.y>0.&&u.x<1.&&u.y<1.;}
vec4 surfAt(vec2 p){vec2 u=gridUV(p);return mix(texture(uSA,u),texture(uSB,u),uSM);}
// light arriving below the water surface: moving bright lines
float caustic(vec2 p,float d){float t=uTime*.055;vec2 q=p*.62;float a=texture(uRipple,q+vec2(t,t*.6)).a,b=texture(uRipple,q*1.13+vec2(-t*.8,t*.9)+.4).a;float c=min(a,b);return 1.+(c*4.2-.55)*smoothstep(.0,.10,d)*exp(-d*.6);}
float underwater(vec3 wp,out float depth){depth=0.;vec2 u=gridUV(wp.xy);if(!inGrid(u))return 1.;vec4 w=mix(texture(uSA,u),texture(uSB,u),uSM);if(w.a<.30)return 1.;depth=w.r-wp.z;if(depth<.004){depth=0.;return 1.;}return caustic(wp.xy-uSun.xy*depth*.6,depth);}
float ggx(float nh,float a){float a2=a*a,d=nh*nh*(a2-1.)+1.;return a2/(PI*d*d);}
vec3 shade(vec3 alb,vec3 n,vec3 v,float rough,vec3 F0,vec3 amb,float ao,vec3 wp,float wrap){float dp;float ca=underwater(wp,dp);float sh=shadowAt(wp,n);float nl=dot(n,uSun);float dif=clamp((nl+wrap)/(1.+wrap),0.,1.);vec3 h=normalize(uSun+v);float nv=clamp(dot(n,v),.02,1.),nh=clamp(dot(n,h),0.,1.),vh=clamp(dot(v,h),0.,1.);float a=max(rough*rough,.004);float k=(rough+1.);k=k*k/8.;float g=1./((max(nl,0.)*(1.-k)+k)*(nv*(1.-k)+k)*4.);vec3 F=F0+(1.-F0)*pow(1.-vh,5.);vec3 sun=uSunCol*sh*ca;vec3 c=alb*(sun*dif+amb);if(dp<.004){c+=sun*max(nl,0.)*min(ggx(nh,a)*g,40.)*F;vec3 r=reflect(-v,n);vec3 Fe=F0+(max(vec3(1.-rough),F0)-F0)*pow(1.-nv,5.);c+=textureLod(uEnv,r,rough*6.).rgb*uEnvK*Fe*ao*mix(1.,.55,rough);}return c;}
// big things between the camera and the princess become a fine sieve, so that the child never loses sight of her. uFade: her place, radius of the opening
void sieve(vec3 wp){vec3 a=uFade.xyz-uCam;float L=length(a);a/=L;vec3 d=wp-uCam;float t=dot(d,a);if(uFade.w<=0.||t>L-.7||t<.0)return;float r=length(d-a*t);float k=smoothstep(uFade.w,uFade.w*.55,r/(.25+.75*t/L));if(k>h12(floor(gl_FragCoord.xy)))discard;}
`;
export const TEXF=/*glsl*/`
precision highp sampler2DArray;uniform sampler2DArray uTex;
vec3 tx(vec2 u,float l){return texture(uTex,vec3(u,l)).rgb;}
float triN(float l,vec3 p,inout vec3 n,vec3 gn,float sc,float k){vec3 w=pow(abs(gn),vec3(5.));w/=w.x+w.y+w.z;vec3 a=tx(p.yz*sc,l),b=tx(p.xz*sc+.37,l),c=tx(p.xy*sc+.71,l);vec2 A=a.xy*2.-1.,B=b.xy*2.-1.,C=c.xy*2.-1.;n+=k*(w.x*vec3(0.,A.x,A.y)+w.y*vec3(B.x,0.,B.y)+w.z*vec3(C.x,C.y,0.));return dot(w,vec3(a.b,b.b,c.b));}
`;
export const TURF=/*glsl*/`
// how green a place is: from the map inside the valley, fading to the green of the country beyond
float greenAt(vec3 p){vec2 u=gridUV(p.xy);vec2 q=max(max(-u,u-1.),0.)/uGrid.xy;return mix(texture(uMask,clamp(u,.004,.996)).b,.80,smoothstep(1.,13.,length(q)));}
vec3 turf(vec3 p,vec3 gn,float g,float mf,float s1,float s2,inout vec3 n,out float mh){float lf=vn2(p.xy*1.7),lp=vn2(p.xy*.55+3.)*.6+vn2(p.xy*1.35+8.)*.4;vec3 nt=gn;float m1=triN(1.,p,nt,gn,1.7,.85),m2=triN(1.,p+.6,nt,gn,5.1,.6);mh=m1*.6+m2*.4;float tf=vn2(p.xy*13.)*.6+vn2(p.xy*31.)*.4;float gr=smoothstep(.10,.85,g+(mf-.5)*.35+(tf-.5)*.2);vec3 dry=mix(${v3('dryGrassDark',.72)},${v3('dryGrass',.86)},smoothstep(.15,.9,mh*.5+tf*.5))*(.82+.32*lf);vec3 lush=mix(${v3('mossDark',.70)},${v3('grassTip',.72)},smoothstep(.2,.9,mh*.5+tf*.5)*(.45+.55*lf));lush=mix(lush,lush*vec3(1.30,1.04,.62),smoothstep(.50,.72,lp)*.6);lush=mix(lush,lush*vec3(.70,.86,.90),smoothstep(.46,.28,lp)*.6);vec3 tc=mix(dry,lush,gr);vec3 so=${v3('soil')}*mix(.6,1.35,s1*.5+s2*.5);n=nt;return mix(tc,so,.75*smoothstep(.62,.74,vn2(p.xy*2.7+21.)*.6+tf*.4)*(1.-.7*gr));}
`;
export const FOAMTEX=/*glsl*/`
vec2 cell2(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 o=vec2(x,y);vec2 q=o+vec2(h12(i+o),h12(i+o+17.3))-f;float d=dot(q,q);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(vec2(a,b));}
`;
// how the grass and the flowers stand: dry and low at first, tall and bright where water has been, gone where the spade or the water is
